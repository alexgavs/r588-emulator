/* How a Samsonix R588 / R688 records: ignition, impacts, parking, battery protection and the button on the camera.
   Two lives: the CAR (s.car: key, volts, and hits on its body) changes at once and never asks the camera.
   The CAMERA only reads: the ignition line once a second, the voltage, the impact sensor, its own button.
   No page code here. Browser: window.CameraSim. Node: require('./sim.js'). Times are seconds. */
(function (root) {
  'use strict';

  const LEVELS = typeof module !== 'undefined' && module.exports ? require('./levels.js') : root.CameraLevels;

  const OPTIONS = LEVELS.lists;
  const DEFAULTS = Object.fromEntries(['loop', 'driving', 'parking', 'lapse', 'battery'].map((k) => [k, LEVELS.defaults[k]]));
  const LAPSE_SECONDS = { '15MIN': 899, '12H': 43198, '24H': 86398 };

  /* Every rule of this simulator, by name. Each one has its source in the maker's records; a check compares the two lists.
     A number is in seconds or volts; true = the rule is a piece of logic below. */
  const RULES = {
    hits: true, 'boot.off': true, 'levels.driving': true, 'levels.parking': true, 'levels.sleep': true, 'levels.sleepOff': true, options: true, defaults: true,
    'drive.loop': true,
    'drive.event': 30,       // recorded after the hit; before it, what the running clip already holds
    'event.second': true,    // another hit: the same clip, no longer than before
    album: true,             // files open in the app: no recording
    'off.delay': 15,         // ignition off -> parking
    'off.wifi': true,
    'lapse.enter': 1.4,      // pause without video
    'lapse.record': true,
    'lapse.file': 10,        // 3 pictures a second played at 30: a file of N minutes holds 10 x N minutes of parking
    'lapse.length': true,
    'lapse.event': 0.9,      // pause between time-lapse and emergency clip
    'on.delay': 5.5,         // ignition on in parking -> the camera leaves parking
    'lapse.toDrive': 1.7, 'event.toDrive': 1.6, // pause without video
    'line.level': true,      // the present position of the key counts, not the presses
    'sleep.enter': true,
    'wake.start': 8,         // hit -> first picture
    'wake.clip': 35, 'wake.end': 8,
    'boot.sleep': 8,         // ignition on -> first picture
    'battery.where': true, 'battery.rule': 30, // readings, one a second; two averages in a row
    'battery.trip': { '11.8V': 11.77, '12.0V': 12.02, '12.2V': 12.17 }, // between "stayed on" and "went off"
    'battery.event': true, 'battery.after': true,
    'voice.off': 2, 'voice.on': 8.5, 'voice.back': 1, 'voice.wake': [11, 13.5],
    'voice.hit': { parking: 1.4, driving: 1.5, startRec: 1.4, lapse: 1.7, wifiOn: 1.2, wifiOff: 1.3, emergency: 2.2, reset: 1.9 }, // a hit is dropped while the camera speaks: length of each prompt
    'key.long': 3, 'key.reset': 9, 'key.auto': 10, // the camera's button, seconds held: below 3 emergency clip, 3 to 9 Wi-Fi, above 9 factory reset, at 10 also without letting go
    'key.clip': true, 'key.wifi': true, 'key.factory': true, 'key.dead': true,
  };

  // Hits offered to the visitor, light touch .. very strong, in the units of the app's meter.
  const HITS = [6000, 15000, 21000, 27500, 35500, 45000];
  const PARKING_AS_DRIVING = { LOW: '3', MIDDLE: '4', HIGH: '5' };
  const drivingRecords = (setting, hit) => setting !== 'OFF' && HITS[hit] > LEVELS.thresholds[setting - 1];
  const parkingRecords = (setting, hit) => setting !== 'OFF' && drivingRecords(PARKING_AS_DRIVING[setting], hit);
  const sleepWakes = (setting) => setting !== 'OFF'; // even a light touch, at every level

  const STEP = 0.1;
  const KEEP = 400; // clips the page remembers; says nothing about the memory card

  function create(options) {
    const s = {
      t: 0, car: { key: true, volts: 14.1 }, wifi: true, from: '', album: false,
      on: 99, off: 0, prompts: [], quiet: 0, // what the camera has read of the line, what it says
      mode: 'drive', left: 0, next: null, // mode, seconds left in it, what follows
      clip: null, clips: [], log: [], hits: [],
      lapseLeft: 0, lowWindows: 0, reads: 0, sum: 0, nextRead: 0,
      set: Object.assign({}, DEFAULTS, options),
    };
    let id = 0;
    const say = (k, v) => { s.log.push({ t: s.t, k, v }); if (s.log.length > 200) s.log.shift(); };
    const open = (folder, kind) => { s.clip = { id: ++id, folder, kind, start: s.t, end: null, hits: [], stopAt: null }; };
    const close = () => {
      const c = s.clip; s.clip = null;
      if (!c || s.t - c.start < 0.5) return;
      c.end = s.t; s.clips.push(c);
      if (s.clips.length > KEEP) s.clips.shift();
    };
    const drive = () => { s.mode = 'drive'; if (!s.album) open('normal', 'drive'); };
    const lapse = (fresh) => {
      s.mode = 'lapse'; open('parking', 'lapse');
      if (fresh) { s.lapseLeft = LAPSE_SECONDS[s.set.lapse]; s.lowWindows = 0; /* readings of an unfinished average are kept, as in the camera */ s.nextRead = 1; say('lapse'); speak(0, 'lapse'); }
    };
    const sleep = () => { close(); s.prompts = []; s.lapseLeft = 0; s.reads = s.sum = 0; s.mode = 'sleep'; say('sleep'); };
    const go = (mode, seconds, next) => { close(); s.mode = mode; s.left = seconds; s.next = next; };

    const speak = (after, name) => { s.prompts = s.prompts.filter((p) => p.to > s.t - 5); s.prompts.push({ from: s.t + after, to: s.t + after + (RULES['voice.hit'][name] || 0), name }); };
    const talking = () => s.prompts.some((p) => s.t >= p.from && s.t < p.to);
    const mute = () => { s.prompts = []; }; // no power, no voice
    const boot = (from, seconds) => { mute(); s.from = from; go('boot', seconds, () => { s.on = s.off = s.wasOff = 0; s.quiet = s.t + 3; drive(); }); };

    /* ---- the car ---- */
    // Returns 'unknown' where the camera's side of this moment is not proven. The car has turned the key all the same.
    function setIgnition(on) {
      if (on === s.car.key) return;
      s.car.key = on; s.car.volts = on ? 14.1 : 12.6; say(on ? 'ignOn' : 'ignOff'); s.wasOff = s.off;
      s.on = s.off = 0;
      if (on && ['sleep', 'closing', 'off'].includes(s.mode)) boot(s.mode, RULES['boot.sleep']); // the line itself switches the camera on
      else if (on ? s.mode === 'wake' : s.mode === 'boot') return 'unknown';
    }

    /* What the camera did with the hit: event, inside (the same clip), wake, weak, missed, speaking (dropped), dead (switched off),
       unknown (not proven for this moment, nothing is claimed). */
    function hit(strength) {
      const r = judge(strength); s.hits.push({ t: s.t, strength, r }); if (s.hits.length > 50) s.hits.shift();
      say('hit_' + r, strength); return r;
    }
    const lapseEnds = () => s.mode === 'lapse' && s.lapseLeft <= RULES['drive.event'] + 1;
    const event = (kind, hitAt, stopAt) => { open('event', kind); s.clip.hits.push(hitAt); s.clip.stopAt = stopAt; };
    function judge(strength) {
      const c = s.clip, at = s.t;
      if (s.mode === 'sleep') {
        if (!sleepWakes(s.set.parking)) return 'weak';
        speak(RULES['voice.wake'][0], 'parking'); speak(RULES['voice.wake'][1], 'startRec');
        go('wake', RULES['wake.start'], () => { s.mode = 'wakeclip'; event('parkhit', at, s.t + RULES['wake.clip']); });
        return 'wake';
      }
      if (s.mode === 'off') return 'unknown';
      if (!['drive', 'lapse', 'event', 'wakeclip'].includes(s.mode) || lapseEnds() || s.t < s.quiet || (s.mode === 'drive' && !s.car.key && !(c && c.stopAt))) return 'unknown';
      if (talking()) return 'speaking';
      if (!(s.mode === 'drive' ? drivingRecords(s.set.driving, strength) : s.mode === 'wakeclip' || parkingRecords(s.set.parking, strength))) return 'weak';
      if (!c) return 'missed'; // the files are open in the app
      if (s.mode !== 'wakeclip') speak(0, 'beep');
      if (c.folder === 'event') { c.hits.push(at); return 'inside'; }
      protect('parkhit'); c.hits.push(at); return 'event';
    }
    function protect(kind) { // the same for a hit and for the button
      const at = s.t, c = s.clip;
      if (s.mode === 'drive') { c.folder = 'event'; c.byKey = !kind; c.stopAt = at + RULES['drive.event']; } // the running clip itself is kept
      else go('switch', RULES['lapse.event'], () => { s.mode = 'event'; event(kind || 'parked', at, s.t + RULES['drive.event']); });
    }

    /* ---- the button on the camera ---- */
    const keyZone = (held) => held < RULES['key.long'] ? 'clip' : held <= RULES['key.reset'] ? 'wifi' : 'reset';
    // Returns clip, same (an emergency clip is running already), missed, wifiOn, wifiOff, reset, dead (shutting down), unknown.
    function button(held) {
      const r = pressed(keyZone(held)); if (!['wifiOn', 'wifiOff'].includes(r)) say('key_' + r); return r;
    }
    function pressed(zone) {
      if (s.mode === 'closing') return 'dead';
      if (!['drive', 'lapse', 'event', 'wakeclip'].includes(s.mode)) return 'unknown';
      if (zone === 'wifi') { api.setWifi(!s.wifi); return s.wifi ? 'wifiOn' : 'wifiOff'; }
      if (zone === 'reset') {
        if (!s.car.key) return 'unknown';
        close(); s.album = s.wifi = false; Object.assign(s.set, DEFAULTS); s.lapseLeft = 0; boot('reset', RULES['boot.sleep'] + 4); speak(0, 'reset'); return 'reset';
      }
      const c = s.clip; if (c && c.folder === 'event') return 'same';
      if (lapseEnds() || (s.mode === 'drive' && !s.car.key)) return 'unknown';
      speak(0, 'emergency'); if (!c) return 'missed';
      protect(); return 'clip';
    }

    /* ---- the ignition line, as the camera reads it ---- */
    function line(d) {
      const parked = ['lapse', 'event', 'wakeclip'].includes(s.mode);
      if (s.mode !== 'drive' && s.mode !== 'switch' && !parked) return;
      if (s.car.key) {
        const was = s.on; s.on += d;
        if (s.mode === 'drive' && s.wasOff >= 1 && was < RULES['voice.back'] && s.on >= RULES['voice.back']) speak(0, 'driving');
        if (parked && s.on >= RULES['on.delay']) {
          if (s.mode !== 'wakeclip') { speak(0, 'driving'); speak(RULES['voice.on'] - RULES['on.delay'], 'startRec'); }
          leave();
        }
        return;
      }
      const every = RULES['off.delay'], was = s.off % every; s.off += d; const now = s.off % every;
      if (was < RULES['voice.off'] && now >= RULES['voice.off']) {
        if (s.wifi) { s.wifi = false; say('wifiOff'); } api.setAlbum(false); // the camera's Wi-Fi goes off and comes back only by the button
        if (s.mode === 'drive') speak(0, 'parking');
      }
      if (now < was && s.mode === 'drive' && !(s.clip && s.clip.stopAt)) { // asked again every 15 s; an emergency clip is finished first
        if (s.set.lapse === 'OFF') sleep(); else go('switch', RULES['lapse.enter'], () => lapse(true));
      }
    }
    const leave = () => { const pause = RULES[s.mode === 'lapse' ? 'lapse.toDrive' : 'event.toDrive']; s.lapseLeft = 0; s.wasOff = 0; go('switch', pause, drive); };

    function battery() { // only in time-lapse with the ignition off
      s.sum += s.car.volts;
      if (++s.reads < RULES['battery.rule']) return;
      s.lowWindows = s.sum / s.reads <= RULES['battery.trip'][s.set.battery] ? s.lowWindows + 1 : 0;
      s.reads = s.sum = 0;
      if (s.lowWindows < 2) return;
      s.lowWindows = 0; // an emergency clip is not interrupted: the count starts again
      if (s.mode === 'lapse') { close(); s.mode = 'off'; s.lapseLeft = 0; mute(); s.reads = s.sum = 0; say('lowBattery'); }
    }

    const full = (times) => s.t - s.clip.start >= parseInt(s.set.loop) * 60 * times;
    function step(d) {
      s.t += d; line(d);
      const c = s.clip;
      if (s.mode === 'lapse' || s.mode === 'event' || (s.mode === 'switch' && s.lapseLeft > 0)) {
        s.lapseLeft -= d; s.nextRead -= d;
        if (s.nextRead <= 0) { s.nextRead += 1; battery(); }
      }
      switch (s.mode) {
        case 'drive':
          if (!c) break;
          if (c.stopAt ? s.t >= c.stopAt : full(1)) { close(); drive(); }
          break;
        case 'switch': case 'boot': case 'wake':
          s.left -= d;
          if (s.left <= 0) { const next = s.next; s.next = null; s.left = 0; next(); }
          break;
        case 'lapse':
          if (s.lapseLeft <= 0) sleep(); else if (full(RULES['lapse.file'])) { close(); open('parking', 'lapse'); }
          break;
        case 'event':
          if (s.t >= c.stopAt) { close(); if (s.lapseLeft > 0) lapse(false); else sleep(); }
          break;
        case 'wakeclip': if (s.t >= c.stopAt) { if (s.car.key) leave(); else go('closing', RULES['wake.end'], null); } break;
        case 'closing': s.left -= d; if (s.left <= 0) sleep(); break;
      }
    }

    const api = {
      s, setIgnition, hit, button, keyZone,
      advance(seconds) { for (let n = Math.round(seconds / STEP); n > 0; n--) step(STEP); },
      setVolts(v) { s.car.volts = v; },
setWifi(on) { s.wifi = on; if (!on) api.setAlbum(false); speak(0, on ? 'wifiOn' : 'wifiOff'); say(on ? 'wifiOn' : 'wifiOff'); },
      setAlbum(openNow) { // the camera does not record while its files are open in the app
        if (openNow === s.album || (openNow && !s.wifi)) return; s.album = openNow;
        if (s.mode === 'drive') { if (openNow) close(); else drive(); }
      },
      set(key, value) { if (!OPTIONS[key] || !OPTIONS[key].includes(value)) throw new Error('bad setting ' + key); s.set[key] = value; },
    };
    drive();
    return api;
  }

  const lib = { LEVELS, RULES, HITS, DEFAULTS, OPTIONS, drivingRecords, parkingRecords, sleepWakes, create };
  if (typeof module !== 'undefined' && module.exports) module.exports = lib; else root.CameraSim = lib;
})(typeof window === 'undefined' ? globalThis : window);
