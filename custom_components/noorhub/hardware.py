"""Local host readings and rolling seven-day maxima for the admin panel."""
import asyncio
from collections import deque
import logging
from pathlib import Path
import shutil
import time

INTERVAL = 15
WINDOW = 7 * 86400
METRICS = ("memory", "cpu", "temperature", "disk")
_LOGGER = logging.getLogger(__name__)


def _read(path):
    try:
        return path.read_text(encoding="ascii").strip()
    except (OSError, UnicodeError):
        return ""


def _temperature(sys_class):
    """Use CPU sensors only. Older AMD chips may expose just a control value."""
    candidates = []

    def add(path, source, priority):
        try:
            value = int(_read(path)) / 1000
        except (ValueError, OverflowError):
            return
        if -40 <= value <= 150:
            candidates.append((priority, value, source))

    for chip in (sys_class / "hwmon").glob("hwmon*"):
        driver = _read(chip / "name")
        if driver in ("k10temp", "zenpower"):
            add(chip / "temp2_input", "Tdie", 3)
            add(chip / "temp1_input", "Tctl", 1)
        elif driver in ("coretemp", "cpu_thermal", "cpu-thermal"):
            for path in chip.glob("temp*_input"):
                add(path, "CPU", 2)
    for zone in (sys_class / "thermal").glob("thermal_zone*"):
        if _read(zone / "type").lower().startswith(("cpu", "x86_pkg_temp", "soc_thermal", "soc-thermal")):
            add(zone / "temp", "CPU", 2)
    if candidates:
        _, value, source = max(candidates)
        return {"value": value, "sensor": source}
    return None


def _cpu_ticks(proc):
    # Guest time is already counted in user/nice. I/O wait is not busy time.
    try:
        with (proc / "stat").open(encoding="ascii") as stream:
            fields = stream.readline().split()
        if len(fields) >= 6 and fields[0] == "cpu":
            ticks = [int(x) for x in fields[1:9]]
            if min(ticks) >= 0:
                return sum(ticks), ticks[3] + ticks[4]
    except (OSError, ValueError):
        pass
    return None


def _capacity(used, total):
    if 0 <= used <= total and total > 0:
        return {"value": 100 * used / total, "used": used, "total": total}
    return None


def read_host(config_dir, previous, proc=Path("/proc"), sys_class=Path("/sys/class")):
    """Run on a worker thread. Failure of one sensor must not hide the rest."""
    values = {}
    ticks = _cpu_ticks(proc)
    if previous and ticks:
        elapsed, idle = ticks[0] - previous[0], ticks[1] - previous[1]
        if elapsed > 0 and 0 <= idle <= elapsed:
            values["cpu"] = {"value": 100 * (elapsed - idle) / elapsed}
    try:
        # MemAvailable includes reclaimable cache. MemFree alone overstates use.
        fields = {}
        for line in _read(proc / "meminfo").splitlines():
            if line.startswith(("MemTotal:", "MemAvailable:")):
                key, value, unit = line.split()
                if unit == "kB":
                    fields[key] = int(value) * 1024
        total = fields["MemTotal:"]
        values["memory"] = _capacity(total - fields["MemAvailable:"], total)
    except (KeyError, ValueError, OverflowError):
        pass
    try:
        disk = shutil.disk_usage(config_dir)
        values["disk"] = _capacity(disk.used, disk.total)
    except OSError:
        pass
    try:
        values["temperature"] = _temperature(sys_class)
    except OSError:
        pass
    return {key: value for key, value in values.items() if value is not None}, ticks


class HardwareMonitor:
    """Keep only readings that can still become a maximum as older ones expire."""

    def __init__(self, hass, store):
        self.hass = hass
        self.store = store
        self.history = {key: deque() for key in METRICS}
        self.current = {}
        self.since = self.at = self.ticks = None
        self.lock = asyncio.Lock()
        self.pending = self.closed = False

    def _add(self, key, row):
        queue = self.history[key]
        # A newer equal or higher reading always outlives the older one.
        while queue and queue[-1]["value"] <= row["value"]:
            queue.pop()
        queue.append(row)

    def _expire(self, now):
        cutoff = now - WINDOW
        for queue in self.history.values():
            while queue and queue[0]["at"] <= cutoff:
                queue.popleft()
            while queue and queue[-1]["at"] > now:
                queue.pop()
        if not any(self.history.values()):
            self.since = None
        elif self.since is not None:
            self.since = max(cutoff, self.since) if self.since <= now else None

    def record(self, now, values):
        self._expire(now)
        self.at = now
        self.current = values
        if self.since is None and values:
            self.since = now
        for key, value in values.items():
            self._add(key, {**value, "at": now})

    def restore(self, data, now):
        if not isinstance(data, dict):
            return
        since = data.get("since")
        if type(since) is int and 0 < since <= now:
            self.since = max(now - WINDOW, since)
        for key, queue in self.history.items():
            rows = data.get(key)
            if not isinstance(rows, list):
                continue
            for row in rows:
                if not isinstance(row, dict):
                    continue
                at, value = row.get("at"), row.get("value")
                low, high = (-40, 150) if key == "temperature" else (0, 100)
                if (type(at) is not int or not now - WINDOW < at <= now or
                        queue and at <= queue[-1]["at"] or
                        type(value) not in (int, float) or not low <= value <= high):
                    continue
                clean = {"at": at, "value": value}
                if key in ("memory", "disk"):
                    used, total = row.get("used"), row.get("total")
                    if not (type(used) is int and type(total) is int and 0 < total < 2**63 and 0 <= used <= total):
                        continue
                    clean.update(_capacity(used, total))
                if key == "temperature" and row.get("sensor") in ("CPU", "Tdie", "Tctl"):
                    clean["sensor"] = row["sensor"]
                self._add(key, clean)

    def view(self):
        now = int(time.time())
        self._expire(now)
        fresh = self.at is not None and 0 <= now - self.at <= INTERVAL * 3
        return {"at": self.at, "since": self.since, "persistent": self.store is not None,
                "current": self.current if fresh else {},
                "peaks": {k: q[0] for k, q in self.history.items() if q}}

    def _dump(self):
        self.pending = False
        return {"since": self.since, **{k: list(q) for k, q in self.history.items()}}

    async def start(self):
        try:
            self.restore(await self.store.async_load(), int(time.time()))
        except Exception:
            # Keep readings available without overwriting an unreadable history.
            self.store = None
            _LOGGER.warning("Hardwaregeschiedenis kon niet worden geladen", exc_info=True)
        await self.sample()

    async def sample(self, *_):
        if self.closed or self.lock.locked():
            return
        async with self.lock:
            try:
                readings, self.ticks = await self.hass.async_add_executor_job(
                    read_host, self.hass.config.config_dir, self.ticks)
                self.record(int(time.time()), readings)
                if self.store and not self.pending:
                    # Batch writes. HA also flushes delayed Store writes at shutdown.
                    self.store.async_delay_save(self._dump, 300)
                    self.pending = True
            except Exception:
                self.ticks = None
                _LOGGER.warning("Hardwaremeting niet beschikbaar", exc_info=True)

    async def close(self):
        self.closed = True
        async with self.lock:
            if self.pending:
                try:
                    await self.store.async_save(self._dump())
                except Exception:
                    _LOGGER.warning("Hardwaregeschiedenis kon niet worden bewaard", exc_info=True)
