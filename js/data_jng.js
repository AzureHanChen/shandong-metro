'use strict';
// 济宁 · 2000–2040 场景（v2 济兖曲邹大都市圈扩图版：60 km × 50 km）。地理来自 OpenStreetMap（geo_jng.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.jng; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  // 古运河历史风貌核心区（老城保护用）；其余全部严格按真实街道与行政区划界，不画方框、不造虚构走廊
  const canalOld = [llW(35.425, 116.572), llW(35.425, 116.605), llW(35.398, 116.605), llW(35.398, 116.572)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '运河与泗河水系',
        text: '京杭大运河穿城、泗河隔开济宁主城与兖州曲阜，跨河通道把“运河之都”与“东方圣城”连成一片',
        why: '济宁大都市区依托京杭运河与泗河，呈现任城—兖州—曲阜—邹城四城组群格局。' },
      { use: 'conserve', star: true, icon: 'building', label: '运河古城与三孔风貌', level: 'light', regions: ['canal_old', 'qufu_core'],
        text: '太白楼古运河街区与曲阜明故城（三孔）地下文物密集，穿行施工成本更高',
        why: '济宁与曲阜均是国家历史文化名城，地下建设需严格兼顾文物保护。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '任城—兖州—曲阜—邹城大都市圈',
        text: '太白湖新区(2007)、曲阜东京沪高铁(2011)、兖州撤市设区(2013)、济宁北站(2021)与规划济枣高铁(2027)依次推动四城同城化',
        why: '济宁都市区是鲁西南少见的多历史名城联动的组群都市区。' },
      { use: 'foresight', id: 'jng_tbh_fs', label: '提前布局太白湖新区', level: 'mid',
        at: 'jng_tbh', ym: [2014, 6], before: 2013, r: 6, region: 'taibaihu',
        title: '太白湖新区文化中心成型',
        hit: '行政文化中心南迁前地铁已直抵太白湖畔，老城与新区通勤顺畅。',
        miss: '太白湖新区远离老城，缺少轨道交通使市民办事和上学通勤耗时。',
        text: '2013 年前把地铁向南延伸到太白湖新区，可提前吃满新区开发红利',
        why: '太白湖新区聚集了济宁新政务中心、文化中心、体育中心与高校。' },
    ],
    city: '济宁', riverName: '京杭大运河', hsrYear: 2011,
    stages: [[2006, '运河老城时代'], [2013, '京沪高铁与太白湖时代'], [2021, '鲁南高铁同城时代']], stageLast: '济兖曲邹都市圈展望',
    eras: [
      { id: 'jng-e1', from: 2000, name: '运河老城时代', tag: '史实',
        summary: '史实：任城老城、兖州、曲阜、邹城四座古城各自独立，京沪铁路经停兖州与邹城，太白湖一带尚是大片水乡农田。',
        grow: { pop: { canal_old: 0.95, jinyu_n: 1.3, yanzhou_core: 1.1, qufu_core: 1.1, zoucheng_core: 1.1 }, jobs: { canal_old: 1.05, yanzhou_core: 1.15 } },
        demand: { hw: 1, sh: 1 }, corridors: [{ a: 'jinyu_n', b: 'canal_old', f: 1.2 }] },
      { id: 'jng-e2', from: 2007, name: '京沪高铁与太白湖时代', tag: '史实',
        summary: '史实：2008 年太白湖新区启动，高新区加速东拓；2011 年京沪高铁曲阜东站启用，2013 年兖州撤市设区，四城融合加速。',
        grow: { pop: { taibaihu: 1.9, gaoxin: 1.7, qufu_core: 1.4, yanzhou_core: 1.35, canal_old: 0.8 }, jobs: { taibaihu: 2.0, gaoxin: 1.9, qufu_core: 1.4 } },
        demand: { sh: 1.05, lz: 1.1, hub: 1.1 }, corridors: [{ a: 'taibaihu', b: 'canal_old', f: 1.25 }, { a: 'gaoxin', b: 'canal_old', f: 1.25 }],
        goals: [{ id: 'jng-g1', type: 'connect', months: 48, reward: 36000, title: '串联运河老城、太白湖与高新区', desc: '用地铁连通太白楼老城、太白湖新区与济宁高新区。',
          anchors: [anchor('太白楼·老城', 35.412, 116.587, 3.5), anchor('太白湖新区', 35.345, 116.590, 4), anchor('济宁高新区', 35.435, 116.665, 4)] }] },
      { id: 'jng-e3', from: 2019, name: '鲁南高铁与济兖同城时代', tag: '史实',
        summary: '史实：2019–2021 年日兰高铁全线贯通，曲阜东站升级为十字枢纽、济宁北站启用，济宁内环高架成网。',
        grow: { pop: { rencheng_n: 1.7, taibaihu: 1.45, gaoxin: 1.4, yanzhou_core: 1.4, qufu_core: 1.35 }, jobs: { gaoxin: 1.5, taibaihu: 1.5, yanzhou_core: 1.45, qufu_core: 1.4 } },
        demand: { lz: 1.12, decayHW: 1.15, hub: 1.14 },
        corridors: [{ a: 'yanzhou_core', b: 'gaoxin', f: 1.25 }, { a: 'qufu_core', b: 'yanzhou_core', f: 1.2 }],
        goals: [{ id: 'jng-g2', type: 'connect', months: 54, reward: 46000, title: '打通济兖曲高铁文旅走廊', desc: '曲阜东站是鲁西南高铁心脏。用市域快线连接济宁主城、兖州站与曲阜东站。',
          anchors: [anchor('济宁站·任城', 35.393, 116.596, 4), anchor('兖州站', 35.556, 116.836, 4.5), anchor('曲阜东站', 35.557, 117.064, 5)] }] },
      { id: 'jng-e4', from: 2027, name: '济枣高铁与大都市圈展望', tag: '规划',
        summary: '规划展望：2027 年济枣高铁贯通曲阜东与邹城东，任城—太白湖—高新—兖州—曲阜—邹城六大板块全面连成鲁西南都市圈。',
        grow: { pop: { zoucheng_core: 1.5, corridor_mid: 1.7, rencheng_n: 1.4, taibaihu: 1.35 }, jobs: { corridor_mid: 1.7, zoucheng_core: 1.5, gaoxin: 1.4 } },
        demand: { lz: 1.15, decayHW: 1.18, hub: 1.16 },
        corridors: [{ a: 'zoucheng_core', b: 'qufu_core', f: 1.25 }, { a: 'zoucheng_core', b: 'gaoxin', f: 1.2 }],
        goals: [{ id: 'jng-g3', type: 'connect', months: 60, reward: 52000, title: '串联济宁北站与孟子故里邹城', desc: '把轨道网延伸至济宁北站与邹城城区，完成四城轨道闭环。',
          anchors: [anchor('济宁北站', 35.524, 116.608, 4.5), anchor('高新区', 35.435, 116.665, 4), anchor('邹城城区', 35.401, 116.953, 5)] }] },
      { id: 'jng-e5', from: 2036, name: '模拟远景', tag: '模拟',
        summary: '模拟：孔孟之乡与运河之都形成高效互联的轨道大都市圈。',
        grow: { pop: { corridor_mid: 1.4, taibaihu: 1.3, zoucheng_core: 1.3 }, jobs: { gaoxin: 1.35, qufu_core: 1.3 } },
        demand: { lz: 1.15, decayHW: 1.2 }, corridors: [{ a: 'yanzhou_core', b: 'canal_old', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的济宁坐拥任城运河老城、兖州铁路重镇、曲阜圣城与邹城孟子故里四大组团。四十年间，太白湖新区崛起、2011 京沪高铁曲阜东站、2021 日兰高铁济宁北站与 2027 济枣高铁将四城紧紧编织成鲁西南大都市圈。',
      modes: [
        ['metro', '地铁与市域快线', '2000 年尚无地铁。主城地下加密、城际走廊采用高架/地面快线是最佳组合。'],
        ['rail', '高铁演进', '京沪高铁曲阜东站(2011)、日兰高铁(2019/2021)与规划济枣高铁(2027)依次落成。'],
      ],
    },
    airport: null, runways: [],
    regions: [
      // 全部严格按真实街道与行政区划界，零方格、零缝隙
      { id: 'canal_old', name: '运河古城（古槐·阜桥·太白楼）', streets: ['古槐街道', '阜桥街道'], open: 2000, plan: 'oldmix', note: '古运河历史风貌区' },
      { id: 'jinyu_n', name: '任城主城（越河·仙营·观音阁·金城）', streets: ['越河街道', '济阳街道', '仙营街道', '观音阁街道', '金城街道', '南苑街道'], open: 2000, plan: 'mix' },
      { id: 'gaoxin', name: '济宁高新区（洸河·柳行·接庄·王因·黄屯）', district: ['济宁高新技术产业开发区'], streets: ['洸河街道', '柳行街道', '接庄街道', '王因街道', '黄屯街道'], open: 2004, plan: 'ind' },
      { id: 'taibaihu', name: '太白湖新区（许庄·石桥）', streets: ['许庄街道', '石桥镇'], open: 2007, plan: 'cbd', note: '南翼新政务与文化体育中心' },
      { id: 'rencheng_n', name: '任城北·济宁北站（李营·廿里铺·南张）', streets: ['李营街道', '廿里铺街道', '南张街道', '安居街道', '唐口街道', '长沟镇', '喻屯镇'], district: ['任城区'], open: 2010, plan: 'newtown', note: '任城北部与经开区，2021 年济宁北站启用' },
      { id: 'qufu_core', name: '曲阜主城与高铁片区（鲁城·书院·时庄·息陬）', streets: ['鲁城街道', '书院街道', '时庄街道', '小雪街道', '息陬镇', '防山镇'], open: 2011, plan: 'oldmix', note: '2011 年京沪高铁曲阜东站启用' },
      { id: 'yanzhou_core', name: '兖州主城（鼓楼·酒仙桥·龙桥·兴隆庄）', streets: ['鼓楼街道', '酒仙桥街道', '龙桥街道', '兴隆庄街道', '大安镇', '新兖镇'], open: 2012, plan: 'mix', note: '2013 年兖州撤市设区，融入主城' },
      { id: 'zoucheng_core', name: '邹城主城（钢山·千泉·凫山）', streets: ['钢山街道', '千泉街道', '凫山街道', '北宿镇', '太平镇', '中心店街道'], open: 2014, plan: 'resind' },
      { id: 'corridor_mid', name: '兖州其余镇街（颜店·新驿·漕河·小孟）', district: ['兖州区'], open: 2016, plan: 'newtown' },
      { id: 'qufu_outer', name: '曲阜其余镇街（陵城·尼山·姚村）', district: ['曲阜市'], open: 2018, plan: 'res' },
      { id: 'zoucheng_outer', name: '邹城其余镇街（唐村·大束·峄山）', district: ['邹城市'], open: 2020, plan: 'res' },
      { id: 'neighbor_counties', name: '周边县市（嘉祥·微山·汶上·滕州）', district: ['嘉祥县', '微山县', '汶上县', '金乡县', '鱼台县', '泗水县', '滕州市'], open: 2026, plan: 'res' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: CM.PLANS || CM.DATA.plans,
    centers: [
      xy(35.412, 116.587, { pop: 40000, jobs: 50000, r: 2.4 }), // 任城老城
      xy(35.435, 116.590, { pop: 32000, jobs: 28000, r: 2.3 }), // 金宇路
      xy(35.435, 116.665, { pop: 22000, jobs: 34000, r: 2.5 }), // 高新区
      xy(35.345, 116.590, { pop: 20000, jobs: 26000, r: 2.4 }), // 太白湖新区
      xy(35.556, 116.828, { pop: 28000, jobs: 28000, r: 2.5 }), // 兖州城区
      xy(35.595, 116.990, { pop: 26000, jobs: 28000, r: 2.4 }), // 曲阜城区
      xy(35.401, 116.970, { pop: 28000, jobs: 28000, r: 2.5 }), // 邹城城区
    ],
    rural: { pop: 460, jobs: 110 },
    roadYears: { '崇文大道': 2008, '内环高架路': 2020, '日兰高速': 2002 },
    railYears: { '京沪高铁': 2011, '日兰高速线': 2019, '济枣高速线': 2027 },
    bridgeYears: {}, bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [], bgViz: {},
    landmarks: [
      xy(35.405, 116.586, { id: 'jng_taibailou', name: '太白楼', w: 160, d: 120, year: 1391, kind: 'tower', h: 24 }),
      xy(35.393, 116.596, { id: 'jng_station', name: '济宁站', w: 260, d: 140, year: 1912, kind: 'rail', h: 26 }),
      xy(35.524, 116.608, { id: 'jng_north', name: '济宁北站', w: 380, d: 260, year: 2021, kind: 'rail', h: 40 }),
      xy(35.556, 116.836, { id: 'jng_yanzhou', name: '兖州站', w: 300, d: 160, year: 1911, kind: 'rail', h: 28 }),
      xy(35.557, 117.064, { id: 'jng_qufu_e', name: '曲阜东站', w: 420, d: 280, year: 2011, kind: 'rail', h: 44 }),
      xy(35.597, 116.989, { id: 'jng_sankong', name: '曲阜孔庙·孔府', w: 460, d: 360, year: 1000, kind: 'palace', h: 26 }),
      xy(35.398, 116.970, { id: 'jng_mengmiao', name: '邹城孟府孟庙', w: 340, d: 260, year: 1121, kind: 'traditional', h: 20 }),
      xy(35.345, 116.590, { id: 'jng_tbh', name: '太白湖文化中心', w: 360, d: 260, year: 2016, kind: 'palace', h: 32 }),
      xy(35.352, 116.602, { id: 'jng_stadium', name: '济宁体育中心', w: 340, d: 280, year: 2018, kind: 'stadium', h: 45 }),
    ],
    facilities: [
      { id: 'jng_station', n: '济宁站', t: 'rail', lm: 'jng_station', pax: [[2000, 1.8], [2010, 2.4], [2025, 2.2]] },
      { id: 'jng_north', n: '济宁北站', t: 'rail', lm: 'jng_north', y0: [2021, 12], pax: [[2022, 2.5], [2028, 4.8], [2035, 6.0]] },
      { id: 'jng_yanzhou', n: '兖州站', t: 'rail', lm: 'jng_yanzhou', pax: [[2000, 2.0], [2010, 2.6], [2025, 2.6]] },
      { id: 'jng_qufu_e', n: '曲阜东站', t: 'rail', lm: 'jng_qufu_e', y0: [2011, 6], pax: [[2011.5, 2.2], [2019, 5.2], [2028, 7.5], [2035, 9.0]] },
      { id: 'jng_zoucheng_st', n: '邹城站', t: 'rail', at: llW(35.401, 116.953), pax: [[2000, 1.2], [2020, 1.6]] },
      { id: 'jng_qfnu', n: '曲阜师范大学', t: 'uni', at: llW(35.595, 116.968), y0: 2011, w: 0.032 },
      { id: 'jng_jnmu', n: '济宁医学院', t: 'uni', at: llW(35.355, 116.582), y0: 2007, w: 0.028 },
      { id: 'jng_first', n: '济宁市第一人民医院', t: 'hosp', at: llW(35.414, 116.589), w: 0.06 },
      { id: 'jng_jnmch', n: '济医附院', t: 'hosp', at: llW(35.419, 116.583), w: 0.055 },
      { id: 'jng_tbl_sq', n: '太白路·运河城商圈', t: 'shop', at: llW(35.412, 116.588), w: 0.06 },
      { id: 'jng_wanda', n: '太白路万达商圈', t: 'shop', at: llW(35.418, 116.612), y0: 2013, w: 0.04 },
      { id: 'jng_gx_cbd', n: '高新区产业园', t: 'cbd', at: llW(35.435, 116.665), y0: 2004, w: [[2004, 0.01], [2025, 0.03]] },
      { id: 'jng_sankong', n: '曲阜三孔景区', t: 'scenic', lm: 'jng_sankong', w: 0.038 },
      { id: 'jng_mengmiao', n: '孟府孟庙', t: 'scenic', lm: 'jng_mengmiao', w: 0.02 },
      { id: 'jng_tbl_sc', n: '太白楼·古运河', t: 'scenic', lm: 'jng_taibailou', w: 0.025 },
      { id: 'jng_tbh_sc', n: '太白湖景区', t: 'scenic', at: llW(35.325, 116.590), w: 0.028 },
    ],
    districtLabels: [
      ['任城', ...llW(35.420, 116.588)],
      ['高新区', ...llW(35.435, 116.665)],
      ['太白湖', ...llW(35.348, 116.590)],
      ['兖州', ...llW(35.556, 116.828)],
      ['曲阜', ...llW(35.595, 116.990)],
      ['邹城', ...llW(35.401, 116.970)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的济宁', desc: '运河古城任城与兖州、曲阜、邹城遥相呼应，鲁西南都市圈蓄势待发。' },
      { y: 2008, m: 6, tag: '史实', title: '太白湖新区启动开发', desc: '文化中心、体育中心与新政务区相继落户太白湖畔。', fx: { grow: { region: 'taibaihu', pop: 1.7, jobs: 1.8, years: 8 } } },
      { y: 2011, m: 6, tag: '史实', title: '京沪高铁曲阜东站启用', desc: '东方圣城接入国家高铁主干线，文旅与商务客流大增。', fx: { grow: { region: 'qufu_core', pop: 1.4, jobs: 1.5, years: 8 } } },
      { y: 2013, m: 10, tag: '史实', title: '兖州撤市设区', desc: '济宁与兖州进入同城融合新阶段。', fx: { grow: { region: 'yanzhou_core', pop: 1.35, jobs: 1.4, years: 8 } } },
      { y: 2021, m: 12, tag: '史实', title: '日兰高铁与济宁北站通车', desc: '济宁北站启用，曲阜东站升级为十字高铁枢纽。', fx: { grow: { region: 'rencheng_n', pop: 1.6, jobs: 1.6, years: 8 } } },
      { y: 2027, m: 10, tag: '规划', title: '济枣高铁通车 · 济兖曲邹全面融城', desc: '规划展望：济枣高铁串联曲阜东与邹城，四城组群迈向轨道一体化。', fx: { grow: { region: 'corridor_mid', pop: 1.7, jobs: 1.7, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合济宁运河古城、曲阜东站、太白湖与济兖曲邹大都市圈展望设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#0077C8', '#E63946', '#2A9D8F', '#F4A261', '#6A4C93', '#00A8E8'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'jng', name: '济宁', title: '济宁 · 2000', sub: '真实地理 · 60×50 km 济兖曲邹都市圈 · 含未来展望',
    desc: '从 2000 年运河之都与孔孟之乡起步，完整囊括任城、太白湖、兖州、曲阜（曲阜东站）与邹城，体验四城同城化轨道大都市圈。',
    facts: [['范围', '60 km × 50 km'], ['起始', '2000 年'], ['人口', '260 → 475 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'jng-2000',
    region: '鲁南', tagline: '运河古城连三孔，用市域快线织起济兖曲邹都市圈', difficulty: 2, tags: ['无地铁开局', '运河古城', '四城组团', '未来展望'],
    intro: '2000 年的济宁大都市圈由任城运河老城、兖州、曲阜三孔与邹城四大板块构成。京沪高铁曲阜东站(2011)、日兰高铁济宁北站(2021)与规划济枣高铁(2027)将把四座千年古城连为一体。',
    features: [['train', '曲阜东与济宁北双枢纽', '京沪、日兰与规划济枣高铁按年代陆续通车'], ['building', '济兖曲邹四城组团', '任城、兖州、曲阜、邹城完整纳入']],
    highlights: [[2008, '太白湖新区'], [2011, '京沪高铁曲阜东站'], [2013, '兖州撤市设区'], [2021, '济宁北站启用'], [2027, '济枣高铁(规划)']],
    geo: G, data: data,
    econ: { devOffset: -6, money: 1 },
    cfg: {
      W: 240, H: 200, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 2.6e6], [2005, 2.95e6], [2010, 3.35e6], [2015, 3.75e6], [2020, 4.15e6], [2025, 4.4e6], [2035, 4.75e6], [2050, 5.0e6], [2300, 5.15e6]], histEnd: 2025, jobsRatio: [[2000, 0.44], [2010, 0.48], [2020, 0.51], [2035, 0.53]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 27500, surface: 5800, elevated: 10800 },
        riverPerKm: { underground: 37000, surface: 23000, elevated: 23000 },
        hillPerKm: 9500, protectedPerKm: 6500,
        station: { underground: { S: 13800, M: 22000, L: 33500 }, elevated: { S: 6500, M: 9800, L: 15000 }, surface: { S: 4000, M: 6500, L: 9800 } },
        demolishPerCell: 29000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.7, M: 2.8, L: 4.8 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 340000, grantBase: [[2000, 15000], [2005, 27000], [2010, 52000], [2015, 76000], [2020, 96000], [2030, 122000], [2050, 145000]], debtLimit: -220000, rewardScale: 1.2 }),
      macro: {
        area: '济宁大都市圈（任城、太白湖、高新、兖州、曲阜与邹城）', region: '中国内地',
        gdp0: 4800000, revRatio: [[2000, 0.11], [2010, 0.14], [2020, 0.15], [2040, 0.15]], revElastic: 1.4,
        prod: [[2000, 0.095], [2005, 0.105], [2010, 0.09], [2014, 0.07], [2018, 0.058], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.35, fin: 0.28, ind: 0.65, tour: 0.55, prop: 0.45 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.65 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.55 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.05, desc: '基建投资带动太白湖新区与济兖曲快速通道建设。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(35.412, 116.587)[0], cy: llW(35.412, 116.587)[1], zoom: 14 },
  });
})(window.CM);
