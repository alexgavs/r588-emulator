// node --test
'use strict';
const test = require('node:test'), assert = require('node:assert');
const S = require('./sim.js'), R = S.RULES;
const near = (a, b, d) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b} ±${d}`);
const until = (c, mode, max = 200) => { const t = c.s.t; while (c.s.mode !== mode && c.s.t - t < max) c.advance(0.1); assert.equal(c.s.mode, mode); return c.s.t - t; };
const parked = (o) => { const c = S.create(o); c.setIgnition(false); until(c, o?.lapse && o.lapse !== 'OFF' ? 'lapse' : 'sleep'); c.advance(3); return c; };
const lapse = (o) => parked({ lapse: '24H', ...o });
const last = (c) => c.s.clips.at(-1);

test('defaults', () => assert.deepEqual(S.DEFAULTS, { loop: '1MIN', driving: '2', parking: 'MIDDLE', lapse: 'OFF', battery: '12.0V' }));
test('firmware number and values come from one package', () => {
  const { sum, ...values } = S.LEVELS; assert.match(values.firmware, /^1\.0\.2\.7\.20\d{6}$/); assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(values)).digest('hex').slice(0, 16), sum);
  for (const f of ['sim.js', 'app.js', 'text.js', 'tour.js', 'index.html', 'README.md']) assert.doesNotMatch(require('node:fs').readFileSync(__dirname + '/' + f, 'utf8'), /1\.0\.2\.\d|20270\d{3}/, f + ': the number stands only in levels.js');
});
test('levels: strength n is recorded from level 6-n on; parking = the three most sensitive', () => {
  for (let h = 0; h <= 5; h++) {
    for (let l = 1; l <= 5; l++) assert.equal(S.drivingRecords(String(l), h), h >= 6 - l);
    assert.equal(S.drivingRecords('OFF', h), false); assert.equal(S.parkingRecords('OFF', h), false);
    for (const [p, l] of [['LOW', '3'], ['MIDDLE', '4'], ['HIGH', '5']]) assert.equal(S.parkingRecords(p, h), S.drivingRecords(l, h));
  }
});
test('drive.loop', () => { const c = S.create(); c.advance(185); assert.equal(c.s.clips.length, 3); near(c.s.clips[0].end, 60, 0.2); assert.equal(c.s.clips[1].start, c.s.clips[0].end); });
test('drive.event: the running clip is kept, 30 s after the hit', () => {
  const c = S.create(); c.advance(20); assert.equal(c.hit(1), 'weak'); assert.equal(c.hit(5), 'event'); c.advance(31);
  const e = c.s.clips[0]; assert.equal(e.folder, 'event'); assert.equal(e.start, 0); near(e.end, 50, 0.2); assert.equal(c.s.clip.start, e.end);
});
test('event.second: no longer clip and no new one, in all three modes', () => {
  for (const [c, length] of [[S.create(), 30], [lapse(), 30], [parked(), R['wake.clip']]]) {
    c.hit(5); while (!c.s.clip || c.s.clip.folder !== 'event') c.advance(0.1); const from = c.s.t, n = c.s.clips.length;
    c.advance(20); assert.equal(c.hit(5), 'inside'); while (c.s.clips.length === n) c.advance(0.1); near(last(c).end - from, length, 0.3); assert.equal(last(c).hits.length, 2);
  }
});
test('driving OFF: parking still records', () => { assert.equal(S.create({ driving: 'OFF' }).hit(5), 'weak'); assert.equal(lapse({ driving: 'OFF' }).hit(5), 'event'); assert.equal(lapse({ driving: '5', parking: 'OFF' }).hit(5), 'weak'); });
test('off.delay, off.wifi, boot.sleep', () => {
  const c = S.create(); c.setIgnition(false); assert.equal(c.s.wifi, true); near(until(c, 'sleep'), 15, 0.2); assert.equal(c.s.wifi, false); assert.equal(last(c).folder, 'normal');
  c.setIgnition(true); near(until(c, 'drive'), 8, 0.2); assert.equal(c.s.wifi, false); assert.equal(c.button(5), 'wifiOn');
});
test('voice.hit: a hit is dropped only while the camera speaks', () => {
  const c = lapse(); c.setIgnition(true); until(c, 'drive'); c.advance(1.5); assert.ok(c.s.prompts.some((p) => p.name === 'startRec' && p.from <= c.s.t && c.s.t < p.to)); assert.equal(c.hit(5), 'speaking'); assert.equal(c.s.clip.folder, 'normal'); c.advance(1.5); assert.equal(c.hit(5), 'event');
});
test('line.level: ignition back within the 15 s, the recording has not stopped', () => {
  const c = S.create(); c.advance(10); const id = c.s.clip.id; c.setIgnition(false); c.advance(10); c.setIgnition(true); c.advance(10); c.setIgnition(false); c.advance(10); assert.equal(c.s.mode, 'drive'); assert.equal(c.s.clip.id, id); c.advance(6); assert.equal(c.s.mode, 'sleep');
  const l = lapse(), n = l.s.clip.id; l.setIgnition(true); l.advance(4); l.setIgnition(false); l.advance(20); assert.equal(l.s.clip.id, n); assert.equal(l.s.mode, 'lapse');
});

/* every state the camera can be in */
const states = {
  drive: () => { const c = S.create(); c.advance(5); return c; }, album: () => { const c = S.create(); c.setAlbum(true); return c; }, driveEvent: () => { const c = S.create(); c.advance(5); c.hit(5); return c; },
  delay: () => { const c = S.create(); c.setIgnition(false); c.advance(5); return c; }, toLapse: () => { const c = S.create({ lapse: '24H' }); c.setIgnition(false); until(c, 'switch'); return c; },
  lapse, toEvent: () => { const c = lapse(); c.hit(5); return c; }, event: () => { const c = lapse(); c.hit(5); c.advance(5); return c; }, leaving: () => { const c = lapse(); c.setIgnition(true); c.advance(3); return c; },
  sleep: parked, wake: () => { const c = parked(); c.hit(3); return c; }, wakeclip: () => { const c = parked(); c.hit(3); until(c, 'wakeclip'); return c; }, closing: () => { const c = parked(); c.hit(3); until(c, 'closing'); return c; },
  boot: () => { const c = parked(); c.setIgnition(true); c.advance(3); return c; }, off: () => { const c = lapse(); c.setVolts(11); until(c, 'off'); return c; }, lapseEnd: () => { const c = lapse({ lapse: '15MIN' }); c.advance(870); return c; },
  reset: () => { const c = S.create(); c.button(9.5); return c; },
};
test('the car never depends on the camera: same actions, any camera state, same car', () => {
  const acts = [[true], [false], [11.3], [true], ['hit'], [false], ['hit'], [12.4], ['key'], [true], [false]], want = [];
  for (const [name, make] of Object.entries(states)) {
    const c = make(); c.setIgnition(false); const seen = acts.map(([a]) => { if (a === 'hit') c.hit(5); else if (a === 'key') c.button(1); else if (typeof a === 'number') c.setVolts(a); else c.setIgnition(a); const now = JSON.stringify(c.s.car); c.advance(0.7); assert.equal(JSON.stringify(c.s.car), now, name); return now; });
    want[0] ??= seen; assert.deepEqual(seen, want[0], name);
  }
});
test('ten quick turns of the key in every state: the camera ends where the last position belongs', () => {
  for (const [name, make] of Object.entries(states)) for (const turns of [10, 11]) {
    const c = make(); let key = c.s.car.key; for (let i = 0; i < turns; i++) { key = !key; c.setIgnition(key); assert.equal(c.s.car.key, key); c.advance(0.2); }
    c.advance(90); assert.ok((key ? ['drive'] : ['sleep', 'lapse', 'off']).includes(c.s.mode), `${name} ${key} ${c.s.mode}`);
  }
});
test('hits and the button get an answer in every state; what is not proven changes nothing', () => {
  for (const [name, make] of Object.entries(states)) for (const act of [(c) => c.hit(5), (c) => c.button(1), (c) => c.button(5), (c) => c.button(9.5)]) {
    const c = make(); for (let i = 0; i < 10; i++) { const before = [c.s.mode, c.s.clips.length, c.s.wifi, JSON.stringify(c.s.set)].join(), r = act(c); assert.equal(typeof r, 'string', name); if (['unknown', 'dead', 'same', 'speaking', 'weak'].includes(r)) assert.equal([c.s.mode, c.s.clips.length, c.s.wifi, JSON.stringify(c.s.set)].join(), before, name + ' ' + r); c.advance(0.2); }
  }
});
test('key.long, key.reset: the zones and their borders', () => { const z = S.create().keyZone; assert.deepEqual([0, 2.95, 3, 8.95, 9, 9.05, 10.1].map(z), ['clip', 'clip', 'wifi', 'wifi', 'wifi', 'reset', 'reset']); });
test('key.clip: the running clip is kept, 30 s on; a second press adds nothing', () => {
  const c = S.create({ driving: 'OFF' }); c.advance(20); assert.equal(c.button(0.3), 'clip'); assert.equal(c.button(0.3), 'same'); c.advance(31); const e = c.s.clips[0]; assert.equal(e.folder, 'event'); assert.equal(e.byKey, true); near(e.end, 50, 0.2);
  const l = lapse({ parking: 'OFF' }); assert.equal(l.button(1), 'clip'); until(l, 'event'); until(l, 'lapse'); near(last(l).end - last(l).start, 30, 0.3); assert.equal(last(l).kind, 'parked');
});
test('key.wifi: on and off; in parking the camera switches it off again', () => { const c = S.create(); assert.equal(c.button(4), 'wifiOff'); assert.equal(c.button(4), 'wifiOn'); assert.equal(c.s.wifi, true); const l = lapse(); assert.equal(l.button(4), 'wifiOn'); l.advance(15); assert.equal(l.s.wifi, false); });
test('key.factory: factory settings, the clips stay, Wi-Fi off, the camera starts again', () => {
  const c = S.create({ driving: '5', parking: 'LOW', lapse: '12H', battery: '12.2V', loop: '3MIN' }); c.advance(200); const n = c.s.clips.length; assert.equal(c.button(9.5), 'reset');
  assert.deepEqual(c.s.set, S.DEFAULTS); assert.equal(c.s.wifi, false); assert.ok(c.s.clips.length > n); until(c, 'drive'); assert.equal(c.s.car.key, true);
});
test('key.dead: shutting down', () => { assert.equal(states.closing().button(1), 'dead'); });
test('sleep: a light touch wakes at every level, OFF does not', () => {
  for (const parking of ['LOW', 'MIDDLE', 'HIGH']) { const c = parked({ parking }); assert.equal(c.hit(0), 'wake'); near(until(c, 'wakeclip'), 8, 0.2); until(c, 'closing'); near(until(c, 'sleep'), 8, 0.2); assert.equal(last(c).folder, 'event'); near(last(c).end - last(c).start, 35, 0.3); }
  const c = parked({ parking: 'OFF' }); assert.equal(c.hit(5), 'weak'); assert.equal(c.s.mode, 'sleep');
});
test('lapse.event: 30 s, then time-lapse again and its time runs on', () => {
  const c = lapse(), left = c.s.lapseLeft, t = c.s.t; assert.equal(c.hit(1), 'weak'); assert.equal(c.hit(2), 'event'); near(until(c, 'event'), 0.9, 0.2); until(c, 'lapse');
  assert.equal(last(c).folder, 'event'); near(last(c).end - last(c).start, 30, 0.3); near(left - c.s.lapseLeft, c.s.t - t, 0.3);
});
test('lapse.file: a file of one minute holds ten minutes of parking', () => { const c = lapse(), n = c.s.clips.length; c.advance(1810); const f = c.s.clips.slice(n); assert.equal(f.length, 3); for (const x of f) { assert.equal(x.folder, 'parking'); near(x.end - x.start, 600, 0.3); } });
test('off.delay: an emergency clip is finished first, then the camera parks at its next look, every 15 s', () => { const c = S.create(); c.advance(20); c.hit(5); c.advance(5); c.setIgnition(false); near(until(c, 'sleep'), 30, 0.3); const e = c.s.clips.find((x) => x.folder === 'event'); near(e.end, 50, 0.3); });
test('ignition: from time-lapse and from an emergency clip', () => {
  const l = lapse(); l.setIgnition(true); near(until(l, 'switch'), 5.5, 0.2); near(until(l, 'drive'), 1.7, 0.2);
  for (const c of [lapse(), parked()]) { c.hit(5); c.advance(15); c.setIgnition(true); near(until(c, 'drive'), 7.1, 0.3); assert.equal(last(c).folder, 'event'); assert.ok(last(c).end - last(c).start < 21); }
  const w = parked(); w.hit(5); until(w, 'wakeclip'); w.advance(33); w.setIgnition(true); until(w, 'drive'); near(last(w).end - last(w).start, 35, 0.3);
});
test('lapse.length: ends in sleep, a hit still wakes', () => { const c = lapse({ lapse: '15MIN' }); near(until(c, 'sleep', 1000), 896, 0.5); assert.equal(c.hit(0), 'wake'); });
test('battery: measured volts and about one minute, then only the ignition', () => {
  for (const [battery, on, off] of [['11.8V', 11.80, 11.744], ['12.0V', 12.05, 11.993], ['12.2V', 12.20, 12.143]]) {
    const c = lapse({ battery }); c.setVolts(on); c.advance(125); assert.equal(c.s.mode, 'lapse', battery);
    c.setVolts(off); const s = until(c, 'off'); assert.ok(s >= 30 && s <= 90, `${battery}: ${s} s`);
    c.setVolts(14); c.advance(60); assert.equal(c.s.mode, 'off'); assert.equal(c.hit(5), 'unknown'); assert.equal(c.s.mode, 'off'); c.setIgnition(true); until(c, 'drive');
  }
});
test('battery.where: not in sleep, not in driving', () => { const p = parked(); p.setVolts(11); p.advance(300); assert.equal(p.s.mode, 'sleep'); const d = S.create(); d.setVolts(11); d.advance(300); assert.equal(d.s.mode, 'drive'); });
test('battery.event: not during an emergency clip, then two new averages', () => {
  const c = lapse(); c.setVolts(11.5); while (c.s.lowWindows < 1) c.advance(0.1); c.advance(20); c.hit(5); until(c, 'event'); until(c, 'lapse'); assert.equal(last(c).folder, 'event'); near(last(c).end - last(c).start, 30, 0.3); assert.ok(until(c, 'off') > 25);
});
test('album: no recording, a hit makes nothing', () => { const c = S.create(); c.setAlbum(true); assert.equal(c.s.clip, null); assert.equal(c.hit(5), 'missed'); c.setAlbum(false); assert.ok(c.s.clip); });
