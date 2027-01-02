(function () {
  const L = self.LensLogic, DATA = self.LENS_DATA;
  const LPM = self.LensPriceMatch || null;
  const $ = id => document.getElementById(id);
  const won = n => Math.round(Number(n) || 0).toLocaleString('ko-KR') + '원';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const EXAMPLE = { 'od-sph': '-5.25', 'od-cyl': '-0.75', 'od-add': '+1.75', 'os-sph': '-4.75', 'os-cyl': '-1.25', 'os-add': '' };
  const ids = Object.keys(EXAMPLE);
  const R_LABEL = {}; (self.LensRecommend ? self.LensRecommend.NEEDS : []).forEach(n => { R_LABEL[n.id] = n.short; });

  // CRM 실시간 가격 연동 (읽기 전용 · products 에서 원가 cost 는 조회하지 않음)
  const SUPABASE_URL = 'https://vwapjzgtttocodqkepto.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3YXBqemd0dHRvY29kcWtlcHRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1NzEwMjEsImV4cCI6MjExMTE0NzAyMX0.tzvJ4mXKegAFzF5zeQA6bsL8B801V9tgLL9pX8ozdd0';
  let liveIndex = null;        // Map(lensKey → CRM row)
  let liveStatus = 'loading';  // loading | live | fallback
  let liveMatchedGroups = 0;
  let liveRev = 0;             // 실시간 가격 세대 (로드 시 증가)
  let lastSig = null;          // 같은 상태로 결과 DOM을 불필요하게 갈아끼우지 않기 위한 서명

  // ── URL 파라미터 주입 (?od_s=&od_c=&od_a=&os_s=&os_c=&os_a=&name=) ──
  const qs = new URLSearchParams(location.search);
  const qp = k => { const v = qs.get(k); return v == null ? '' : v.trim(); };
  const fromUrl = { 'od-sph': qp('od_s'), 'od-cyl': qp('od_c'), 'od-add': qp('od_a'), 'os-sph': qp('os_s'), 'os-cyl': qp('os_c'), 'os-add': qp('os_a') };
  const hasUrlPower = ids.some(i => fromUrl[i] !== '');
  const patientName = qp('name');

  function fmtInput(v) {
    if (v === '' || v == null) return '';
    const n = L.parseNum(v);
    if (isNaN(n)) return v;
    return n === 0 ? '0.00' : L.fmt(n);
  }
  function setFields(map) {
    ids.forEach(i => { $(i).value = fmtInput(map[i] || ''); $(i).setAttribute('aria-invalid', 'false'); });
    render();
  }

  function readEye(key, label, odAdd) {
    const sphT = $(key + '-sph').value, cylT = $(key + '-cyl').value, addT = $(key + '-add').value;
    const errs = [];
    const sphN = L.parseNum(sphT), cylN = L.parseNum(cylT), addN = L.parseNum(addT);
    const mark = (id, bad) => $(id).setAttribute('aria-invalid', bad ? 'true' : 'false');
    const sphBad = sphT.trim() !== '' && isNaN(sphN), cylBad = cylT.trim() !== '' && isNaN(cylN), addBad = addT.trim() !== '' && isNaN(addN);
    mark(key + '-sph', sphBad); mark(key + '-cyl', cylBad); mark(key + '-add', addBad);
    if (sphBad || cylBad || addBad) errs.push(label + ' 값을 숫자로 입력해 주세요 (예: -3.25)');
    if (isNaN(sphN)) return { eye: null, errs: errs, entered: false };
    const e = L.normalizeEye(sphN, cylN);
    e.label = label;
    e.add = isNaN(addN) ? (key === 'os' && odAdd > 0 ? odAdd : 0) : Math.max(0, addN);
    return { eye: e, errs: errs, entered: true };
  }

  // CRM 실시간 판매가를 추천 결과에 반영 (일치하는 품목만, 나머지는 기본 가격표 유지)
  function applyLivePrices(groups) {
    if (!liveIndex || !LPM) return;
    groups.forEach(g => {
      let crmName = null;
      g.variants.forEach(v => {
        const hit = liveIndex.get(LPM.lensKey(v.lens));
        v.crm = hit || null;
        if (hit && hit.crmName) crmName = hit.crmName;
        if (hit && v.res.feasible) {
          v.res.base = hit.price;
          v.res.total = hit.price + v.res.extras;
        }
      });
      // 별칭으로 묶인 CRM 품목은 카드 표시명과 계산기 전달명도 CRM 이름 기준으로 쓴다.
      // (예: 니콘 양면비구면 NL 여벌 → 마이옵씨 양면비구면 퓨어블루)
      if (crmName) g.name = crmName;
      if (g.feasible.length) g.minTotal = Math.min.apply(null, g.feasible.map(v => v.res.total));
    });
  }

  function optionText(v) {
    const names = [];
    if (v.res.tintAdd) names.push('착색');
    if (v.res.photoAdd) names.push('변색');
    if (v.res.photoIncluded) names.push('변색 내장');
    if (v.res.controlAdd) names.push('메이리오 컨트롤');
    return names;
  }
  // 계산기로 보내기: 상품명+굴절률(+선택 옵션), 최종 옵션가 포함 총액
  function calcHref(g, v) {
    const base = g.name.indexOf(g.brand) === 0 ? g.name : g.brand + ' ' + g.name;
    const opts = optionText(v);
    const name = base.trim() + ' ' + v.lens.idx.toFixed(2) + (opts.length ? ' (' + opts.join('·') + ')' : '');
    const p = new URLSearchParams();
    p.set('lens_name', name);
    p.set('lens_price', String(Math.round(v.res.total)));
    return '../calc/?' + p.toString();
  }

  function render() {
    // 입력값 서명: 같은 상태(예: 입력 후 blur의 change 이벤트)면 DOM을 다시 그리지 않는다.
    // 다시 그리면 그 순간 누른 링크·버튼의 클릭이 새 노드로 전달되지 않을 수 있다.
    const sig = JSON.stringify([
      ids.map(i => { const t = $(i).value.trim(); const n = L.parseNum(t); return t === '' ? '' : (isNaN(n) ? t : n); }),
      (document.querySelector('input[name="purpose"]:checked') || {}).value || 'all',
      $('opt-tint').checked, $('opt-photo').checked, $('opt-control').checked,
      Array.from(document.querySelectorAll('.need:checked')).map(x => x.value),
      (document.querySelector('input[name="sort"]:checked') || {}).value || 'rec',
      liveRev
    ]);
    if (sig === lastSig) return;
    lastSig = sig;
    const od = readEye('od', '우안', 0);
    const odAdd = od.eye ? od.eye.add : 0;
    const os = readEye('os', '좌안', odAdd);
    const eyes = [od.eye, os.eye].filter(Boolean);
    const out = $('results');
    const errs = od.errs.concat(os.errs);
    if (!eyes.length) {
      out.innerHTML = (errs.length ? '<section class="card sum-card"><div class="notes">' + errs.map(e => '<div class="note warn">' + esc(e) + '</div>').join('') + '</div></section>' : '') +
        '<div class="empty">구면(SPH) 도수를 입력하면 제작 가능한 렌즈가 나옵니다.</div>';
      return;
    }
    const purpose = document.querySelector('input[name="purpose"]:checked').value;
    const opts = { tint: $('opt-tint').checked, photo: $('opt-photo').checked, control: $('opt-control').checked };
    const res = L.search(DATA, eyes, opts, purpose);
    const rec = L.recommendIdx(eyes);
    self.__rec = rec;
    const sortEl = document.querySelector('input[name="sort"]:checked');
    const sort = sortEl ? sortEl.value : 'rec';
    const R = self.LensRecommend;
    const needs = Array.from(document.querySelectorAll('.need:checked')).map(x => x.value);
    const hs = R.hideSpherical(res.ok); res.ok = hs.ok;
    R.annotate(res.ok, needs, self.FLAGSHIP, self.FLAGSHIP_BOOST || 1.5, { premium: self.PREMIUM, progFlag: self.PROG_FLAGSHIP_BOOST, progPremium: self.PROG_PREMIUM_BOOST });
    applyLivePrices(res.ok);
    applyLivePrices(res.bad);
    const cmp = sort === 'rec' ? R.byRecFor(needs) : sort === 'brand' ? (a, b) => (a.brand + a.name).localeCompare(b.brand + b.name, 'ko')
      : sort === 'desc' ? (a, b) => b.minTotal - a.minTotal : (a, b) => a.minTotal - b.minTotal;
    res.ok.sort(cmp);

    const notes = errs.map(e => ['warn', e]);
    eyes.forEach(e => { if (e.transposed) notes.push(['', e.label + ': 플러스 난시 ' + L.fmt(e.origSph) + ' / ' + L.fmt(e.origCyl) + ' → ' + L.fmt(e.sph) + ' / ' + L.fmt(e.cyl) + '로 변환해 판정했습니다.']); });
    if (eyes.length === 2 && Math.abs(eyes[0].sph - eyes[1].sph) >= 2) notes.push(['warn', '양안 구면 차이가 ' + Math.abs(eyes[0].sph - eyes[1].sph).toFixed(2) + 'D입니다. 부등시 여부를 확인하세요.']);
    notes.push(['', '가장 강한 도수 기준 참고 굴절률은 ' + rec.toFixed(2) + ' 입니다. 해당 굴절률을 은은한 세이지색으로 표시합니다.']);
    const kemiOut = res.bad.filter(g => g.brand === '케미' && g.variants.some(v => v.res.reasons.some(r => !/^(착색|변색) 불가$/.test(r))));
    if (kemiOut.length && res.ok.some(g => g.brand !== '케미'))
      notes.push(['', '케미는 이 도수에서 제작 범위 밖인 제품(' + kemiOut.map(g => g.name).join(', ') + ')이 있습니다. 케미는 확실히 제작되는 안정 범위만 판정하므로, 이 경우 에실로·니콘 등 수입 브랜드 제품으로 안내하세요.']);
    if (sort === 'rec') {
      const flagN = (self.FLAGSHIP || []).length + (self.PREMIUM || []).length;
      if (needs.length || flagN) notes.push(['', '추천순: ' + (needs.length ? '선택한 생활 패턴과 일치하는 제품을 위로, ' : '') + (flagN ? '주력·프리미엄 상품에 가산점(누진은 더 크게)을 주어 ' : '') + '같은 점수끼리는 총액이 낮은 순으로 나열합니다.']);
      else notes.push(['', '생활 패턴을 선택하면 맞는 제품이 위로 올라옵니다. 지금은 총액 낮은 순입니다.']);
    }
    if (hs.hidden.length) notes.push(['', hs.hidden.map(g => g.name).join(', ') + '(구면)은 같은 상품군의 비구면 제품이 가능해 숨겼습니다.']);
    if (purpose === 'all' && !res.hasAdd) notes.push(['', 'ADD가 없어 다초점과 오피스 렌즈는 제외했습니다.']);
    if (purpose === '야간운전') notes.push(['', '야간 운전 용도는 눈부심·번짐·대비감도에 맞춘 제품(케미 X-DRIVE, 에실로 피지오 익스텐시, 니콘 Z 시리즈)만 보여줍니다. 누진형은 ADD를 입력해야 나옵니다.']);
    if (purpose === 'all') notes.push(['', '근시 억제 렌즈는 용도에서 직접 선택하면 나옵니다.']);

    let html = '<section class="card sum-card"><div class="sum-top"><strong>제작 가능 ' + res.ok.length + '개 제품</strong>' +
      (res.bad.length ? '<span class="quiet">· 제작 불가 ' + res.bad.length + '개</span>' : '') +
      '<span class="ref-chip">참고 굴절률 ' + rec.toFixed(2) + '</span></div>' +
      '<div class="notes">' + notes.map(n => '<div class="note ' + n[0] + '">' + esc(n[1]) + '</div>').join('') + '</div></section>';

    if (!res.ok.length) html += '<div class="empty">조건에 맞는 렌즈가 없습니다. 아래 제작 불가 사유를 확인해 보세요.</div>';

    res.ok.forEach(g => {
      html += '<article class="lens-card"><header class="lc-head"><span class="pill type">' + esc(g.type) + '</span><h3>' + esc(g.name) + '</h3><span class="lc-sub">' + esc(g.brand) + ' · ' + esc(g.design) + '</span>';
      const tags = new Set(); g.variants.forEach(v => (v.lens.tags || []).forEach(t => tags.add(t)));
      if (g.rec && g.rec.flagship) html += '<span class="pill flag">주력</span>';
      if (g.rec && g.rec.premium) html += '<span class="pill flag">프리미엄</span>';
      if (g.rec && needs.length) html += '<span class="pill good">생활 패턴 ' + g.rec.matched.length + '/' + needs.length + ' 일치</span>';
      tags.forEach(t => { html += '<span class="pill">' + esc(t) + '</span>'; });
      const full = g.variants[0].lens.name;
      if (self.LensDetail && self.LensDetail.has(g.variants[0].lens.name)) html += '<button type="button" class="btn sm info" data-info="' + esc(full) + '">설계·가격 설명</button>';
      html += '</header><div class="variants">';
      g.variants.forEach(v => {
        if (!v.res.feasible) return;
        const isRec = Math.abs(v.lens.idx - rec) < 1e-6;
        const parts = [won(v.res.base)];
        if (v.res.tintAdd) parts.push('착색 +' + won(v.res.tintAdd));
        if (v.res.photoAdd) parts.push('변색 +' + won(v.res.photoAdd));
        if (v.res.controlAdd) parts.push('메이리오 컨트롤 +' + won(v.res.controlAdd));
        if (v.res.photoIncluded) parts.push('변색 포함');
        html += '<div class="var' + (isRec ? ' rec' : '') + '">' +
          '<div class="v-idx">' + v.lens.idx.toFixed(2) + (isRec ? '<span class="v-tag">참고 굴절률</span>' : '') + '</div>' +
          '<div class="v-calc">' + esc(parts.join(' · ')) + '</div>' +
          '<div class="v-right">' +
            (v.crm ? '<span class="crm-badge" title="CRM 등록 판매가 · 기본 가격표 ' + won(v.lens.price) + '">CRM 가격</span>' : '') +
            '<span class="v-total">' + won(v.res.total) + '</span>' +
            '<a class="btn sm line" href="' + esc(calcHref(g, v)) + '" data-calc>계산기로</a>' +
          '</div></div>';
      });
      html += '</div>';
      const failed = g.variants.filter(v => !v.res.feasible);
      if (failed.length) html += '<div class="no">' + failed.map(v => '<div><b>' + v.lens.idx.toFixed(2) + '</b> 불가: ' + esc(v.res.reasons.join(' / ')) + '</div>').join('') + '</div>';
      if (g.rec && g.rec.matched.length) html += '<div class="why"><b>추천 이유</b>' + g.rec.matched.map(m => '<span>· ' + esc(R_LABEL[m.id]) + ' → ' + esc(m.why) + '</span>').join('') + '</div>';
      const w = g.variants.find(v => v.lens.warn && v.res.feasible);
      if (w) html += '<div class="cardwarn">' + esc(w.lens.warn) + '</div>';
      html += '</article>';
    });

    if (res.bad.length) {
      html += '<details class="bad-card"><summary>제작 불가 ' + res.bad.length + '개 제품과 사유</summary><ul>' +
        res.bad.map(g => '<li>' + esc(g.name) + ' <span class="lc-sub">' + esc(g.brand) + '</span>' +
          g.variants.map(v => '<small>' + v.lens.idx.toFixed(2) + ' · ' + esc(v.res.reasons.join(' / ')) + '</small>').join('') + '</li>').join('') +
        '</ul></details>';
    }
    html += '<p class="foot">' + (liveStatus === 'live'
      ? '가격은 양안 1쌍 기준입니다. CRM에 등록된 품목은 CRM 실시간 판매가(CRM 가격 배지)를 우선 표시하고, 나머지는 기본 가격표 가격입니다. 착색·변색 등 옵션 추가금은 기본 가격표 기준이며 주문제작 Rx 추가금은 반영하지 않았습니다. 도수 범위는 최종 주문 전에 거래처 기준으로 한 번 더 확인하세요.'
      : '가격은 기본 가격표 기준 양안 1쌍 가격이며, 주문제작 Rx 추가금은 반영하지 않았습니다. 도수 범위는 최종 주문 전에 거래처 기준으로 한 번 더 확인하세요.') + '</p>';
    out.innerHTML = html;
  }

  function step(target, d) {
    const el = $(target), cur = L.parseNum(el.value);
    let n = (isNaN(cur) ? 0 : cur) + d;
    if (/-add$/.test(target)) n = Math.max(0, n);
    el.value = (Math.abs(n) < 1e-9 && /-add$/.test(target)) ? '' : (n === 0 ? '0.00' : L.fmt(n));
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ── CRM 실시간 판매가 읽기 (SELECT 전용 · 세션이 있을 때만) ──
  async function fetchLensProducts(client) {
    const PAGE = 1000;
    let all = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await client
        .from('products')
        .select('id,category,brand,name,option,price')
        .eq('category', 'lens')
        .order('brand').order('name').order('option').order('id')
        .range(from, from + PAGE - 1);
      if (error) throw error;
      const rows = data || [];
      all = all.concat(rows);
      if (rows.length < PAGE) break;
      if (from >= PAGE * 49) break;
    }
    return all;
  }
  async function loadLivePrices() {
    const meta = $('priceMeta');
    if (!window.supabase || !window.supabase.createClient || !LPM) { liveStatus = 'fallback'; meta.textContent = '기본 가격표 기준'; return; }
    try {
      const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const sres = await client.auth.getSession();
      const session = sres && sres.data ? sres.data.session : null;
      if (!session) { liveStatus = 'fallback'; meta.textContent = '기본 가격표 기준 · CRM 로그인 시 실시간 판매가 연동'; return; }
      const rows = await fetchLensProducts(client);
      const m = LPM.matchLenses(rows, DATA);
      liveIndex = m.byLens;
      liveStatus = 'live';
      liveRev++;
      const grp = new Set(); liveIndex.forEach(r => grp.add((r.brand || '') + '|' + r.name));
      liveMatchedGroups = grp.size;
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
      meta.textContent = 'CRM 실시간 판매가 연동 · ' + liveMatchedGroups + '개 제품 ' + liveIndex.size + '개 굴절률 일치 · ' + hh + ':' + mm + ' 기준';
      render();
    } catch (e) {
      liveStatus = 'fallback';
      liveRev++;
      meta.textContent = '기본 가격표 기준 · CRM 가격을 불러오지 못했어요';
    }
  }

  document.querySelectorAll('.stepper button').forEach(b => b.addEventListener('click', () => step(b.dataset.t, parseFloat(b.dataset.d))));
  $('results').addEventListener('click', e => {
    const b = e.target.closest('[data-info]');
    if (b) self.LensDetail.open(b.dataset.info, self.__rec);
  });
  document.getElementById('panel').addEventListener('input', render);
  document.getElementById('panel').addEventListener('change', render);
  ids.forEach(i => $(i).addEventListener('blur', () => { const n = L.parseNum($(i).value); if (!isNaN(n) && $(i).value.trim() !== '') $(i).value = (n === 0 ? '0.00' : L.fmt(n)); }));
  $('btn-example').addEventListener('click', () => setFields(EXAMPLE));
  $('btn-clear').addEventListener('click', () => setFields({}));

  if (patientName) {
    const chip = $('patientChip');
    chip.textContent = patientName + '님 도수 기준';
    chip.hidden = false;
    document.title = patientName + '님 렌즈 추천 · 테오비스 옵티카';
  }

  // URL에 도수 값이 하나라도 있으면 예시 도수 대신 그 값으로 즉시 판정, 없으면 기존처럼 예시 도수
  setFields(hasUrlPower ? fromUrl : EXAMPLE);
  loadLivePrices();
})();
