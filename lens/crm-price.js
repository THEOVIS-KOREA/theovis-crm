// CRM `products`(category='lens') ↔ 렌즈 추천 데이터(data.js) 판매가 매칭 — 읽기 전용.
// 브랜드·상품명 정규화(공백/기호/유형 접두어 제거, 일부 별칭) + 굴절률(option)로 같은 품목을 찾는다.
// CRM 조회는 id,category,brand,name,option,price 만 SELECT 하며(원가 cost 제외) 어떤 쓰기도 하지 않는다.
(function (root) {
  // CRM 상품명 앞에 붙는 유형 접두어 (예: "단초점 릴랙씨 네오", "다초점 ST")
  const TYPE_PREFIX = ['단초점', '다초점', '오피스', '변색전용', '근시억제', '누진'];
  // 이름이 달라 보이지만 같은 품목임이 가격표로 확인되는 별칭 (브랜드별 · 정규화 이름 → 추천 데이터 이름)
  //  · 케미 '다초점 ST/XT' = 매직폼 ST/XT (1.60·1.67·1.74 가격 동일)
  //  · 케미 '단초점 양면비구면' = 디프리 (1.60·1.67·1.74 가격 동일)
  //  · 니콘 '프레지오 파워Z' = 니콘 파워Z (1.60·1.67·1.74 가격 동일)
  //  · 니콘 '단초점 마이옵씨 양면비구면 퓨어블루' = 니콘 양면비구면 NL 여벌 (1.67 33만 동일)
  const ALIASES = {
    '케미': { 'ST': '매직폼ST', 'XT': '매직폼XT', '양면비구면': '디프리' },
    '니콘': { '프레지오파워Z': '파워Z', '마이옵씨양면비구면퓨어블루': '양면비구면NL여벌' }
  };
  // 별칭으로 묶은 품목 중 화면 표시명·계산기 전달명을 CRM 이름 기준으로 보여 줄 것
  // (브랜드별 · CRM 정규화 이름 → 카드 제목). 브랜드는 카드 부제와 계산기 이름 앞에 붙는다.
  //  · CRM '니콘 단초점 마이옵씨 양면비구면 퓨어블루' → 카드 제목 '마이옵씨 양면비구면 퓨어블루'
  const ALIAS_CRM_NAMES = {
    '니콘': { '마이옵씨양면비구면퓨어블루': '마이옵씨 양면비구면 퓨어블루' }
  };

  function clean(s) {
    return String(s == null ? '' : s).toUpperCase().replace(/[\s·・.\-_/()+,]/g, '');
  }
  // 브랜드·유형 접두어·에실로 '바리락스' 접두어를 뗀 정규화 상품명 (별칭 적용 전)
  function baseKey(name, brand) {
    const b = clean(brand);
    let k = clean(name);
    if (b && k.indexOf(b) === 0) k = k.slice(b.length);
    let changed = true;
    while (changed && k) {
      changed = false;
      for (let i = 0; i < TYPE_PREFIX.length; i++) {
        const p = TYPE_PREFIX[i];
        if (k.indexOf(p) === 0 && k.length > p.length) { k = k.slice(p.length); changed = true; }
      }
    }
    if (brand === '에실로' && k.indexOf('바리락스') === 0 && k.length > 4) k = k.slice(4);
    return k;
  }
  function aliasTarget(name, brand) {
    return (ALIASES[brand] || {})[baseKey(name, brand)] || null;
  }
  // 브랜드·유형 접두어를 뗀 정규화 상품명 (별칭이 있으면 추천 데이터 이름으로)
  function nameKey(name, brand) {
    return aliasTarget(name, brand) || baseKey(name, brand);
  }
  // option 문자열에서 굴절률 추출: "1.60" / "1.60 PUV" / "1.59" → 1.6, 1.6, 1.59 (없으면 null 예: "30p")
  function parseIdx(option) {
    const m = String(option == null ? '' : option).match(/(\d)\s*\.\s*(\d{1,2})/);
    if (!m) return null;
    return Math.round(parseFloat(m[1] + '.' + m[2]) * 100) / 100;
  }
  function productKey(brand, name, idx) {
    return String(brand || '') + '|' + nameKey(name, brand) + '|' + Number(idx).toFixed(2);
  }
  function lensKey(lens) {
    return lens.brand + '|' + lens.name + '|' + Number(lens.idx).toFixed(2);
  }

  // rows: CRM products [{id, category, brand, name, option, price}]
  // lenses: LENS_DATA 배열
  // 반환: { byLens: Map(lensKey → crm row), rows: 매칭 가능한 CRM 렌즈 행 목록, usedKeys: 매칭된 productKey 집합 }
  function matchLenses(rows, lenses) {
    const crm = new Map();
    (rows || []).forEach(r => {
      if (!r || (r.category && r.category !== 'lens')) return;
      const idx = parseIdx(r.option);
      if (idx == null) return;
      const price = Number(r.price);
      if (!Number.isFinite(price) || price <= 0) return;
      const k = productKey(r.brand, r.name, idx);
      if (!crm.has(k)) crm.set(k, { id: r.id, brand: r.brand, name: r.name, option: r.option, idx: idx, price: price, key: k,
        crmName: (ALIAS_CRM_NAMES[r.brand] || {})[baseKey(r.name, r.brand)] || null, matchedLens: [] });
    });
    const byLens = new Map();
    (lenses || []).forEach(l => {
      const row = crm.get(productKey(l.brand, l.name, l.idx));
      if (row) byLens.set(lensKey(l), row);
    });
    const usedKeys = new Set();
    byLens.forEach((row, lk) => { row.matchedLens.push(lk); usedKeys.add(row.key); });
    return { byLens: byLens, rows: Array.from(crm.values()), usedKeys: usedKeys };
  }

  const api = { nameKey: nameKey, aliasTarget: aliasTarget, parseIdx: parseIdx, productKey: productKey, lensKey: lensKey, matchLenses: matchLenses, ALIASES: ALIASES, ALIAS_CRM_NAMES: ALIAS_CRM_NAMES };
  root.LensPriceMatch = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
