/* শেয়ার করার পোস্টার, ১০৮০ x ১৯২০ (মোবাইলের পুরো স্ক্রিন ও স্টোরির মাপ) */
(function (root) {
  const W = 1080;
  const H = 1920;
  const M = 72;
  const FAMILY = '"Anek Bangla", "Noto Sans Bengali", sans-serif';
  const LEAF = '#1f4d3c';
  const LINE = '#47705f';
  const SAP = '#ecd3a0';
  const PALE = '#f6e9cb';
  const FLOWER = '#cf3820';

  // রাশির চিহ্ন, ২৪ x ২৪ ঘরে আঁকা
  const SIGNS = [
    'M12 21V9M12 9C12 4 9 2.5 6.5 3.5C4 4.5 4 8 6 9.5M12 9C12 4 15 2.5 17.5 3.5C20 4.5 20 8 18 9.5',
    'M6.5 15.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M5 3C6 8 9 10 12 10C15 10 18 8 19 3',
    'M5 4C9 6 15 6 19 4M5 20C9 18 15 18 19 20M9 5.4V18.6M15 5.4V18.6',
    'M4.5 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M5 8C9 4 17 4.5 20 8.5M14.5 14.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M19 16C15 20 7 19.5 4 15.5',
    'M4.5 14a3 3 0 1 0 6 0a3 3 0 1 0-6 0M9.7 12C8 9 7 7.5 8 5.5C9.3 2.8 14 2.8 15.3 6C16.5 9.5 13 14 13.5 18C13.8 20.5 17 21 19 18.5',
    'M3 5C5 5 5.5 6 5.5 8V18M5.5 8C6 5 10 4.5 10 8V18M10 8C10.5 5 14.5 4.5 14.5 8V17C14.5 19.5 16 21 18 21.5M14.5 10.5C16 8 20 8.5 19.5 12C19 15.5 15 18.5 12 20.5',
    'M4 20H20M4 16H9.5C6.5 13.5 6.5 6 12 6C17.5 6 17.5 13.5 14.5 16H20',
    'M3 5C5 5 5.5 6 5.5 8V18M5.5 8C6 5 10 4.5 10 8V18M10 8C10.5 5 14.5 4.5 14.5 8V17C14.5 19.5 16.5 20 20 19M17.8 16.5L20.5 18.9L18.3 21.5',
    'M5 19L19 5M11 5H19V13M7 11L13 17',
    'M4 5C6.5 5 7 7 7 9V16M7 9C7.5 5.5 12 4.5 12 9V17C12 19.5 10.5 21 8.5 21M12 15C12.5 12 19 11.5 19 15.5C19 19.5 13 19.5 12 15.5',
    'M3 10L7 6.5L10 10L14 6.5L17 10L21 6.5M3 17L7 13.5L10 17L14 13.5L17 17L21 13.5',
    'M6 3.5C10 8 10 16 6 20.5M18 3.5C14 8 14 16 18 20.5M5 12H19',
  ];

  async function draw(data) {
    await Promise.all(['600', '800'].map((w) => document.fonts.load(`${w} 40px "Anek Bangla"`, 'বয়স ১২ a1'))).catch(() => {});

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d');
    c.lineJoin = c.lineCap = 'round';

    // জায়গায় না ধরলে লেখা ছোট হয়
    const text = (s, x, y, size, o = {}) => {
      const { weight = 400, color = PALE, align = 'left', max = W - 2 * M, outline = 0 } = o;
      const font = (px) => { c.font = `${weight} ${px}px ${FAMILY}`; };
      font(size);
      const w = c.measureText(s).width;
      if (w > max) font(Math.floor((size * max) / w));
      c.textAlign = align;
      if (outline) {
        c.strokeStyle = SAP;
        c.lineWidth = outline;
        c.strokeText(s, x, y);
      }
      c.fillStyle = color;
      c.fillText(s, x, y);
    };
    const rule = (y) => { c.fillStyle = LINE; c.fillRect(M, y, W - 2 * M, 2); };

    c.fillStyle = LEAF;
    c.fillRect(0, 0, W, H);

    // নাম ও জন্ম
    text(data.name || 'আমার বয়স', W / 2, 128, 88, { weight: 700, color: SAP, align: 'center' });
    text(data.born, W / 2, 212, 42, { align: 'center' });

    // গুঁড়ি, তার উপরে বয়স
    const t = data.trunk;
    const cy = 648;
    c.save();
    c.translate(W / 2, cy);
    c.scale(372 / t.edge, 372 / t.edge);
    c.fillStyle = '#44291a';
    c.fill(new Path2D(t.bark));
    c.fillStyle = SAP;
    c.fill(new Path2D(t.wood));
    t.rings.forEach((ring) => {
      c.strokeStyle = ring.color;
      c.lineWidth = ring.width;
      c.stroke(new Path2D(ring.d));
    });
    if (t.now) {
      c.strokeStyle = FLOWER;
      c.lineWidth = 4;
      c.stroke(new Path2D(t.now));
    }
    c.restore();
    text(data.big, W / 2, cy + 85, 380, { weight: 800, color: FLOWER, align: 'center', outline: 44, max: 600 });
    text(data.unit, W / 2, cy + 190, 92, { weight: 700, color: '#44291a', align: 'center', outline: 28 });
    if (data.rest) text(data.rest, W / 2, cy + 272, 62, { weight: 700, color: '#44291a', align: 'center', outline: 24 });

    // রাশি
    c.save();
    c.translate(M, 1092);
    c.scale(4.6, 4.6);
    c.strokeStyle = SAP;
    c.lineWidth = 1.7;
    c.stroke(new Path2D(SIGNS[data.sign.index]));
    c.restore();
    text(`${data.sign.name} রাশি`, M + 140, 1142, 68, { weight: 700, color: SAP, max: 420 });
    text(data.sign.range, M + 140, 1206, 34, { max: 420 });
    text('পরের জন্মদিন', W - M, 1140, 34, { align: 'right', max: 360 });
    text(data.next, W - M, 1196, 46, { weight: 600, align: 'right', max: 360 });

    // মোট হিসাব
    rule(1240);
    const col = (W - 2 * M) / 3;
    c.font = `700 56px ${FAMILY}`;
    const widest = Math.max(...data.totals.map(([, value]) => c.measureText(value).width));
    const size = Math.min(56, Math.floor((56 * (col - 24)) / widest)); // সব সংখ্যা এক মাপে
    data.totals.forEach(([label, value], i) => {
      const x = M + (i % 3) * col;
      const y = 1310 + Math.floor(i / 3) * 118;
      text(value, x, y, size, { weight: 700 });
      text(label, x, y + 40, 32, { max: col - 24 });
    });

    // পরের ২০টি জন্মদিন
    rule(1500);
    text(data.birthdaysTitle, M, 1558, 40, { weight: 600, color: SAP, max: 640 });
    text('সাল, বার, বয়স', W - M, 1558, 30, { align: 'right' });
    const cell = (W - 2 * M) / 4;
    data.birthdays.forEach(([year, day, age], i) => {
      const x = M + Math.floor(i / 5) * cell;
      const y = 1614 + (i % 5) * 46;
      text(year, x, y, 30, { weight: 600 });
      text(day, x + 86, y, 28, { max: 66 });
      text(age, x + cell - 26, y, 30, { weight: 600, color: SAP, align: 'right' });
    });

    text(data.asOf, M, 1872, 30, { max: 480 });
    if (data.site) text(data.site, W - M, 1872, 30, { align: 'right', max: 440 });

    return new Promise((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('poster'))), 'image/png'));
  }

  root.Poster = { draw, SIGNS };
})(this);
