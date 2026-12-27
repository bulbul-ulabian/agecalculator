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

  const api = { calculate, daysInMonth };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Age = api;
})(this);
