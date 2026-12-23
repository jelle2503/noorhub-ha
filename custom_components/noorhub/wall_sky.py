"""Lightweight, local sky for the wall illustration. Never used to schedule prayers.

Low-precision orbits, lunar perturbations and observer correction following
Paul Schlyter, https://stjarnhimlen.se/comp/ppcomp.html (sections 4–9 and 12–13).
"""
from functools import lru_cache
from math import asin, atan2, cos, degrees, hypot, radians, sin, sqrt


def _orbit(mean, eccentricity):
    e = mean
    for _ in range(3):
        e -= (e - eccentricity * sin(e) - mean) / (1 - eccentricity * cos(e))
    x, y = cos(e) - eccentricity, sqrt(1 - eccentricity**2) * sin(e)
    return atan2(y, x), hypot(x, y)


def position(seconds, latitude, longitude):
    """Return altitude, east component and lunar lighting in the local sky."""
    d = seconds / 86400 - 10956  # days since 1999-12-31 00:00 UTC
    tilt = radians(23.4393 - 3.563e-7 * d)
    lat = radians(latitude)
    local = radians(280.46061837 + 360.98564736629 * (d - 1.5) + longitude)
    s = radians(356.047 + .9856002585 * d)
    peri = radians(282.9404 + 4.70935e-5 * d)
    sun_lon = peri + _orbit(s, .016709 - 1.151e-9 * d)[0]

    node = radians(125.1228 - .0529538083 * d)
    perigee = radians(318.0634 + .1643573223 * d)
    m = radians(115.3654 + 13.0649929509 * d)
    inclination = radians(5.1454)
    anomaly, radius = _orbit(m, .0549)
    u = anomaly + perigee
    f = m + perigee
    delta = 2 * (f + node - s - peri)
    moon_lon = node + atan2(sin(u) * cos(inclination), cos(u)) + radians(
        -1.274*sin(m-delta) + .658*sin(delta) - .186*sin(s) - .059*sin(2*m-delta)
        - .057*sin(m-delta+s) + .053*sin(m+delta) + .046*sin(delta-s)
        + .041*sin(m-s) - .035*sin(delta/2) - .031*sin(m+s)
        - .015*sin(2*f-delta) + .011*sin(m-2*delta))
    moon_lat = asin(sin(u) * sin(inclination)) + radians(
        -.173*sin(f-delta) - .055*sin(m-f-delta) - .046*sin(m+f-delta)
        + .033*sin(f+delta) + .017*sin(2*m+f))
    distance = 60.2666 * radius - .58*cos(m-delta) - .46*cos(delta)

    def horizon(lon, beta=0, parallax=0):
        x, y, z = cos(lon)*cos(beta), sin(lon)*cos(beta), sin(beta)
        y, z = y*cos(tilt) - z*sin(tilt), y*sin(tilt) + z*cos(tilt)
        meridian = x*cos(local) + y*sin(local)
        east = y*cos(local) - x*sin(local)
        north = z*cos(lat) - meridian*sin(lat)
        up = meridian*cos(lat) + z*sin(lat) - parallax
        return degrees(atan2(up, hypot(north, east))), east, north, up

    sun_alt, east, north, up = horizon(sun_lon)
    moon_alt, me, mn, mu = horizon(moon_lon, moon_lat, 1/distance)
    lit = (1 - cos(moon_lat)*cos(moon_lon - sun_lon)) / 2
    # Project sunlight onto the right and up directions at the lunar disc.
    right = east*mn - north*me
    above = up*(me*me+mn*mn) - mu*(me*east+mn*north)
    return tuple(round(x, 4) for x in (sun_alt, east, moon_alt, me, lit, right, above))


@lru_cache(maxsize=4)
def _window(hour, lat, lon):
    # Existing snapshots carry a small rolling window. No timer, external API or GPS.
    start = hour * 3600 - 900
    return {"start": start, "step": 900, "samples": tuple(
        position(start + i * 900, lat, lon) for i in range(22))}


def sky_window(config, now):
    lat, lon = getattr(config, "latitude", None), getattr(config, "longitude", None)
    if (type(lat) not in (int, float) or type(lon) not in (int, float)
            or not -90 <= lat <= 90 or not -180 <= lon <= 180):
        return None
    return _window(int(now.timestamp() // 3600), lat, lon)
