import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cutLength, toFtIn, ftInToMm } from '../src/lib/pipe.js';
import { positionsCovered, scoreMatch } from '../server/services/matching.js';
import { passwordProblem, hashPassword, verifyPassword } from '../server/lib/password.js';
import { reviewCard } from '../server/services/learning.js';
import { sniff, scanUpload } from '../server/services/scan.js';

test('cut length: 4″ LR90 both ends, 1500 c-c, 3 mm gap = 1189.2 mm', () => {
  const r = cutLength({ c2c: 1500, nps: 4, a: 'lr90', b: 'lr90', gap: 3 });
  assert.equal(Math.round(r.cut * 10) / 10, 1189.2);
  assert.equal(Math.round(r.takeoffs * 10) / 10, 304.8);
  assert.equal(r.gaps, 6);
});

test('cut length: plain ends have no take-off and no gap', () => {
  assert.equal(cutLength({ c2c: 1000, nps: 2, a: 'none', b: 'none', gap: 3 }).cut, 1000);
  assert.equal(Math.round(cutLength({ c2c: 1000, nps: 2, a: 'lr45', b: 'none', gap: 2 }).cut * 10) / 10, 966.2);
});

test('feet-inches conversion', () => {
  assert.equal(toFtIn(1189.2), '3′ 10 13/16″');
  assert.equal(toFtIn(304.8), '1′ 0″');
  assert.equal(Math.round(ftInToMm(4, '11') * 10) / 10, 1498.6);
  assert.equal(Math.round(ftInToMm(0, '10 1/2') * 10) / 10, 266.7);
});

test('6G qualification covers lower positions', () => {
  assert.deepEqual(positionsCovered(['6G'], ['2G', '5G', '6G']), ['2G', '5G', '6G']);
  assert.deepEqual(positionsCovered(['2G'], ['2G', '5G']), ['2G']);
  assert.deepEqual(positionsCovered(['6G'], ['6GR']), []);
});

const full = (p = {}, extra = {}) => ({
  user: { name: 'X' },
  profile: { trade: 'welder', availability: 'immediate', country: 'Portugal', welding_processes: ['GTAW', 'SMAW'], welding_positions: ['6G'], standards: ['ASME B31.3'], materials: ['carbon_steel'], mobility_countries: ['France'], travel: true, years_experience: 10, ...p },
  certifications: [{ name: 'ISO 9606-1 141 P BW', expires_at: '2099-01-01' }],
  languages: [{ language: 'fr', level: 'B1', source: 'orbe' }],
  experiences: [], portfolio: [],
  ...extra,
});
const vac = (req = {}, v = {}) => ({ trade: 'welder', country: 'France', requirements: { certifications: ['9606-1'], processes: ['GTAW'], positions: ['5G'], ...req }, ...v });

test('matching: full match scores 100', () => {
  const m = scoreMatch(full(), vac({ standards: ['ASME B31.3'], materials: ['carbon_steel'], minYears: 5, languages: [{ language: 'fr', level: 'A2' }] }));
  assert.equal(m.eligible, true);
  assert.equal(m.score, 100);
});

test('matching: unrelated trade or unavailable is not eligible', () => {
  assert.equal(scoreMatch(full({ trade: 'designer' }), vac()).eligible, false);
  assert.equal(scoreMatch(full({ availability: 'unavailable' }), vac()).eligible, false);
});

test('matching: related trade ranks below exact trade', () => {
  const exact = scoreMatch(full(), vac()).score;
  const related = scoreMatch(full({ trade: 'pipefitter' }), vac()).score;
  assert.ok(related < exact);
});

test('matching: expired certificate and missing language reduce score', () => {
  const base = scoreMatch(full(), vac()).score;
  const expired = scoreMatch(full({}, { certifications: [{ name: 'ISO 9606-1', expires_at: '2000-01-01' }] }), vac()).score;
  const noLang = scoreMatch(full(), vac({ languages: [{ language: 'en', level: 'B1' }] })).score;
  assert.ok(expired < base);
  assert.equal(noLang, Math.round(base * 0.8));
});

test('passwords: policy and scrypt round-trip', async () => {
  assert.equal(passwordProblem('short'), 'password_too_short');
  assert.equal(passwordProblem('password1'), 'password_too_short');
  assert.equal(passwordProblem('joaosilva-2026', { email: 'joaosilva@x.pt' }), 'password_contains_email');
  assert.equal(passwordProblem('Correct horse battery'), null);
  const h = await hashPassword('Correct horse battery');
  assert.ok(h.startsWith('scrypt$'));
  assert.equal(await verifyPassword('Correct horse battery', h), true);
  assert.equal(await verifyPassword('wrong password!', h), false);
});

test('spaced repetition (SM-2)', () => {
  const c1 = reviewCard({ ease: 2.5, interval_days: 0, reps: 0 }, 4);
  assert.equal(c1.interval_days, 1);
  const c2 = reviewCard({ ...c1 }, 4);
  assert.equal(c2.interval_days, 3);
  const c3 = reviewCard({ ...c2 }, 5);
  assert.ok(c3.interval_days >= 7 && c3.ease > 2.5);
  const again = reviewCard({ ...c3 }, 1);
  assert.equal(again.reps, 0);
  assert.equal(again.interval_days, 0);
});

test('upload screening: magic bytes, allow-list, polyglots', async () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
  assert.equal(sniff(jpeg), 'image/jpeg');
  assert.equal((await scanUpload(jpeg, ['image/jpeg'])).clean, true);
  assert.equal((await scanUpload(Buffer.from('<html><script>alert(1)</script>'), ['image/jpeg'])).clean, false);
  assert.equal((await scanUpload(Buffer.from('%PDF-1.4 ...'), ['image/jpeg'])).reason, 'type_not_allowed');
  const poly = Buffer.concat([jpeg, Buffer.from('<script>x</script>')]);
  assert.equal((await scanUpload(poly, ['image/jpeg'])).reason, 'polyglot');
});
