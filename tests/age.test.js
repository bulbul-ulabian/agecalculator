// চালানোর নিয়ম: node tests/age.test.js
const assert = require('assert');
const { calculate } = require('../age.js');
const t = (s) => { const [y, m, d] = s.split('-').map(Number); return { y, m, d }; };
const ymd = (a, b) => { const r = calculate(t(a), t(b)); return [r.years, r.months, r.days]; };

assert.deepStrictEqual(ymd('1995-05-15', '2026-12-27'), [31, 7, 12]);
assert.deepStrictEqual(ymd('2000-01-31', '2000-02-29'), [0, 1, 0]);
assert.deepStrictEqual(ymd('2000-01-31', '2000-03-01'), [0, 1, 1]);
assert.deepStrictEqual(ymd('2000-02-29', '2023-02-28'), [23, 0, 0]);
assert.deepStrictEqual(ymd('2000-02-29', '2024-02-28'), [23, 11, 30]);
assert.deepStrictEqual(ymd('2026-12-27', '2026-12-27'), [0, 0, 0]);
assert.strictEqual(calculate(t('2027-01-01'), t('2026-12-27')), null);

const b = calculate(t('1990-12-27'), t('2026-12-27'));
assert.strictEqual(b.isBirthday, true);
assert.strictEqual(b.daysToNext, 365);
assert.strictEqual(calculate(t('1971-12-16'), t('2026-12-27')).birthWeekday, 4); // বৃহস্পতিবার
console.log('সব পরীক্ষা ঠিক আছে');
