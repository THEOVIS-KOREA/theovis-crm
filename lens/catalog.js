// 에실로 카탈로그(업로드 자료)를 정리한 라인별 설명. 가격은 만원 단위 표기를 원으로 바꾼 값.
self.CATALOG = {
  lines: [
    {
      id: 'xr', brand: '에실로', title: '바리락스 XR 시리즈',
      tagline: '움직이는 순간에도 지속되는 선명함',
      intro: '행동 인식 AI 기술로 100만 건 이상의 실제 착용자 데이터를 분석해 설계한 최상위 누진 렌즈입니다. 멀티태스킹과 빠른 시선 이동이 많은 생활에 맞춰져 있습니다.',
      tiers: [
        { name: '바리락스 XR Design', short: 'XR Design', tag: '기본 설계', inSheet: true, measures: [],
          adds: 'XR 시리즈의 기본 설계입니다. 카탈로그에 개인맞춤 표기가 붙지 않은 단계로, 개인 측정값을 따로 반영하지 않습니다.',
          corridor: '11mm(Short) / 14mm(Regular)',
          prices: { 1.5: 900000, 1.6: 1000000, 1.67: 1100000, 1.74: 1400000 } },
        { name: '바리락스 XR Fit', short: 'XR Fit', tag: '개인맞춤', inSheet: true,
          measures: ['안면각', '경사각', '정점 간 거리', '동공 간 거리', '피팅 높이'],
          adds: '착용자마다 다른 5가지 측정값을 렌즈 설계에 반영해 광학적 오차를 줄입니다.',
          corridor: '11~15mm (0.1mm 단위, 자동 지정)',
          prices: { 1.5: 1200000, 1.6: 1350000, 1.67: 1500000, 1.74: 1800000 } },
        { name: '바리락스 XR Track', short: 'XR Track', tag: '시습관', inSheet: true,
          measures: ['하방시', '시습관', '독서 거리', '측방시'],
          adds: '근거리 시습관(NVB) 측정값을 반영해 근용 시야를 최대 25% 넓힙니다. NVB 측정이 필수입니다.',
          corridor: 'NVB 값으로 자동 지정',
          prices: { 1.5: 1500000, 1.6: 1650000, 1.67: 1800000, 1.74: 2100000 } },
        { name: '바리락스 XR Pro', short: 'XR Pro', tag: '4D 개인맞춤', inSheet: false,
          measures: ['안구 회선점 거리(ERCD)', '머리 회전각(H3D+)', '우위안'],
          adds: 'Eyecode 3D 측정값과 우위안을 함께 고려한 설계입니다. NVB와 우위안 적용이 필수입니다.',
          corridor: 'NVB 값으로 자동 지정',
          prices: { 1.5: 1800000, 1.6: 2000000, 1.67: 2200000, 1.74: 2600000 } }
      ],
      tech: [
        { n: 'Nanoptix', d: '미세 나노 서페이싱으로 울렁임을 최대 90% 줄입니다.' },
        { n: 'Xtend', d: '손이 닿는 거리를 볼 때 고개를 움직이는 양을 줄입니다.' },
        { n: 'XR-motion', d: '착용자의 시각 행동을 반영해 움직이는 순간에도 선명한 시야를 유지합니다.' },
        { n: 'AI 디지털 트윈', d: '착용자의 3D 디지털 트윈을 만들고 실제 사용 환경을 시뮬레이션해 설계합니다.' },
        { n: '광대역 비전 볼륨', d: '30cm부터 먼 거리까지 선명한 영역이 바리락스 X 시리즈 대비 49% 넓다고 표기되어 있습니다(카탈로그 각주 기준).' },
        { n: '양안 균형', d: '좌우 처방 차이로 생기는 양안 렌즈 간 차이를 줄이도록 설계합니다.' }
      ],
      customers: ['휴대폰, 태블릿, 노트북 등 여러 기기를 함께 쓰는 멀티태스킹 고객', '골프, 러닝, 테니스 등 활동적인 스포츠를 즐기는 고객', '누진 렌즈 교체 시 적응이 오래 걸렸던 고객', '가입도가 높은 누진 렌즈 착용자'],
      options: [
        { n: '기본 코팅', v: 'SEE+UV (1.74와 수입 주문은 Crizal Rock)', app: 'info' },
        { n: '변색 (Transitions)', price: 200000, v: 'Gen S 선택 (1.74는 그레이/브라운만). XTRACTIVE는 1.74 불가', app: true },
        { n: 'PURE BLUE UV 블루라이트 필터링', price: 50000, v: '1.60 / 1.67만 가능', app: false },
        { n: '착색', price: 30000, v: '1.74 불가', app: false },
        { n: '프리즘', price: 100000, v: '', app: false }
      ],
      idxNote: '1.74는 수입 주문 표기(*)가 붙어 납기가 8~11일로 안내되어 있고, 기본 코팅이 Crizal Rock으로 바뀝니다. 납기 일수는 카탈로그에 8~9일, 10~11일 두 가지로 적혀 있어 확인이 필요합니다.',
      images: [
        { f: 'essilor-26', t: 'XR 시리즈 소개와 핵심 기술' },
        { f: 'essilor-29', t: 'XR 개인맞춤 (Eyecode, NVB, Fit)' },
        { f: 'essilor-21', t: 'XR 가격표와 제품 특징' },
        { f: 'essilor-27', t: 'XR 사양표 ① (Pro, Track)' },
        { f: 'essilor-28', t: 'XR 사양표 ② (Fit, Design)와 이점' }
      ]
    },
    {
      id: 'ext', brand: '에실로', title: '바리락스 피지오 익스텐시',
      tagline: '다양한 밝기에서도 깊이 있는 선명함',
      intro: '개인의 실제 동공 변화를 예측해 수차와 왜곡을 줄이고, 어두운 환경에서도 대비 감도를 높이는 프리미엄 누진 렌즈입니다.',
      tiers: [
        { name: '바리락스 피지오 익스텐시', short: '익스텐시', tag: '기본', inSheet: true, measures: [],
          adds: '피지오 익스텐시 기본 라인입니다.', corridor: '11mm(Short) / 14mm(Regular)',
          prices: { 1.5: 550000, 1.6: 650000, 1.67: 750000, 1.74: 900000 } },
        { name: '바리락스 피지오 익스텐시 KAN', short: '익스텐시 KAN', tag: '한국인맞춤', inSheet: true, measures: [],
          adds: '한국인의 시각 특성에 최적화한 설계로 더 편안하고 넓은 시야를 목표로 합니다. 에실로 R&D 센터가 안구 구조와 얼굴형 연구를 바탕으로 만들었습니다.',
          corridor: '11mm(Short) / 14mm(Regular)',
          prices: { 1.5: 650000, 1.6: 750000, 1.67: 850000, 1.74: 1000000 } },
        { name: '바리락스 피지오 익스텐시 Fit', short: '익스텐시 Fit', tag: '개인맞춤', inSheet: true,
          measures: ['안면각', '경사각', '정점 간 거리', '동공 간 거리', '피팅 높이'],
          adds: '개인 측정값을 반영해 광학적 성능을 높입니다.', corridor: '11~15mm (0.1mm 단위, 자동 지정)',
          prices: { 1.5: 700000, 1.6: 800000, 1.67: 900000, 1.74: 1050000 } },
        { name: '바리락스 피지오 익스텐시 Track', short: '익스텐시 Track', tag: '시습관', inSheet: true,
          measures: ['하방시', '시습관', '독서 거리', '측방시'],
          adds: '근거리 시습관(NVB)을 반영해 근용 시야를 최대 25% 넓힙니다. NVB 측정이 필수입니다.', corridor: 'NVB 값으로 자동 지정',
          prices: { 1.5: 800000, 1.6: 900000, 1.67: 1000000, 1.74: 1150000 } }
      ],
      tech: [
        { n: 'Pupilizer', d: '개인의 동공 움직임을 AI로 시뮬레이션해 수차를 줄이고, 어두운 환경에서도 대비 감도와 선명도를 높입니다.' },
        { n: 'Dual Booster', d: '렌즈 전면과 후면을 정교하게 설계해 도수 변화 없이 근거리 확대 효과를 줍니다. 작은 글씨를 오래 읽는 작업에 유리합니다.' },
        { n: 'Synchroneyes', d: '양안이 함께 보는 영역을 더 넓고 자연스럽게 만들어 줍니다.' },
        { n: '대비감도 수치', d: '어두운 환경을 포함해 피지오 3.0 대비 18%, 유사 사양의 타사 누진렌즈 대비 25% 높은 대비감과 선명도로 표기되어 있습니다.' }
      ],
      customers: ['야간 운전 등 어두운 환경에서 선명한 시야가 필요한 고객', '스마트폰, 태블릿, 노트북을 오래 써서 중·근거리 비중이 높은 고객', '누진 렌즈 착용 시 어지러움이나 울렁임에 민감한 고객'],
      options: [
        { n: '기본 코팅', v: 'SEE+UV (1.74와 수입 주문은 Crizal Rock)', app: 'info' },
        { n: '변색 (Transitions)', price: 200000, v: 'Gen S 선택 (1.74는 그레이/브라운만). XTRACTIVE는 KAN 선택 불가', app: true },
        { n: 'PURE BLUE UV 블루라이트 필터링', price: 50000, v: '1.60 / 1.67만 가능', app: false },
        { n: '착색', price: 30000, v: '1.74 불가', app: false },
        { n: '프리즘', price: 100000, v: '', app: false }
      ],
      idxNote: '1.74는 수입 주문 표기(*)가 붙고 납기는 8~9일로 안내되어 있으며, 기본 코팅이 Crizal Rock으로 바뀝니다.',
      images: [
        { f: 'essilor-30', t: '피지오 익스텐시 소개와 핵심 기술' },
        { f: 'essilor-25', t: '바리락스 개인맞춤 옵션 (Fit, KAN)' },
        { f: 'essilor-22', t: '익스텐시 가격표와 제품 특징' },
        { f: 'essilor-31', t: '익스텐시 사양표 ① (Track, Fit)' },
        { f: 'essilor-32', t: '익스텐시 사양표 ② (KAN, 기본)와 이점' }
      ]
    }
  ],
  coatings: [
    { f: 'essilor-06', t: 'SEE+UV 코팅 (기본 코팅)', d: '렌즈 앞면뿐 아니라 뒷면에서 반사되는 자외선까지 줄이고, 스크래치와 먼지, 지문 얼룩에 강한 코팅입니다.' },
    { f: 'essilor-07', t: 'Crizal Rock (1.74 기본 코팅)', d: '다층 산화물 구조로 스크래치와 얼룩에 강한 에실로의 대표 코팅입니다.' }
  ]
};
self.CATALOG.find = function (sheetName) {
  for (const line of self.CATALOG.lines) {
    const i = line.tiers.findIndex(t => t.name === sheetName);
    if (i >= 0) return { line: line, tierIndex: i };
  }
  return null;
};
