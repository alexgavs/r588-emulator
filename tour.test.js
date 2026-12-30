// node --test : the scenarios played on the real logic, without the page
'use strict';
const test = require('node:test'), assert = require('node:assert');
const S = require('./sim.js'), TOURS = require('./tour.js');
const near = (a, b, d) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b} ±${d}`);
function play(name) {
  const def = TOURS[name], sim = S.create(def.set); def.before(sim);
  let mark = 0, screen = 0; const hits = [], holds = [], x = { s: sim.s, ignition: sim.setIgnition, hit: (n) => hits.push(sim.hit(n)), volts: sim.setVolts, mark: () => { mark = sim.s.t; }, hold: (n) => holds.push(sim.button(n)), wifi: () => { sim.setWifi(true); assert.equal(sim.s.wifi, true); }, showClip: () => { sim.setAlbum(true); assert.equal(sim.s.album, true); } };
  for (const st of def.steps) { st.do?.(x); if (st.end) return { sim, hits, holds, screen, r: st.result(sim.s, mark) };
    let t = 0; while (t < st.min || (st.until && !st.until(sim.s))) { sim.advance(0.1 * (st.speed || 1)); t += 0.1; assert.ok(t < 30, name + ' ' + st.k); } screen += t; }
}
test('driving: emergency clip with the drive before the hit', () => { const { r, hits, screen } = play('drive'); assert.deepEqual(hits, ['event']); assert.equal(r.clip.folder, 'event'); near(r.clip.end - r.clip.start, 60, 0.3); assert.ok(screen < 40, screen); });
test('parking: emergency clip, opened in the app; a light hit at Low is not recorded', () => { const { r, hits, sim, screen } = play('park'); assert.deepEqual(hits, ['event']); near(r.clip.end - r.clip.start, 30, 0.4); assert.equal(sim.s.mode, 'drive'); assert.equal(S.parkingRecords('LOW', 2), false); assert.equal(S.parkingRecords('MIDDLE', 3), true); assert.ok(screen < 40, screen); });
test('battery: off after about a minute at the default setting, back with the ignition', () => { const { r, sim, screen } = play('battery'); near(r.seconds, 60, 6); assert.equal(sim.s.set.battery, '12.0V'); assert.equal(sim.s.mode, 'drive'); assert.ok(screen < 40, screen); });
test('camera button: a clip by a short press, Wi-Fi by five seconds', () => { const { r, holds, sim, screen } = play('button'); assert.deepEqual(holds, ['clip', 'wifiOn']); assert.equal(r.clip.byKey, true); near(r.clip.end - r.clip.start, 59, 0.5); assert.equal(sim.s.album, true); assert.ok(screen < 30, screen); });
