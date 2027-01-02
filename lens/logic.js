(function (root) {
  const EPS = 1e-6;

  function parseNum(s) {
    if (s === null || s === undefined) return NaN;
    const t = String(s).trim().replace(/[−–]/g, '-');
    if (t === '') return NaN;
    if (!/^[+-]?\d*\.?\d+$/.test(t)) return NaN;
    return parseFloat(t);
  }
  function fmt(n) {
    if (Math.abs(n) < EPS) return '0.00';
    return (n < 0 ? '-' : '+') + Math.abs(n).toFixed(2);
  }
  function rangeText(lo, hi) { return fmt(hi) + ' ~ ' + fmt(lo); }
  function stepOK(x, step) {
    const q = x / step;
    return Math.abs(q - Math.round(q)) < 1e-6;
  }

  // 플러스 난시는 마이너스 난시로 변환한다.
  function normalizeEye(sph, cyl) {
    cyl = isNaN(cyl) ? 0 : cyl;
    if (cyl > EPS) return { sph: sph + cyl, cyl: -cyl, cylAbs: cyl, transposed: true, origSph: sph, origCyl: cyl };
    return { sph: sph, cyl: cyl, cylAbs: Math.abs(cyl), transposed: false, origSph: sph, origCyl: cyl };
  }

  function checkPower(lens, eye) {
    const segs = lens.segs;
    if (lens.unverified || !segs || !segs.length) return null; // 생산범위 자료 없음: 판정하지 않음(상품 경고문으로 안내)
    const total = eye.sph + eye.cyl; // 합도수(마이너스 난시 기준 가장 마이너스 쪽 경선)
    for (const s of segs) {
      if ((s.sum == null || total >= s.sum - EPS) &&
          eye.sph >= s.s[0] - EPS && eye.sph <= s.s[1] + EPS &&
          eye.cylAbs >= s.c[0] - EPS && eye.cylAbs <= s.c[1] + EPS &&
          stepOK(eye.sph, s.step)) return null;
    }
    const minS = Math.min(...segs.map(s => s.s[0]));
    const maxS = Math.max(...segs.map(s => s.s[1]));
    if (eye.sph < minS - EPS || eye.sph > maxS + EPS) {
      return '구면 ' + fmt(eye.sph) + 'D가 제작 범위(' + rangeText(minS, maxS) + ') 밖';
    }
    const inS = segs.filter(s => eye.sph >= s.s[0] - EPS && eye.sph <= s.s[1] + EPS);
    if (!inS.length) return '구면 ' + fmt(eye.sph) + 'D는 제작 구간에 해당하지 않음';
    const stepOk = inS.filter(s => stepOK(eye.sph, s.step));
    if (!stepOk.length) return '이 구간은 ' + inS[0].step.toFixed(2) + 'D 단위 구면만 제작 가능';
    const cmax = Math.max(...stepOk.map(s => s.c[1]));
    const cmin = Math.min(...stepOk.map(s => s.c[0]));
    if (eye.cylAbs > cmax + EPS) {
      return cmax < EPS
        ? '구면 ' + fmt(eye.sph) + 'D 구간에서는 난시 제작 불가'
        : '난시 ' + fmt(-eye.cylAbs) + 'D가 이 구면 구간의 최대(' + fmt(-cmax) + 'D)를 초과';
    }
    if (eye.cylAbs < cmin - EPS) {
      return '이 구면 구간에서는 난시 ' + fmt(-cmin) + ' ~ ' + fmt(-stepOk[0].c[1]) + 'D만 제작 가능';
    }
    const sumSeg = stepOk.find(s => s.sum != null && total < s.sum - EPS);
    if (sumSeg) return '합도수(구면+난시) ' + fmt(total) + 'D가 제작 범위(' + fmt(sumSeg.sum) + 'D까지) 밖';
    return '도수가 제작 구간에 맞지 않음';
  }

  function checkAdd(lens, add) {
    if (!lens.add) return null;
    if (!(add > EPS)) return 'ADD가 필요한 렌즈';
    if (lens.unverified) return null;
    if (add < lens.add[0] - EPS || add > lens.add[1] + EPS) {
      return 'ADD ' + fmt(add) + 'D가 범위(' + fmt(lens.add[0]) + ' ~ ' + fmt(lens.add[1]) + ') 밖';
    }
    return null;
  }

  // eyes: [{key:'OD', label:'우안', sph, cyl, add}] (이미 normalizeEye 적용)
  function evaluate(lens, eyes, opts) {
    const reasons = [];
    for (const e of eyes) {
      const r1 = checkPower(lens, e);
      if (r1) reasons.push(e.label + ': ' + r1);
      const r2 = checkAdd(lens, e.add);
      if (r2) reasons.push(e.label + ': ' + r2);
    }
    let extras = 0, tintAdd = 0, photoAdd = 0, photoIncluded = false, controlAdd = 0;
    if (opts.tint) {
      if (lens.tint == null) reasons.push('착색 불가');
      else { tintAdd = lens.tint; extras += tintAdd; }
    }
    if (opts.photo) {
      if (lens.builtinPhoto) photoIncluded = true;
      else if (lens.photo == null) reasons.push('변색 불가');
      else { photoAdd = lens.photo; extras += photoAdd; }
    }
    if (opts.control) {
      if (lens.control == null) reasons.push('메이리오 컨트롤 코팅 해당 없음');
      else if (opts.photo) reasons.push('메이리오 컨트롤은 클리어 전용(변색 불가)');
      else { controlAdd = lens.control; extras += controlAdd; }
    }
    return {
      feasible: reasons.length === 0, reasons: reasons,
      base: lens.price, extras: extras, tintAdd: tintAdd, photoAdd: photoAdd, controlAdd: controlAdd,
      photoIncluded: photoIncluded, total: lens.price + extras
    };
  }

  function recommendIdx(eyes) {
    let m = 0;
    for (const e of eyes) m = Math.max(m, Math.abs(e.sph), Math.abs(e.sph + e.cyl));
    return m <= 4 ? 1.6 : (m <= 8 ? 1.67 : 1.74);
  }

  // purpose: all | 단초점 | 다초점 | 오피스 | 변색 전용 | 근시 억제
  function search(lenses, eyes, opts, purpose) {
    const hasAdd = eyes.some(e => e.add > EPS);
    const groups = new Map();
    for (const l of lenses) {
      if (purpose === 'all') {
        if (l.type === '근시 억제') continue;
        if (!hasAdd && (l.type === '다초점' || l.type === '오피스')) continue;
      } else if (purpose === '야간운전') {
        if (!(l.tags || []).includes('야간운전')) continue;
        if (!hasAdd && l.type === '다초점') continue;
      } else if (l.type !== purpose) continue;
      const k = l.brand + '|' + l.name;
      if (!groups.has(k)) groups.set(k, { key: k, brand: l.brand, name: l.name, type: l.type, design: l.design, variants: [] });
      groups.get(k).variants.push({ lens: l, res: evaluate(l, eyes, opts) });
    }
    const ok = [], bad = [];
    for (const g of groups.values()) {
      g.variants.sort((a, b) => a.lens.idx - b.lens.idx);
      g.feasible = g.variants.filter(v => v.res.feasible);
      g.minTotal = g.feasible.length ? Math.min(...g.feasible.map(v => v.res.total)) : null;
      (g.feasible.length ? ok : bad).push(g);
    }
    return { ok: ok, bad: bad, hasAdd: hasAdd };
  }

  const api = { parseNum, fmt, rangeText, normalizeEye, checkPower, checkAdd, evaluate, recommendIdx, search };
  root.LensLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
