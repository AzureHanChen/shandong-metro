'use strict';
// 淄博 · 2000–2040 场景（v2 五区一县完整组群版：58 km × 54 km）。地理来自 OpenStreetMap（geo_zb.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.zb; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  // 仅保留齐盛湖新区与高新区两处核心功能区，其余全部严格按真实区县行政区划界，零缝隙、无虚构走廊
  const qisheng = [llW(36.845, 117.955), llW(36.845, 118.020), llW(36.790, 118.020), llW(36.790, 117.955)];
  const zdHighTech = [llW(36.915, 118.005), llW(36.915, 118.120), llW(36.845, 118.120), llW(36.845, 118.005)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '五区一县组群城市',
        text: '张店居中，周村、桓台、临淄、淄川与博山星罗棋布，间距 15–30 公里，天然适合市域快线',
        why: '淄博是全国最典型的组群式大城市，各区先独立建成，再沿走廊逐步缝合。' },
      { use: 'transition', star: true, icon: 'factory', label: '老工业基地转型', level: 'mid',
        regions: ['linzi_core', 'zichuan_core'],
        close: { y: 2012, m: 6, title: '传统重化工与建陶产能压减', desc: '临淄化工与淄川建陶启动绿色转型，传统工业岗位收缩。' },
        renew: { y: 2018, m: 6, title: '新材料与文旅消费兴起', desc: '张店新区、海岱楼与琉璃陶瓷文旅带动城市焕新。' },
        text: '2012 年起传统石化、建陶压减产能，随后向新材料、科学城与文旅服务业转型',
        why: '淄博经历绿色低碳转型并因特色文旅出圈。' },
      { use: 'foresight', star: true, id: 'zb_new_fs', label: '抢先布局齐盛湖新区', level: 'mid',
        at: 'zb_qisheng', ym: [2012, 6], before: 2011, r: 6, region: 'zhangdian_w',
        title: '淄博新区全面成型',
        hit: '淄博新区开发加速前地铁已直抵齐盛湖与市体育中心，西拓势头强劲。',
        miss: '新区建成后与张店老城之间公交拥堵，通勤时间拉长。',
        text: '2011 年前把地铁修到张店西侧的齐盛湖新区，可提前锁定城市西进红利',
        why: '淄博新区（齐盛湖、文化中心、体育中心）是张店西拓的核心承载区。' },
    ],
    city: '淄博', riverName: '孝妇河', hsrYear: 2018,
    stages: [[2006, '组群独立时代'], [2013, '张店西拓时代'], [2019, '高铁与文旅转型时代']], stageLast: '张周同城与市域快线展望',
    eras: [
      { id: 'zb-e1', from: 2000, name: '组群独立时代', tag: '史实',
        summary: '史实：张店、周村、桓台、临淄、淄川、博山六个建成区各自独立，中间隔着大片农田，区县往来全靠城际公交与老张博铁路。',
        grow: { pop: { zhangdian_core: 1.15, zhoucun_core: 1.1, linzi_core: 1.1, zichuan_core: 1.1, boshan_core: 1.0 }, jobs: { zhangdian_core: 1.25, linzi_core: 1.2 } },
        demand: { hw: 1, sh: 1 }, corridors: [{ a: 'zhoucun_core', b: 'zhangdian_core', f: 1.2 }, { a: 'linzi_core', b: 'zhangdian_core', f: 1.15 }] },
      { id: 'zb-e2', from: 2006, name: '张店西拓与高新扩张时代', tag: '史实',
        summary: '史实：齐盛湖新区与高新区向西向北迅速铺开，山东理工大学新校区周边形成科教片区，张店与周村开始相向而行。',
        grow: { pop: { zhangdian_w: 1.8, zhangdian_n: 1.6, zhoucun_core: 1.25, huantai_core: 1.3 }, jobs: { zhangdian_w: 1.9, zhangdian_n: 1.8, zhangdian_core: 1.2 } },
        demand: { sh: 1.05, lz: 1.06 }, corridors: [{ a: 'zhangdian_w', b: 'zhangdian_core', f: 1.25 }, { a: 'zhangdian_n', b: 'zhangdian_core', f: 1.2 }],
        goals: [{ id: 'zb-g1', type: 'connect', months: 48, reward: 36000, title: '张店—周村同城干线', desc: '张店老城、齐盛湖新区与周村城区连成东西主轴。用地铁串联淄博站、齐盛湖与周村古城。',
          anchors: [anchor('淄博站', 36.798, 118.046, 3.5), anchor('齐盛湖新区', 36.813, 118.005, 4), anchor('周村城区', 36.803, 117.850, 4.5)] }] },
      { id: 'zb-e3', from: 2018, name: '高铁与文旅转型时代', tag: '史实',
        summary: '史实：2018 年底济青高铁通车，淄博北站与临淄北站启用；张博铁路启动电气化改造，随后海岱楼与八大局文旅出圈带动全城服务业升级。',
        grow: { pop: { zhangzhou_link: 1.8, zhangdian_n: 1.5, zhangdian_w: 1.4, huantai_core: 1.3 }, jobs: { zhangdian_w: 1.5, zhangdian_n: 1.6, zhangzhou_link: 1.7 } },
        demand: { lz: 1.2, decayHW: 1.12, hub: 1.14 },
        corridors: [{ a: 'huantai_core', b: 'zhangdian_n', f: 1.2 }, { a: 'zichuan_core', b: 'zhangdian_core', f: 1.2 }],
        goals: [{ id: 'zb-g2', type: 'connect', months: 48, reward: 44000, title: '南北快线贯通高铁与淄川', desc: '用轨道快线连接淄博北站、淄博站与淄川城区。',
          anchors: [anchor('淄博北站', 36.895, 118.020, 4), anchor('淄博站', 36.798, 118.046, 3.5), anchor('淄川城区', 36.659, 117.969, 4.5)] }] },
      { id: 'zb-e4', from: 2026, name: '科学城与市域快线展望', tag: '规划',
        summary: '规划展望：2026–2035 年淄博科学城、经开区南拓与张博市域铁路改造建成，张店—周村—桓台—淄川—博山—临淄全组团进入半小时轨道圈。',
        grow: { pop: { zhangzhou_link: 1.6, zhangdian_n: 1.4, boshan_core: 1.35, linzi_core: 1.3 }, jobs: { zhangzhou_link: 1.7, zhangdian_n: 1.5, zhangdian_w: 1.4 } },
        demand: { lz: 1.18, decayHW: 1.18 },
        corridors: [{ a: 'boshan_core', b: 'zichuan_core', f: 1.25 }, { a: 'linzi_core', b: 'zhangdian_n', f: 1.2 }],
        goals: [{ id: 'zb-g3', type: 'connect', months: 60, reward: 52000, title: '纵贯张博与东连临淄', desc: '把南北市域快线从淄川继续南延至博山，并向东打通临淄故都。',
          anchors: [anchor('博山城区', 36.545, 117.865, 5), anchor('淄博站', 36.798, 118.046, 4), anchor('临淄城区', 36.825, 118.306, 5)] }] },
      { id: 'zb-e5', from: 2036, name: '模拟远景', tag: '模拟',
        summary: '模拟：齐鲁中部组群都市圈高度融合，绿带与轨道交织。',
        grow: { pop: { zhangzhou_link: 1.3, zhangdian_n: 1.3, linzi_core: 1.25 }, jobs: { zhangdian_w: 1.3, zhangdian_n: 1.3 } },
        demand: { lz: 1.15, decayHW: 1.2 }, corridors: [{ a: 'linzi_core', b: 'zhangdian_core', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的淄博是全国最独特的六组团城市：张店居中，周村、桓台、临淄、淄川、博山各自成城。随着齐盛湖新区、科学城、济青高铁与张博改造依次登场，用高架/地面市域快线缝合六大组团将乐趣无穷。',
      modes: [
        ['metro', '市域轨道', '2000 年尚无地铁。组团间绿带宽阔，地面/高架快线性价比极高。'],
        ['rail', '铁路演进', '胶济客专(2008)、济青高铁(2018)与规划张博市域铁路改造(2026)依次落地。'],
      ],
    },
    airport: null, runways: [],
    regions: [
      // 严格按真实行政区与自然分片划界，零方格、零缝隙
      { id: 'zhangdian_core', name: '张店中心城区', seed: llW(36.812, 118.060), seedW: 1.0, seedIn: ['张店区'], open: 2000, plan: 'mix' },
      { id: 'zhangdian_w', name: '淄博新区（齐盛湖·山理工）', seed: llW(36.813, 117.990), seedW: 0.9, seedIn: ['张店区'], open: 2003, plan: 'newtown', note: '张店西拓的行政文化与高校片区' },
      { id: 'zhangdian_n', name: '淄博高新区（含淄博北站）', seed: llW(36.868, 118.070), seedW: 0.95, seedIn: ['张店区'], open: 2005, plan: 'cbd', note: '2018 年济青高铁淄博北站落地' },
      { id: 'zhoucun_core', name: '周村区', district: ['周村区'], open: 2000, plan: 'mix' },
      { id: 'linzi_core', name: '临淄区', district: ['临淄区'], open: 2000, plan: 'ind' },
      { id: 'zichuan_core', name: '淄川区', district: ['淄川区'], open: 2000, plan: 'resind' },
      { id: 'huantai_core', name: '桓台县', district: ['桓台县'], open: 2004, plan: 'resind' },
      { id: 'boshan_core', name: '博山区', district: ['博山区'], open: 2006, plan: 'resind' },
      { id: 'zhangzhou_link', name: '周边县市（邹平·青州·博兴·广饶）', district: ['邹平市', '青州市', '博兴县', '广饶县', '临朐县', '莱芜区'], open: 2024, plan: 'res' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: CM.PLANS || CM.DATA.plans,
    centers: [
      xy(36.812, 118.055, { pop: 38000, jobs: 48000, r: 2.5 }), // 张店中心
      xy(36.813, 118.005, { pop: 22000, jobs: 26000, r: 2.3 }), // 齐盛湖新区
      xy(36.855, 118.065, { pop: 22000, jobs: 28000, r: 2.4 }), // 高新区
      xy(36.803, 117.850, { pop: 26000, jobs: 24000, r: 2.4 }), // 周村
      xy(36.960, 118.095, { pop: 20000, jobs: 18000, r: 2.2 }), // 桓台
      xy(36.825, 118.306, { pop: 26000, jobs: 32000, r: 2.5 }), // 临淄
      xy(36.659, 117.969, { pop: 26000, jobs: 24000, r: 2.4 }), // 淄川
      xy(36.545, 117.865, { pop: 22000, jobs: 20000, r: 2.3 }), // 博山
    ],
    rural: { pop: 450, jobs: 110 },
    roadYears: { '青银高速': 2000, '滨莱高速': 2006, '鲁泰大道': 2004, '北京路': 2008, '原山大道快速路': 2023, '昌国路快速路': 2023 },
    railYears: { '胶济客专线': 2008, '济青高速线': 2018 },
    bridgeYears: {}, bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [], bgViz: {},
    landmarks: [
      xy(36.798, 118.046, { id: 'zb_station', name: '淄博站', w: 280, d: 150, year: 1903, kind: 'rail', h: 28 }),
      xy(36.895, 118.020, { id: 'zb_north', name: '淄博北站', w: 380, d: 260, year: 2018, kind: 'rail', h: 42 }),
      xy(36.813, 118.005, { id: 'zb_qisheng', name: '齐盛湖·海岱楼', w: 200, d: 180, year: 2012, kind: 'tower', h: 67 }),
      xy(36.808, 117.997, { id: 'zb_sdut', name: '山东理工大学', w: 800, d: 650, year: 1956, kind: 'campus' }),
      xy(36.804, 117.848, { id: 'zb_zhoucun', name: '周村古商城', w: 320, d: 240, year: 1600, kind: 'traditional', h: 16 }),
      xy(36.826, 118.306, { id: 'zb_linzi', name: '齐文化博物院', w: 300, d: 220, year: 2016, kind: 'palace', h: 26 }),
      xy(36.548, 117.868, { id: 'zb_yanshen', name: '博山颜神古镇', w: 300, d: 220, year: 2021, kind: 'traditional', h: 18 }),
    ],
    facilities: [
      { id: 'zb_station', n: '淄博站', t: 'rail', lm: 'zb_station', pax: [[2000, 2.4], [2010, 3.2], [2025, 3.8]] },
      { id: 'zb_north', n: '淄博北站', t: 'rail', lm: 'zb_north', y0: [2018, 12], pax: [[2019, 2.0], [2025, 4.5], [2035, 6.0]] },
      { id: 'zb_linzi_st', n: '临淄站', t: 'rail', at: llW(36.805, 118.303), pax: [[2000, 0.8], [2020, 1.0]] },
      { id: 'zb_linzi_n', n: '临淄北站', t: 'rail', at: llW(36.905, 118.335), y0: [2018, 12], pax: [[2019, 0.7], [2030, 1.5]] },
      { id: 'zb_sdut', n: '山东理工大学', t: 'uni', lm: 'zb_sdut', y0: 2003, w: 0.04 },
      { id: 'zb_zxh', n: '淄博市中心医院', t: 'hosp', at: llW(36.807, 118.048), w: 0.06 },
      { id: 'zb_wd', n: '张店万象汇·中心商圈', t: 'shop', at: llW(36.812, 118.055), w: 0.065 },
      { id: 'zb_bada', n: '八大局便民市场', t: 'shop', at: llW(36.814, 118.060), y0: 2005, w: [[2005, 0.015], [2023, 0.055]] },
      { id: 'zb_qsh_fac', n: '齐盛湖·海岱楼', t: 'scenic', lm: 'zb_qisheng', y0: 2012, w: 0.028 },
      { id: 'zb_zc_fac', n: '周村古商城', t: 'scenic', lm: 'zb_zhoucun', w: 0.025 },
      { id: 'zb_lz_fac', n: '齐文化博物院', t: 'scenic', lm: 'zb_linzi', y0: 2016, w: 0.02 },
      { id: 'zb_ys_fac', n: '博山颜神古镇', t: 'scenic', lm: 'zb_yanshen', y0: 2021, w: 0.02 },
    ],
    districtLabels: [
      ['张店', ...llW(36.812, 118.055)],
      ['高新区', ...llW(36.858, 118.065)],
      ['周村', ...llW(36.803, 117.850)],
      ['桓台', ...llW(36.960, 118.095)],
      ['临淄', ...llW(36.825, 118.306)],
      ['淄川', ...llW(36.659, 117.969)],
      ['博山', ...llW(36.545, 117.865)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的淄博', desc: '张店、周村、桓台、临淄、淄川、博山六大组团各自成城，工业基础雄厚。' },
      { y: 2005, m: 6, tag: '史实', title: '淄博新区启动西拓', desc: '齐盛湖与市文化体育中心动工，张店重心西移并向周村靠拢。', fx: { grow: { region: 'zhangdian_w', pop: 1.6, jobs: 1.7, years: 8 } } },
      { y: 2018, m: 12, tag: '史实', title: '济青高铁与淄博北站通车', desc: '淄博北站与临淄北站启用，融入济青一小时都市圈。' },
      { y: 2023, m: 4, tag: '史实', title: '淄博文旅出圈', desc: '八大局、海岱楼、周村古商城与博山陶瓷琉璃吸引全国游客涌入。', fx: { demand: { lz: 1.25, months: 6 } } },
      { y: 2026, m: 6, tag: '规划', title: '张博市域铁路改造与科学城提速', desc: '规划展望：张店至淄川、博山南北走廊全面提速，张周同城化成型。', fx: { grow: { region: 'zhangzhou_link', pop: 1.6, jobs: 1.7, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合淄博六组团格局、工业转型与张博市域快线展望设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#D62828', '#0077B6', '#2A9D8F', '#F77F00', '#6A4C93', '#1982C4'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'zb', name: '淄博', title: '淄博 · 2000', sub: '真实地理 · 58×54 km 六组团 · 含博山与展望',
    desc: '从 2000 年六大独立组团出发，囊括张店、周村、桓台、临淄、淄川与博山，亲历工业转型、文旅出圈与科学城市域快线展望。',
    facts: [['范围', '58 km × 54 km'], ['起始', '2000 年'], ['人口', '280 → 395 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'zb-2000',
    region: '鲁中', tagline: '张店居中、五翼环绕，用市域快线缝合六大组团', difficulty: 3, tags: ['无地铁开局', '多组团', '产业转型', '未来展望'],
    intro: '2000 年的淄博是全国最经典的组群城市：张店、周村、桓台、临淄、淄川、博山之间隔着开阔绿带。如何用高架与地面市域快线串联六城、迎接 2023 文旅爆发与 2026 科学城展望，全看你的规划。',
    features: [['building', '六大组团完整版', '完整囊括张店、周村、桓台、临淄、淄川与博山'], ['factory', '工业转型与文旅焕新', '经历重化工压减后向科学城与文旅消费升级']],
    highlights: [[2005, '齐盛湖新区西拓'], [2012, '重化工绿色转型'], [2018, '济青高铁淄博北站'], [2023, '文旅人气爆发'], [2026, '张博快线与科学城(规划)']],
    geo: G, data: data,
    econ: { devOffset: -5, money: 1 },
    cfg: {
      W: 232, H: 216, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 2.8e6], [2005, 3.05e6], [2010, 3.3e6], [2015, 3.45e6], [2020, 3.6e6], [2025, 3.72e6], [2035, 3.9e6], [2050, 4.0e6], [2300, 4.05e6]], histEnd: 2025, jobsRatio: [[2000, 0.45], [2010, 0.49], [2020, 0.52], [2035, 0.53]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 29000, surface: 6000, elevated: 11500 },
        riverPerKm: { underground: 38000, surface: 24000, elevated: 24000 },
        hillPerKm: 10000, protectedPerKm: 6500,
        station: { underground: { S: 14500, M: 23000, L: 35000 }, elevated: { S: 7000, M: 10500, L: 16000 }, surface: { S: 4200, M: 7000, L: 10500 } },
        demolishPerCell: 32000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.8, M: 3.0, L: 5.2 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 350000, grantBase: [[2000, 15000], [2005, 28000], [2010, 52000], [2015, 74000], [2020, 90000], [2030, 112000], [2050, 128000]], debtLimit: -220000, rewardScale: 1.2 }),
      macro: {
        area: '淄博六大组团（张店、周村、桓台、临淄、淄川、博山）', region: '中国内地',
        gdp0: 5200000, revRatio: [[2000, 0.12], [2010, 0.15], [2020, 0.15], [2040, 0.15]], revElastic: 1.4,
        prod: [[2000, 0.09], [2005, 0.1], [2010, 0.085], [2014, 0.065], [2018, 0.055], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.35, fin: 0.3, ind: 0.75, tour: 0.45, prop: 0.45 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.7 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.65 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.05, desc: '基建投资支持张店新区与组团快速通道建设。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(36.81, 118.04)[0], cy: llW(36.81, 118.04)[1], zoom: 13 },
  });
})(window.CM);
