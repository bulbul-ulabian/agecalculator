// চালানোর নিয়ম: node tests/age.test.js
const assert = require('assert');
const { calculate, upcoming, zodiac } = require('../age.js');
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

const sign = (s) => zodiac(t(s)).name;
[['2000-03-20', 'মীন'], ['2000-03-21', 'মেষ'], ['2000-04-20', 'মেষ'], ['2000-04-21', 'বৃষ'], ['1995-05-15', 'বৃষ'],
  ['2000-05-22', 'মিথুন'], ['2000-06-22', 'কর্কট'], ['2000-07-23', 'সিংহ'], ['2000-08-24', 'কন্যা'], ['2000-09-24', 'তুলা'],
  ['2000-10-24', 'বৃশ্চিক'], ['2000-11-23', 'ধনু'], ['2000-12-21', 'ধনু'], ['2000-12-22', 'মকর'], ['2000-01-01', 'মকর'],
  ['2000-01-20', 'মকর'], ['2000-01-21', 'কুম্ভ'], ['2000-02-18', 'কুম্ভ'], ['2000-02-19', 'মীন'],
].forEach(([d, name]) => assert.strictEqual(sign(d), name, d));
assert.deepStrictEqual(zodiac(t('1995-05-15')).to, { m: 5, d: 21 });

const list = upcoming(t('2000-02-29'), t('2026-12-27'), 20);
assert.strictEqual(list.length, 20);
assert.deepStrictEqual(list[0], { age: 27, date: { y: 2027, m: 2, d: 28 }, weekday: 0 });
assert.deepStrictEqual(list[1].date, { y: 2028, m: 2, d: 29 });
assert.strictEqual(list[19].date.y, 2046);

console.log('সব পরীক্ষা ঠিক আছে');
