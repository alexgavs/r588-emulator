/* Four guided scenarios. Each step acts on the same camera logic as free play (sim.js); results are read from it.
   step: text key, do = what happens at its start, speed, min = seconds on screen, until = when the camera is there. */
(function (root) {
  'use strict';
  const lapse = { lapse: '24H' };
  const lastEvent = (s) => s.clips.filter((c) => c.folder === 'event').at(-1);
  const lastOrRunning = (s) => s.clip && s.clip.folder === 'event';
  const tours = {
    drive: {
      set: {}, before: (sim) => sim.advance(25),
      steps: [
        { k: 'td1', min: 5 },
        { k: 'td2', min: 5, spot: 'hit', do: (x) => x.hit(5) },
        { k: 'td3', min: 6, speed: 6, until: (s) => lastEvent(s) },
        { k: 'td4', end: true, do: (x) => x.showClip(lastEvent(x.s)), result: (s) => ({ clip: lastEvent(s) }) },
      ],
    },
    park: {
      set: lapse, before: (sim) => sim.advance(5),
      steps: [
        { k: 'tp1', min: 5, spot: 'ign', do: (x) => x.ignition(false) },
        { k: 'tp2', min: 5, speed: 4, until: (s) => s.mode === 'lapse' },
        { k: 'tp3', min: 5 },
        { k: 'tp4', min: 5, spot: 'hit', do: (x) => x.hit(3) },
        { k: 'tp5', min: 6, speed: 6, until: (s) => lastEvent(s) },
        { k: 'tp6', min: 5, spot: 'ign', do: (x) => x.ignition(true), until: (s) => s.mode === 'drive' },
        { k: 'tp7', end: true, do: (x) => { x.wifi(); x.showClip(lastEvent(x.s)); }, result: (s) => ({ clip: lastEvent(s) }) },
      ],
    },
    button: {
      set: {}, before: (sim) => { sim.setWifi(false); sim.advance(25); },
      steps: [
        { k: 'tk1', min: 4, spot: 'key' },
        { k: 'tk2', min: 5, spot: 'key', do: (x) => x.hold(0.8), until: lastOrRunning },
        { k: 'tk3', min: 4, speed: 8, until: (s) => lastEvent(s) },
        { k: 'tk4', min: 8, spot: 'key', do: (x) => x.hold(5), until: (s) => s.wifi },
        { k: 'tk5', end: true, do: (x) => x.showClip(lastEvent(x.s)), result: (s) => ({ clip: lastEvent(s) }) },
      ],
    },
    battery: {
      set: lapse,
      before: (sim) => { sim.setIgnition(false); sim.advance(40); while (sim.s.reads !== 22) sim.advance(0.1); },
      steps: [
        { k: 'tb1', min: 5 },
        { k: 'tb2', min: 5, spot: 'v', do: (x) => { x.volts(11.9); x.mark(); } },
        { k: 'tb3', min: 9, speed: 6, until: (s) => s.mode === 'off' },
        { k: 'tb4', min: 5 },
        { k: 'tb5', min: 5, speed: 3, spot: 'ign', do: (x) => x.ignition(true), until: (s) => s.mode === 'drive' },
        { k: 'tb6', end: true, result: (s, mark) => ({ seconds: s.log.find((l) => l.k === 'lowBattery').t - mark }) },
      ],
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = tours; else root.TOURS = tours;
})(typeof window === 'undefined' ? globalThis : window);
