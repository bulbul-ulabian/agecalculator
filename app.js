(function () {
  const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const SHORT_DAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
  const MIN_YEAR = 1900;
  const MAX_YEAR = 2100;

  const $ = (id) => document.getElementById(id);
  const bn = (v) => String(v).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[c]);
  const bnNumber = (n) => bn(n.toLocaleString('en-IN')); // ১২,৩৪,৫৬৭
  const bnDate = (t) => `${bn(t.d)} ${MONTHS[t.m - 1]} ${bn(t.y)}`;
  // বাংলা বা ইংরেজি, দুই ধরনের সংখ্যাই চলবে
  const toInt = (s) => {
    const latin = s.trim().replace(/[০-৯]/g, (c) => '০১২৩৪৫৬৭৮৯'.indexOf(c));
    return /^\d+$/.test(latin) ? parseInt(latin, 10) : NaN;
  };
  const today = () => {
    const n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  };

  /* ---------- তারিখ পড়া ও যাচাই ---------- */

  const fields = (box) => ({
    d: box.querySelector('[name=d]'),
    m: box.querySelector('[name=m]'),
    y: box.querySelector('[name=y]'),
  });
  const birthBox = $('birth');
  const onBox = $('on');

  [birthBox, onBox].forEach((box) => {
    const options = MONTHS.map((name, i) => `<option value="${i + 1}">${name}</option>`).join('');
    fields(box).m.innerHTML = '<option value="">বাছুন</option>' + options;
  });

  function showError(box, message, field) {
    const f = fields(box);
    Object.values(f).forEach((el) => el.removeAttribute('aria-invalid'));
    box.querySelector('.error').textContent = message || '';
    if (field) {
      f[field].setAttribute('aria-invalid', 'true');
      f[field].focus();
    }
  }

  function readDate(box) {
    const f = fields(box);
    const t = { d: toInt(f.d.value), m: Number(f.m.value), y: toInt(f.y.value) };
    let problem = null;
    if (!(t.d >= 1 && t.d <= 31)) problem = ['দিন লিখুন, ১ থেকে ৩১-এর মধ্যে।', 'd'];
    else if (!t.m) problem = ['মাস বাছুন।', 'm'];
    else if (!(t.y >= MIN_YEAR && t.y <= MAX_YEAR)) problem = [`চার সংখ্যার সাল লিখুন, ${bn(MIN_YEAR)} থেকে ${bn(MAX_YEAR)}-এর মধ্যে।`, 'y'];
    else if (t.d > Age.daysInMonth(t.y, t.m)) {
      problem = [`${bn(t.y)} সালের ${MONTHS[t.m - 1]} মাসে ${bn(Age.daysInMonth(t.y, t.m))} দিন। দিনটি ঠিক করুন।`, 'd'];
    }
    showError(box, problem && problem[0], problem && problem[1]);
    return problem ? null : t;
  }

  /* ---------- গাছের বলয় ---------- */

  function drawTrunk(trunk) {
    const total = trunk.rings.length + 1;
    const step = Math.min(35, 1100 / total);
    const delay = (i) => `style="animation-delay:${Math.round(i * step)}ms"`;

    let svg = `<path d="${trunk.bark}" fill="#44291a"/><path d="${trunk.wood}" fill="#ecd3a0"/><circle r="2.5" fill="#9a6532"/>`;
    trunk.rings.forEach((g, i) => {
      svg += `<path class="r" d="${g.d}" fill="none" stroke="${g.color}" stroke-width="${g.width}" ${delay(i)}/>`;
    });
    if (trunk.now) svg += `<path class="now" pathLength="1" d="${trunk.now}" fill="none" stroke="#cf3820" stroke-width="3.5" stroke-linecap="round" ${delay(total)}/>`;
    trunk.rings.forEach((g, i) => {
      if (g.label) svg += `<text class="r" x="${g.label[0].toFixed(1)}" y="${g.label[1].toFixed(1)}" ${delay(i)}>${bn(g.year)}</text>`;
    });

    const el = $('rings');
    el.classList.remove('grow');
    el.innerHTML = svg;
    void el.getBoundingClientRect();
    el.classList.add('grow');
  }

  /* ---------- ফলাফল দেখানো ---------- */

  let current = null; // {birth, on, isToday, r, trunk}
  let ticking = 0;

  // জন্মদিনের রাত ১২টা থেকে মোট সেকেন্ড
  function elapsedSeconds({ birth, on, isToday }) {
    const n = new Date();
    const end = isToday
      ? Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours(), n.getMinutes(), n.getSeconds())
      : Date.UTC(on.y, on.m - 1, on.d);
    return Math.round((end - Date.UTC(birth.y, birth.m - 1, birth.d)) / 1000);
  }
  function clockTotals() {
    const s = elapsedSeconds(current);
    return { hours: bnNumber(Math.floor(s / 3600)), minutes: bnNumber(Math.floor(s / 60)), seconds: bnNumber(s) };
  }
  function clockText() {
    const n = new Date();
    const h = n.getHours();
    const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
    return `${part} ${bn(h % 12 || 12)}:${bn(String(n.getMinutes()).padStart(2, '0'))}`;
  }

  // এক বছরের কম হলে মাস, এক মাসের কম হলে দিন বড় করে দেখানো হয়
  function headline(r) {
    if (r.years) return [r.years, 'বছর', `${bn(r.months)} মাস ${bn(r.days)} দিন`];
    if (r.months) return [r.months, 'মাস', `${bn(r.days)} দিন`];
    return [r.days, 'দিন', ''];
  }

  const isLeapling = (t) => t.m === 2 && t.d === 29;
  const signRange = (z) => `${bn(z.from.d)} ${MONTHS[z.from.m - 1]} থেকে ${bn(z.to.d)} ${MONTHS[z.to.m - 1]}`;

  function show(birth, on, isToday) {
    const r = Age.calculate(birth, on);
    const trunk = Trunk.build(r.years, r.yearFraction, birth.y * 10000 + birth.m * 100 + birth.d);
    current = { birth, on, isToday, r, trunk };

    const [big, unit, rest] = headline(r);
    $('big').textContent = bn(big);
    $('unit').textContent = unit;
    $('rest').textContent = rest;
    $('as-of').textContent = isToday ? `আজ, ${bnDate(on)} পর্যন্ত` : `${bnDate(on)} তারিখে`;
    $('wish').hidden = !r.isBirthday;
    $('wish').textContent = isToday ? 'আজ জন্মদিন। শুভ জন্মদিন!' : 'এই তারিখেই জন্মদিন।';

    const z = Age.zodiac(birth);
    const sign = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${Poster.SIGNS[z.index]}"/></svg>`;
    const leapNote = isLeapling(birth) ? '<small>লিপ ইয়ার না হলে ২৮ ফেব্রুয়ারি ধরা হয়</small>' : '';
    const clock = clockTotals();
    const facts = [
      ['রাশি', `${sign}${z.name}<small>${signRange(z)}</small>`],
      ['জন্মবার', WEEKDAYS[r.birthWeekday]],
      ['পরের জন্মদিন', `${bnDate(r.next)}<small>${WEEKDAYS[r.nextWeekday]}, ${bn(r.daysToNext)} দিন বাকি</small>${leapNote}`],
      ['মোট মাস', bnNumber(r.totalMonths)],
      ['মোট সপ্তাহ', bnNumber(r.totalWeeks)],
      ['মোট দিন', bnNumber(r.totalDays)],
      ['মোট ঘণ্টা', `<span id="hours">${clock.hours}</span>`],
      ['মোট মিনিট', `<span id="minutes">${clock.minutes}</span>`],
      ['মোট সেকেন্ড', `<span id="seconds">${clock.seconds}</span><small>জন্মদিনের রাত ১২টা থেকে ধরে</small>`],
    ];
    $('facts').innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    $('birthdays').innerHTML = Age.upcoming(birth, on, 20)
      .map((b) => `<li><span>${bnDate(b.date)}</span><span>${WEEKDAYS[b.weekday]}</span><b>${bn(b.age)} বছর</b></li>`)
      .join('');

    drawTrunk(trunk);
    $('rings').setAttribute('aria-label', `গাছের গুঁড়িতে ${bn(r.years)}টি বলয়`);
    $('caption').textContent = r.years === 0
      ? 'লাল দাগটি জীবনের প্রথম বছর, এখনো গড়ে উঠছে।'
      : `${bn(r.years)}টি বলয়, প্রতিটি এক বছর।` + (r.yearFraction > 0 ? ' লাল দাগটি চলতি বছর, যতটুকু পার হয়েছে।' : '');

    ['answer', 'facts', 'poster', 'upcoming'].forEach((id) => { $(id).hidden = false; });

    clearInterval(ticking);
    if (isToday) ticking = setInterval(tick, 1000);
    makePoster();
  }

  function tick() {
    const now = today();
    if (now.d !== current.on.d || now.m !== current.on.m) {
      show(current.birth, now, true); // রাত ১২টা পার হয়েছে
      return;
    }
    const clock = clockTotals();
    ['hours', 'minutes', 'seconds'].forEach((id) => { $(id).textContent = clock[id]; });
  }

  /* ---------- পোস্টার ও কপি ---------- */

  let posterFile = null;
  let posterUrl = '';
  let posterJob = 0;

  function posterData() {
    const { birth, on, isToday, r, trunk } = current;
    const [big, unit, rest] = headline(r);
    const z = Age.zodiac(birth);
    const clock = clockTotals();
    const web = /^https?:/.test(location.protocol);
    return {
      name: $('name').value.trim(),
      born: `জন্ম ${bnDate(birth)}, ${WEEKDAYS[r.birthWeekday]}`,
      trunk,
      big: bn(big),
      unit,
      rest,
      sign: { index: z.index, name: z.name, range: signRange(z) },
      next: `${bn(r.daysToNext)} দিন বাকি`,
      totals: [
        ['মাস', bnNumber(r.totalMonths)], ['সপ্তাহ', bnNumber(r.totalWeeks)], ['দিন', bnNumber(r.totalDays)],
        ['ঘণ্টা', clock.hours], ['মিনিট', clock.minutes], ['সেকেন্ড', clock.seconds],
      ],
      birthdaysTitle: `পরের ২০টি জন্মদিন, ${isLeapling(birth) ? '২৯ বা ২৮ ফেব্রুয়ারি' : `${bn(birth.d)} ${MONTHS[birth.m - 1]}`}`,
      birthdays: Age.upcoming(birth, on, 20).map((b) => [bn(b.date.y), SHORT_DAYS[b.weekday], bn(b.age)]),
      asOf: isToday ? `${bnDate(on)}, ${clockText()} পর্যন্ত` : `${bnDate(on)} তারিখের হিসাব`,
      site: web ? (location.host + location.pathname).replace(/(index\.html)?$/, '').replace(/\/$/, '') : '',
    };
  }

  function summary() {
    const { birth, on, r } = current;
    const [big, unit, rest] = headline(r);
    const clock = clockTotals();
    return [
      `জন্মতারিখ: ${bnDate(birth)}, ${WEEKDAYS[r.birthWeekday]}`,
      `${bnDate(on)} তারিখে বয়স: ${bn(big)} ${unit} ${rest}`.trim(),
      `রাশি: ${Age.zodiac(birth).name}`,
      `মোট ${bnNumber(r.totalDays)} দিন, ${clock.hours} ঘণ্টা, ${clock.minutes} মিনিট, ${clock.seconds} সেকেন্ড`,
      `পরের জন্মদিন: ${bnDate(r.next)}, ${WEEKDAYS[r.nextWeekday]}`,
    ].join('\n');
  }

  async function makePoster() {
    const job = ++posterJob;
    $('share').disabled = true;
    try {
      const blob = await Poster.draw(posterData());
      if (job !== posterJob) return; // এর মধ্যে নতুন পোস্টার শুরু হয়েছে
      posterFile = new File([blob], 'boyosh-poster.png', { type: 'image/png' });
      if (posterUrl) URL.revokeObjectURL(posterUrl);
      posterUrl = URL.createObjectURL(blob);
      $('poster-image').src = posterUrl;
      $('poster-image').alt = `বয়সের পোস্টার। ${summary()}`;
      $('save').href = posterUrl;
      const canShare = !!navigator.canShare && navigator.canShare({ files: [posterFile] });
      $('share').hidden = !canShare;
      $('share-note').textContent = canShare ? '' : 'ছবিটি সেভ করে WhatsApp, Facebook বা যেকোনো অ্যাপে শেয়ার করুন।';
    } catch (err) {
      if (job === posterJob) $('share-note').textContent = 'পোস্টার তৈরি হয়নি। আবার "বয়স দেখুন" চাপুন।';
    }
    if (job === posterJob) $('share').disabled = false;
  }

  let typing = 0;
  $('name').addEventListener('input', () => {
    $('share').disabled = true;
    clearTimeout(typing);
    typing = setTimeout(makePoster, 300);
  });

  $('share').addEventListener('click', async () => {
    try {
      await navigator.share({ files: [posterFile] });
    } catch (err) {
      if (err.name !== 'AbortError') $('share-note').textContent = 'শেয়ার করা যায়নি। ছবিটি সেভ করে শেয়ার করুন।';
    }
  });

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const isToday = $('form').elements.when.value === 'today';
    const birth = readDate(birthBox);
    if (!birth) return;
    const on = isToday ? today() : readDate(onBox);
    if (!on) return;
    if (!Age.calculate(birth, on)) {
      showError(birthBox, isToday ? 'জন্মতারিখটি আজকের পরে। সাল ঠিক আছে কি না দেখুন।' : `জন্মতারিখটি ${bnDate(on)}-এর পরে। তারিখ দুটি মিলিয়ে দেখুন।`, 'y');
      return;
    }
    show(birth, on, isToday);
    $('answer').focus({ preventScroll: true });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('answer').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  });

  $('form').addEventListener('change', (e) => {
    if (e.target.name !== 'when') return;
    onBox.hidden = e.target.value === 'today';
  });

  $('copy').addEventListener('click', async () => {
    const copyText = summary();
    let ok = true;
    try {
      await navigator.clipboard.writeText(copyText);
    } catch (err) {
      const area = document.createElement('textarea');
      area.value = copyText;
      document.body.append(area);
      area.select();
      ok = document.execCommand('copy');
      area.remove();
    }
    $('copy').textContent = ok ? 'কপি হয়েছে' : 'কপি হয়নি, আবার চাপুন';
    setTimeout(() => { $('copy').textContent = 'লেখা কপি করুন'; }, 2000);
  });

  $('version').textContent = bn($('version').textContent);
  drawTrunk(Trunk.build(null, 0, 7));
})();
