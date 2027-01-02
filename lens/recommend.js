// 생활 패턴 기반 추천 순위 + 주력 상품 가산점. 근거는 카탈로그에서 확인한 태그·분류만 사용한다.
(function (root) {
  const NEEDS = [
    { id: 'near', short: '근거리 작업',    label: '스마트폰·PC 등 근거리 작업이 많아요' },
    { id: 'night', short: '야간 운전',   label: '야간 운전을 자주 해요' },
    { id: 'glare', short: '번짐·눈부심',   label: '빛 번짐·눈부심이 불편해요' },
    { id: 'outdoor', short: '야외·햇빛', label: '야외 활동이 많고 햇빛에 민감해요' },
    { id: 'adapt', short: '누진 적응',   label: '누진 렌즈 적응이 걱정돼요' },
    { id: 'thin', short: '얇고 가벼움',    label: '얇고 가벼운 렌즈를 원해요' }
  ];
  const has = (g, t) => g.variants.some(v => (v.lens.tags || []).includes(t));

  // 반환: {w: 점수, why: 이유} 또는 null. g: 상품 그룹(검색 결과), 제작 가능한 굴절률만 근거로 사용
  const RULES = {
    near(g) {
      if (g.type === '오피스') return { w: 2, why: '근거리·실내 작업에 맞춘 오피스 렌즈' };
      if (/모바일/.test(g.name)) return { w: 2, why: '모바일(근거리) 사용 중심 제품' };
      return null;
    },
    night(g) {
      return has(g, '야간운전') ? { w: 2, why: '야간 운전 용도 제품 (눈부심·번짐·대비감도 대응)' } : null;
    },
    glare(g) {
      const t = ['눈부심·번짐 차단', '대비감도 최적화', '어두운 환경 대비감'].filter(x => has(g, x));
      return t.length ? { w: 2, why: '눈부심·번짐 관련 설계: ' + t.join(', ') } : null;
    },
    outdoor(g) {
      if (g.type === '변색 전용') return { w: 2, why: '변색 내장 렌즈 (실외에서 자동으로 어두워짐)' };
      if (has(g, '조도 민감성')) return { w: 2, why: '밝기(조도) 변화 대응 라인 · 변색 선택 가능' };
      if (g.feasible.some(v => v.lens.photo != null || v.lens.builtinPhoto)) return { w: 1, why: '변색 옵션 선택 가능 (추가금)' };
      return null;
    },
    adapt(g) {
      if (g.type !== '다초점' && g.type !== '오피스') return null;
      if (has(g, '한국인 맞춤 설계')) return { w: 2, why: '한국인 데이터 기반 맞춤 설계 (적응 용이 카탈로그 표기)' };
      if (/인디비주얼/.test(g.design)) return { w: 2, why: '착용 조건을 반영하는 인디비주얼 맞춤 설계' };
      return null;
    },
    thin(g) {
      if (g.type === '근시 억제') return null;
      const hi = g.feasible.filter(v => v.lens.idx >= 1.67).map(v => v.lens.idx.toFixed(2));
      const hiTxt = hi.length ? ' · 고굴절 ' + hi.join('/') + ' 제작 가능(현재 도수 기준)' : '';
      if (/양면/.test(g.design || '')) return { w: 3, why: '양면 비구면 설계(최우선)' + hiTxt };
      return hi.length ? { w: 1, why: '고굴절 ' + hi.join('/') + '로 얇게 제작 가능 (현재 도수 기준)' } : null;
    }
  };

  function isFlagship(g, list) { return (list || []).some(x => x === g.name || x === g.brand + '|' + g.name); }

  // groups: search().ok, needs: ['near',...], 반환: 각 g.rec = {score, matched:[{id,w,why}], flagship, needCount}
  function annotate(groups, needs, flagList, boost, cfg) {
    cfg = cfg || {};
    groups.forEach(g => {
      const matched = [];
      needs.forEach(id => { const r = RULES[id] && RULES[id](g); if (r) matched.push({ id: id, w: r.w, why: r.why }); });
      const fl = isFlagship(g, flagList);
      const prog = g.type === '다초점';
      const pm = prog && isFlagship(g, cfg.premium);
      // 누진은 주력·프리미엄을 더 강하게 우선 (주력이면서 프리미엄이면 둘 중 큰 값만)
      const bonus = prog ? Math.max(fl ? (cfg.progFlag || boost) : 0, pm ? (cfg.progPremium || 0) : 0) : (fl ? boost : 0);
      g.rec = { matched: matched, flagship: fl, premium: pm, needCount: needs.length,
        score: matched.reduce((s, m) => s + m.w, 0) + bonus };
    });
    return groups;
  }
  // '얇고 가벼움' 선택 시: 단초점 중 양면 비구면이 아닌 것은 뒤로 (누진·오피스는 양면 구분이 없어 그대로 점수 순)
  function thinFirst(g) { return (g.type === '단초점' && !/양면/.test(g.design || '')) ? 1 : 0; }
  // 설계 등급: 양면 비구면(0) > 비구면·누진 등(1) > 구면(2)
  function tier(g) { const d = g.design || ''; return /양면/.test(d) ? 0 : (/(^|[^비])구면/.test(d) && !/비구면/.test(d) ? 2 : 1); }
  // 추천순: 점수 높은 순 → 설계 등급(양면 비구면 우선) → 총액 낮은 순
  function byRecFor(needs) {
    if (!(needs || []).includes('thin')) return byRec;
    return (a, b) => (thinFirst(a) - thinFirst(b)) || byRec(a, b);
  }
  function byRec(a, b) { return (b.rec.score - a.rec.score) || (tier(a) - tier(b)) || (a.minTotal - b.minTotal); }
  // 같은 상품군(family)에 제작 가능한 비구면이 있으면 구면 버전은 숨긴다
  function hideSpherical(ok) {
    const fam = g => g.variants[0].lens.family || null;
    const hidden = [], kept = [];
    ok.forEach(g => {
      const f = fam(g);
      if (f && tier(g) === 2 && ok.some(o => o !== g && fam(o) === f && tier(o) < 2)) hidden.push(g); else kept.push(g);
    });
    return { ok: kept, hidden: hidden };
  }

  const api = { NEEDS, RULES, annotate, byRec, byRecFor, isFlagship, hideSpherical, tier };
  root.LensRecommend = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
