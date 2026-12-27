(function () {
  const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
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

  function randomFrom(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawTrunk(years, fraction, seed) {
    const rnd = randomFrom(seed);
    const [a, b, c] = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const edge = years === null ? 165 : 125 + 55 * Math.min(1, years / 50); // কম বয়সে গুঁড়ি ছোট

    // কোণ মাপা হয় উপরের দিক থেকে, ঘড়ির কাঁটার দিকে
    const at = (r, angle) => {
      const k = r / edge;
      const w = r * (1 + 0.03 * Math.sin(2 * angle + a) + 0.018 * Math.sin(3 * angle + b) + 0.012 * k * Math.sin(7 * angle + c));
      return [w * Math.sin(angle), -w * Math.cos(angle)];
    };
    const path = (r, part) => {
      const steps = Math.max(2, Math.round(120 * part));
      let d = '';
      for (let i = 0; i <= steps; i++) {
        const [x, y] = at(r, (i / steps) * part * 2 * Math.PI);
        d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return part === 1 ? d + 'Z' : d;
    };

    let svg = `<path d="${path(edge + 9, 1)}" fill="#44291a"/><path d="${path(edge, 1)}" fill="#ecd3a0"/><circle r="2.5" fill="#9a6532"/>`;

    if (years !== null) {
      // প্রতিটি বছর একটু আলাদা চওড়া, আসল গাছের মতো
      const widths = Array.from({ length: years + 1 }, () => 0.7 + rnd() * 0.6);
      const sum = widths.reduce((x, y) => x + y, 0) + 0.5;
      const step = Math.min(35, 1100 / (years + 1));
      let r = 4;
      let labels = '';
      widths.forEach((w, i) => {
        r += (w / sum) * (edge - 4);
        const delay = `style="animation-delay:${Math.round(i * step)}ms"`;
        if (i === years) {
          if (fraction > 0) svg += `<path class="now" pathLength="1" d="${path(r, fraction)}" fill="none" stroke="#cf3820" stroke-width="3.5" stroke-linecap="round" ${delay}/>`;
          return;
        }
        const n = i + 1;
        const decade = n % 10 === 0;
        svg += `<path class="r" d="${path(r, 1)}" fill="none" stroke="${decade ? '#6b3f1d' : '#9a6532'}" stroke-width="${decade ? 1.8 : years > 60 ? 0.6 : 0.9}" ${delay}/>`;
        if (decade) {
          const [x, y] = at(r, 2.2);
          labels += `<text class="r" x="${x.toFixed(1)}" y="${y.toFixed(1)}" ${delay}>${bn(n)}</text>`;
        }
      });
      svg += labels;
    }

    const el = $('rings');
    el.classList.remove('grow');
    el.innerHTML = svg;
    if (years !== null) {
      void el.getBoundingClientRect();
      el.classList.add('grow');
    }
  }

  /* ---------- ফলাফল দেখানো ---------- */

  let copyText = '';

  function show(birth, on, isToday) {
    const r = Age.calculate(birth, on);
    const rest = `${bn(r.months)} মাস ${bn(r.days)} দিন`;

    $('years').textContent = bn(r.years);
    $('rest').textContent = rest;
    $('as-of').textContent = isToday ? `আজ, ${bnDate(on)} পর্যন্ত` : `${bnDate(on)} তারিখে`;
    $('wish').hidden = !r.isBirthday;
    $('wish').textContent = isToday ? 'আজ জন্মদিন। শুভ জন্মদিন!' : 'এই তারিখেই জন্মদিন।';
    copyText = `জন্মতারিখ: ${bnDate(birth)}\n${bnDate(on)} তারিখে বয়স: ${bn(r.years)} বছর ${rest}`;
    $('copy').textContent = 'বয়স কপি করুন';

    const leapNote = birth.m === 2 && birth.d === 29 ? '<small>লিপ ইয়ার না হলে ২৮ ফেব্রুয়ারি ধরা হয়</small>' : '';
    const facts = [
      ['জন্মবার', WEEKDAYS[r.birthWeekday]],
      ['পরের জন্মদিন', `${bnDate(r.next)}<small>${WEEKDAYS[r.nextWeekday]}, ${bn(r.daysToNext)} দিন বাকি</small>${leapNote}`],
      ['মোট মাস', bnNumber(r.totalMonths)],
      ['মোট সপ্তাহ', bnNumber(r.totalWeeks)],
      ['মোট দিন', bnNumber(r.totalDays)],
    ];
    $('facts').innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

    drawTrunk(r.years, r.yearFraction, birth.y * 10000 + birth.m * 100 + birth.d);
    $('rings').setAttribute('aria-label', `গাছের গুঁড়িতে ${bn(r.years)}টি বলয়`);
    $('caption').textContent = r.years === 0
      ? 'লাল দাগটি জীবনের প্রথম বছর, এখনো গড়ে উঠছে।'
      : `${bn(r.years)}টি বলয়, প্রতিটি এক বছর।` + (r.yearFraction > 0 ? ' লাল দাগটি চলতি বছর, যতটুকু পার হয়েছে।' : '');

    $('answer').hidden = false;
    $('facts').hidden = false;
    $('answer').focus({ preventScroll: true });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('answer').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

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
  });

  $('form').addEventListener('change', (e) => {
    if (e.target.name !== 'when') return;
    onBox.hidden = e.target.value === 'today';
  });

  $('copy').addEventListener('click', async () => {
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
    setTimeout(() => { $('copy').textContent = 'বয়স কপি করুন'; }, 2000);
  });

  $('version').textContent = bn($('version').textContent);
  drawTrunk(null, 0, 7);
})();
