"""One in-memory rink per LAN server. Playback positions use the server's clock."""
import json
import re
import secrets
import threading
import time
from pathlib import Path

import library

roster = Path(__file__).resolve().parents[1] / 'Unreal' / 'Content' / 'Skaters' / 'roster.json'
names = {person['name'] for person in json.loads(roster.read_text(encoding='utf-8-sig'))}


def number(value, limit):
    return type(value) in (int, float) and -limit <= value <= limit


class Rink:
    def __init__(self):
        self.lock = threading.Lock()
        self.players = {}
        self.music = None
        self.version = 0

    def live_track(self, url):
        with self.lock:
            if (self.music and url == self.stream and
                    any(time.monotonic() - p['seen'] < 30 for p in self.players.values())):
                return self.track
        return None

    def active_dj(self, token):
        with self.lock:
            now = time.monotonic()
            return any(p.get('dj') == token and now - p['last_active'] < 30
                       for p in self.players.values())

    def exchange(self, data, paired):
        if not isinstance(data, dict):
            return 400, {}
        key, name = data.get('key'), data.get('name')
        if not isinstance(key, str) or not re.fullmatch('[a-f0-9]{32}', key):
            return 400, {}
        if name is not None and (not isinstance(name, str) or name not in names):
            return 400, {}
        pose = data.get('pose')
        slow = data.get('slow')
        if slow not in (None, 'asking', 'ready'):
            return 400, {}
        if pose is not None and not (isinstance(pose, list) and len(pose) == 6
                                     and all(number(v, 150) for v in pose[:3])
                                     and all(type(v) is bool for v in pose[3:])):
            return 400, {}
        change = data.get('music')
        if change is not None:
            if not paired or not name or not pose:
                return 403, {}
            if not isinstance(change, dict):
                return 400, {}
            position, category = change.get('position'), change.get('category')
            if not (number(position, 86400) and position >= 0 and type(change.get('paused')) is bool
                    and isinstance(category, str) and len(category) <= 128):
                return 400, {}
            requests = change.get('requests', [])
            with library.lock:
                tracks = {'/music/' + token: f for f, token in library.catalog.items()}
            if (not isinstance(change.get('url'), str) or change['url'] not in tracks
                    or not isinstance(requests, list) or len(requests) > len(tracks)
                    or any(not isinstance(url, str) or url not in tracks for url in requests)):
                return 400, {}
            track = tracks[change['url']]
        with self.lock:
            now = time.monotonic()
            self.players = {n: p for n, p in self.players.items() if now - p['seen'] < 30}
            if not self.players:
                self.music = None
            conflict = name in self.players and self.players[name]['key'] != key
            if name and not conflict:
                for old, member in list(self.players.items()):
                    if member['key'] == key and old != name:
                        del self.players[old]
                member = self.players.setdefault(name, dict(key=key))
                # A refresh briefly sends a reservation without a pose. Keep the DJ lease
                # through that gap, but never extend it from the character picker alone.
                if pose:
                    if 'dj' not in member:
                        member['dj'] = secrets.token_urlsafe(24)
                    member['last_active'] = now
                member.update(seen=now, pose=pose)
                # Only one browser can advance the same song, even on simultaneous ends.
                if change and data.get('version') == self.version:
                    self.version += 1
                    if not self.music or self.track != track:
                        self.track = track
                        self.stream = '/rink-audio/' + secrets.token_urlsafe(18)
                        for p in self.players.values():
                            p.pop('slow', None)
                    self.music = dict(url=change['url'], category=category,
                                      position=position, paused=change['paused'], requests=requests)
                    self.started = now
                if data.get('version') == self.version:
                    member['slow'] = slow
            others = {n: p['pose'] if now - p['seen'] < 3 else None
                      for n, p in self.players.items() if p['key'] != key}
            state = dict(players=others, version=self.version, paired=paired)
            state['slow'] = {n: self.players[n]['slow'] for n in others
                             if others[n] and self.players[n].get('slow')}
            if not paired and name and pose and not conflict:
                state['dj_cookie'] = self.players[name]['dj']
            if self.music and (paired or (name and pose and not conflict)):
                music = self.music.copy()
                if not paired:
                    # A listener gets the live track only, never a library URL or playlist.
                    del music['requests']
                    music.update(url=self.stream, name=self.track.name,
                                 folder=self.track.relative_to(library.folder).parts[0] if self.track.parent != library.folder else '')
                if not music['paused']:
                    music['position'] += now - self.started
                state['music'] = music
            return (409 if conflict else 200), state
