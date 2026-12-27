/* গাছের গুঁড়ি: প্রতিটি বলয় এক বছর। পেজ (SVG) আর পোস্টার (canvas) দুই জায়গাতেই এই আকার ব্যবহার হয় */
(function (root) {
  function randomFrom(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function build(years, fraction, seed) {
    const rnd = randomFrom(seed);
    const [a, b, c] = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
    const edge = years === null ? 165 : 125 + 55 * Math.min(1, years / 50); // কম বয়সে গুঁড়ি ছোট

    // কোণ মাপা হয় উপরের দিক থেকে, ঘড়ির কাঁটার দিকে
    const at = (r, angle) => {
      const w = r * (1 + 0.03 * Math.sin(2 * angle + a) + 0.018 * Math.sin(3 * angle + b) + 0.012 * (r / edge) * Math.sin(7 * angle + c));
      return [w * Math.sin(angle), -w * Math.cos(angle)];
    };
    const path = (r, part) => {
      const steps = Math.max(2, Math.round(120 * part));
      let d = '';
      for (let i = 0; i <= steps; i++) {
        const [x, y] = at(r, (i / steps) * part * 2 * Math.PI);
        d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
      }
      return part === 1 ? d + 'Z' : d;
    };

    const trunk = { edge, bark: path(edge + 9, 1), wood: path(edge, 1), rings: [], now: null };
    if (years === null) return trunk;

    // প্রতিটি বছর একটু আলাদা চওড়া, আসল গাছের মতো
    const widths = Array.from({ length: years + 1 }, () => 0.7 + rnd() * 0.6);
    const sum = widths.reduce((x, y) => x + y, 0) + 0.5;
    let r = 4;
    widths.forEach((w, i) => {
      r += (w / sum) * (edge - 4);
      if (i === years) {
        if (fraction > 0) trunk.now = path(r, fraction);
        return;
      }
      const decade = (i + 1) % 10 === 0;
      trunk.rings.push({
        year: i + 1,
        d: path(r, 1),
        decade,
        color: decade ? '#6b3f1d' : '#9a6532',
        width: decade ? 1.8 : years > 60 ? 0.6 : 0.9,
        label: decade ? at(r, 2.2) : null,
      });
    });
    return trunk;
  }

  root.Trunk = { build };
})(this);
