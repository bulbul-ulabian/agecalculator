/* বয়সের হিসাব। তারিখগুলো {y, m, d} আকারে, m = 1..12 */
(function (root) {
  const DAY = 86400000;

  const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const daysInMonth = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  const serial = (t) => Date.UTC(t.y, t.m - 1, t.d) / DAY;
  const weekday = (t) => new Date(Date.UTC(t.y, t.m - 1, t.d)).getUTCDay();

  // মাস যোগ করলে তারিখটি না থাকলে (যেমন ৩১ বা ২৯ ফেব্রুয়ারি) মাসের শেষ দিন ধরা হয়
  function addMonths(t, n) {
    const total = t.y * 12 + (t.m - 1) + n;
    const y = Math.floor(total / 12);
    const m = (total % 12) + 1;
    return { y, m, d: Math.min(t.d, daysInMonth(y, m)) };
  }

  function calculate(birth, on) {
    const totalDays = serial(on) - serial(birth);
    if (totalDays < 0) return null;

    let months = (on.y - birth.y) * 12 + (on.m - birth.m);
    if (serial(addMonths(birth, months)) > serial(on)) months--;

    const years = Math.floor(months / 12);
    const last = addMonths(birth, years * 12);
    const next = addMonths(birth, (years + 1) * 12);

    return {
      years,
      months: months % 12,
      days: serial(on) - serial(addMonths(birth, months)),
      totalMonths: months,
      totalWeeks: Math.floor(totalDays / 7),
      totalDays,
      birthWeekday: weekday(birth),
      isBirthday: years > 0 && serial(last) === serial(on),
      next,
      nextWeekday: weekday(next),
      daysToNext: serial(next) - serial(on),
      yearFraction: (serial(on) - serial(last)) / (serial(next) - serial(last)),
    };
  }

  // পরের count-টি জন্মদিন
  function upcoming(birth, on, count) {
    const { years } = calculate(birth, on);
    return Array.from({ length: count }, (_, i) => {
      const age = years + i + 1;
      const date = addMonths(birth, age * 12);
      return { age, date, weekday: weekday(date) };
    });
  }

  // বাংলা পত্রিকার প্রচলিত তারিখ অনুযায়ী (সূর্য রাশি): [নাম, শুরুর মাস, শুরুর দিন]
  const ZODIAC = [
    ['মেষ', 3, 21], ['বৃষ', 4, 21], ['মিথুন', 5, 22], ['কর্কট', 6, 22], ['সিংহ', 7, 23], ['কন্যা', 8, 24],
    ['তুলা', 9, 24], ['বৃশ্চিক', 10, 24], ['ধনু', 11, 23], ['মকর', 12, 22], ['কুম্ভ', 1, 21], ['মীন', 2, 19],
  ];
  function zodiac(t) {
    // ওই মাসে যে রাশি শুরু হয়, তারিখ তার আগে হলে আগের রাশি
    let index = ZODIAC.findIndex((z) => z[1] === t.m);
    if (t.d < ZODIAC[index][2]) index = (index + 11) % 12;
    const [name, m, d] = ZODIAC[index];
    const after = ZODIAC[(index + 1) % 12];
    return { index, name, from: { m, d }, to: { m: after[1], d: after[2] - 1 } };
  }

  const api = { calculate, daysInMonth, upcoming, zodiac };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Age = api;
})(this);
