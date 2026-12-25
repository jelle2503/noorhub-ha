"""Correlate a local play request with delayed or rewritten player metadata."""
import time
from urllib.parse import unquote
from .multiroom import group_members

ACTIVE = {"playing","paused","buffering"}


def owned(state, context_id):
    """Stop audio only when the player still belongs to this playback."""
    context = getattr(state, "context", None)
    return bool(context and context_id and context_id in (context.id, context.parent_id))


class Playback:
    def __init__(self,url,state,context,states=None):
        self.url=url
        self.context=context
        self.started=time.monotonic()
        self.idle_before=state is not None and state.state in ("idle","off","standby")
        self.signature=None
        self.ended=False
        self.members={}
        self.queue=None
        if states is not None and state is not None:
            for entity in group_members(state):
                member=states.get(entity)
                if member is not None and member is not state:
                    self.members[entity]=Playback(url,member,context)

    def group_state(self,state,states):
        """Use group members as evidence only. Always control the selected coordinator."""
        if state is None or state.state in ("unknown","unavailable") or self.ended:
            return None
        attrs=state.attributes
        queue=attrs.get("active_queue")
        if self.queue and queue and self.queue!=queue:
            self.ended=True
            return None
        members=group_members(state)
        mass=bool(attrs.get("mass_player_type") or queue and members)
        if self.observe(state,mass):
            self.queue=queue or self.queue
            return state
        content=str(attrs.get("media_content_id") or "")
        if self.ended or state.state in ACTIVE and content and (not mass or "://" in content):
            return None
        confirmed=None
        # A Universal Group can leave the coordinator idle and publish transport
        # state on a Sendspin or Cast member. Never adopt an already playing member.
        for entity in members:
            member=states.get(entity)
            if member is None or member is state:
                continue
            request=self.members.get(entity)
            if request is None:
                # A late join has no idle baseline. Only an exact source or context can match.
                request=self.members[entity]=Playback(self.url,None,self.context)
            member_queue=member.attributes.get("active_queue")
            if queue and member_queue and member_queue!=queue:
                continue
            if request.observe(member,mass and (not member_queue or member_queue==queue)):
                self.queue=queue or self.queue
                # Observe every member now, including those which may report play
                # later than the first, so that a handover still works after 30s.
                if confirmed is None or member.state=="playing":
                    confirmed=member
            elif request.ended and member.state in ACTIVE and member.attributes.get("media_content_id"):
                # A confirmed member switched to a different source.
                self.ended=True
                return None
        return confirmed

    def observe(self,state,mass=False):
        if self.ended or state is None or state.state in ("unknown","unavailable"): return False
        attrs=state.attributes
        content=attrs.get("media_content_id") or ""
        signature=(content,attrs.get("media_title") or "",attrs.get("media_artist") or "")
        if state.state not in ACTIVE:
            if self.signature is not None: self.ended=True
            return False
        decoded=unquote(str(content))
        same_url=decoded==self.url or (mass and decoded.endswith(self.url))
        # A fresh idle-to-active transition with no identifying media fields is common on Sendspin.
        path=decoded.partition("?")[0].split("/")
        relay=(decoded.startswith(("sendspin:","music-assistant:")) or
               mass and decoded.startswith(("url://track/","url://radio/","musicassistant:")) or
               any(segment in path for segment in ("flow","stream","streams")) or
               mass and any(segment in path for segment in ("ugp","single","queue","multi")))
        recent=self.idle_before and time.monotonic()-self.started<30
        anonymous=(not content or relay) and not any(signature[1:]) and recent
        # Music Assistant may supply title/artist while proxying the requested URL.
        # Limit the inference to a new relay or a matching source, never arbitrary media.
        if mass and recent and (relay or not content and attrs.get("active_queue")):
            anonymous=True
        if decoded.startswith(("url://track/","url://radio/")) and "http" in decoded and not same_url:
            anonymous=False
        linked=owned(state,self.context) or same_url
        if self.signature is not None and self.signature[0] and content and content!=self.signature[0] and not same_url:
            self.ended=True
            return False
        if self.signature is None:
            if not (linked or anonymous): return False
        elif not linked and signature!=self.signature and not (
            mass and all(not old or old==new for old,new in zip(self.signature,signature))
            and (not content or relay)
        ):
            self.ended=True
            return False
        self.signature=signature
        return True
