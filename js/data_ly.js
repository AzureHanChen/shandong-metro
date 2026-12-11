'use strict';
// 临沂 · 2000–2040 场景（v2 两河三岸都市圈扩图版：50 km × 50 km）。地理来自 OpenStreetMap（geo_ly.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.ly; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  const qiyang = [llW(35.062, 118.398), llW(35.062, 118.428), llW(35.030, 118.428), llW(35.030, 118.398)];
  const luozhuangCore = [llW(35.025, 118.245), llW(35.025, 118.330), llW(34.960, 118.330), llW(34.960, 118.245)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '水韵琅琊·两河三岸',
        text: '宽阔的沂河与祊河在城中交汇，把兰山老城、北城新区与河东/沂河新区隔成三岸，跨河桥隧造价高',
        why: '沂河与祊河穿城形成北方少见的广阔水面，跨河通勤是全城骨架。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '跨祊河建北城·跨沂河兴东岸',
        text: '2000 年仅兰山老城成片，随后北城一期(2004)、临沂商城(2006)、北城二期高铁片区(2014)与沂河新区(2020)逐轮开放',
        why: '临沂过去二十余年经历了跨越式的两河两岸空间大扩张。' },
      { use: 'foresight', star: true, id: 'ly_north_fs', label: '提前布局临沂北站', level: 'mid',
        at: 'ly_north', ym: [2019, 11], before: 2018, r: 6, region: 'beicheng_n',
        title: '日兰高铁临沂北站启用',
        hit: '高铁开通前轨道交通已延伸至北城二期，商贸物流客流无缝换乘。',
        miss: '临沂北站启用时距主城十余公里，缺少快速轨道接驳。',
        text: '2018 年前把地铁修到北城北部，可提前迎接日兰高铁枢纽客流',
        why: '2019 年 11 月日兰高铁通车，临沂迈入高铁时代。' },
    ],
    city: '临沂', riverName: '沂河', hsrYear: 2019,
    stages: [[2005, '兰山商城时代'], [2012, '北城跨河时代'], [2019, '高铁与沂河新区时代']], stageLast: '鲁南枢纽未来展望',
    eras: [
      { id: 'ly-e1', from: 2000, name: '兰山商城时代', tag: '史实',
        summary: '史实：兰山老城与批发市场人流如织，罗庄老工业区位于南翼；祊河以北尚是大片农田，河东刚刚起步。',
        grow: { pop: { lanshan_core: 1.15, luozhuang_core: 1.15, hedong_core: 1.2 }, jobs: { lanshan_core: 1.3, luozhuang_core: 1.2 } },
        demand: { hw: 1, sh: 1.08 }, corridors: [{ a: 'luozhuang_core', b: 'lanshan_core', f: 1.2 }, { a: 'hedong_core', b: 'lanshan_core', f: 1.15 }] },
      { id: 'ly-e2', from: 2005, name: '北城跨河与商城西拓时代', tag: '史实',
        summary: '史实：跨过祊河的北城新区一期迅速崛起，市政府、大剧院与五洲湖落成；临沂国际商贸城与临沂大学城西拓成形。',
        grow: { pop: { beicheng_core: 1.9, shangcheng: 1.6, hedong_core: 1.4, jingkai: 1.5, lanshan_core: 0.85 }, jobs: { beicheng_core: 2.0, shangcheng: 1.7, jingkai: 1.6 } },
        demand: { sh: 1.08, lz: 1.06 }, corridors: [{ a: 'beicheng_core', b: 'lanshan_core', f: 1.3 }, { a: 'shangcheng', b: 'lanshan_core', f: 1.25 }],
        goals: [{ id: 'ly-g1', type: 'connect', months: 48, reward: 36000, title: '跨祊河南北主轴', desc: '北城新区与兰山老城跨河通勤猛增。用地铁串联临沂站、人民广场与北城五洲湖。',
          anchors: [anchor('临沂站', 35.037, 118.337, 3.5), anchor('人民广场', 35.060, 118.348, 3.5), anchor('北城新区·五洲湖', 35.105, 118.356, 4)] }] },
      { id: 'ly-e3', from: 2016, name: '高铁与沂河新区时代', tag: '史实',
        summary: '史实：2019 年日兰高铁通车、临沂北站启用，蒙山高架与双岭高架成网；2022 年省级沂河新区挂牌，东岸产城融合加速。',
        grow: { pop: { beicheng_n: 1.8, beicheng_core: 1.4, jingkai: 1.6, hedong_core: 1.4, lanshan_core: 0.8 }, jobs: { beicheng_n: 1.8, jingkai: 1.7, beicheng_core: 1.5, shangcheng: 1.4 } },
        demand: { lz: 1.1, decayHW: 1.15, hub: 1.14 },
        corridors: [{ a: 'beicheng_n', b: 'beicheng_core', f: 1.25 }, { a: 'jingkai', b: 'lanshan_core', f: 1.2 }],
        goals: [{ id: 'ly-g2', type: 'connect', months: 48, reward: 44000, title: '空铁双枢纽连通', desc: '高铁北站与河东启阳国际机场成为对外门户。用地铁连接临沂北站、北城新区与启阳机场。',
          anchors: [anchor('临沂北站', 35.197, 118.375, 4), anchor('北城新区', 35.105, 118.356, 4), anchor('启阳国际机场', 35.046, 118.412, 4.5)] }] },
      { id: 'ly-e4', from: 2026, name: '潍宿高铁与商贸之都展望', tag: '规划',
        summary: '规划展望：2028 年京沪高铁辅助通道（潍宿高铁）引入临沂北站，临沂国际陆港与河东温泉康养片区崛起，鲁南千万人口中心城市迈向轨道时代。',
        grow: { pop: { lugang_w: 1.8, beicheng_n: 1.6, tangtou_e: 1.6, jingkai: 1.5 }, jobs: { lugang_w: 1.9, beicheng_n: 1.7, jingkai: 1.6 } },
        demand: { lz: 1.14, decayHW: 1.18, hub: 1.18 },
        corridors: [{ a: 'lugang_w', b: 'shangcheng', f: 1.25 }, { a: 'tangtou_e', b: 'beicheng_n', f: 1.2 }],
        goals: [{ id: 'ly-g3', type: 'connect', months: 60, reward: 52000, title: '贯通商贸陆港与沂河新区', desc: '构建东西跨河大动脉，串联国际陆港/商城、人民广场与沂河新区。',
          anchors: [anchor('临沂国际商贸城', 35.075, 118.295, 4), anchor('人民广场', 35.060, 118.348, 3.5), anchor('沂河新区中心', 35.035, 118.445, 4.5)] }] },
      { id: 'ly-e5', from: 2036, name: '模拟远景', tag: '模拟',
        summary: '模拟：两河三岸与南北高铁枢纽全面成网，形成鲁南商贸物流大都市圈。',
        grow: { pop: { lugang_w: 1.35, beicheng_n: 1.35, jingkai: 1.3 }, jobs: { jingkai: 1.35, beicheng_core: 1.3 } },
        demand: { lz: 1.15, decayHW: 1.2 }, corridors: [{ a: 'jingkai', b: 'beicheng_core', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的临沂建成区还集中在兰山老城与罗庄。未来四十年，城市将跨祊河建北城新区、西拓国际商贸城与陆港、跨沂河建沂河新区，并迎来日兰高铁与京沪二线（潍宿高铁）交汇。',
      modes: [
        ['metro', '地铁', '2000 年尚无地铁。跨沂河与祊河通道是拉开城市骨架的关键。'],
        ['rail', '高铁演进', '2019 年日兰高铁临沂北站启用，2028 年规划接入京沪辅助通道。'],
        ['plane', '启阳国际机场', '位于河东区，持续扩容并规划与主城轨道直连。'],
      ],
    },
    airport: null,
    runways: [{ a: llW(35.034, 118.410), b: llW(35.058, 118.414), from: 1998 }],
    regions: [
      { id: 'airport', name: '启阳国际机场', poly: qiyang, open: null, hub: true, lockNote: '民用机场用地不开发', note: '河东航空枢纽，可地下设站' },
      // 第一圈层（2000 建成区）
      { id: 'lanshan_core', name: '兰山老城（人民广场·金雀山）', streets: ['金雀山街道', '银雀山街道', '兰山街道'], open: 2000, plan: 'oldmix' },
      { id: 'luozhuang_core', name: '罗庄老城（罗庄·盛庄）', streets: ['罗庄街道', '盛庄街道'], open: 2000, plan: 'resind' },
      { id: 'hedong_core', name: '河东老城（九曲）', streets: ['九曲街道'], open: 2000, plan: 'mix' },
      // 第二圈层（2004–2010：北城一期、商城与经开区）
      { id: 'beicheng_core', name: '北城新区一期（五洲湖·柳青）', streets: ['柳青街道'], open: 2004, plan: 'cbd', note: '跨祊河建设的新行政文化中心' },
      { id: 'shangcheng', name: '临沂商城·西部新城（枣园·义堂）', streets: ['枣园镇', '义堂镇', '马场湖镇'], open: 2005, plan: 'mix', note: '全国著名商贸物流中心与临沂大学城' },
      { id: 'jingkai', name: '沂河新区（芝麻墩·朝阳·梅家埠）', streets: ['芝麻墩街道', '朝阳街道', '梅家埠街道'], district: ['临沂经济技术开发区', '沂河新区'], open: 2008, plan: 'ind' },
      { id: 'luozhuang_s', name: '罗庄高新与南翼（高都·傅庄·罗西）', streets: ['高都街道', '傅庄街道', '罗西街道'], district: ['临沂高新技术产业开发区'], open: 2010, plan: 'resind' },
      // 第三圈层（2014–2022：北城二期高铁新城与河东拓展）
      { id: 'beicheng_n', name: '北城二期·临沂北站片区', streets: ['白沙埠镇', '半程镇', '李官镇'], open: 2014, plan: 'newtown', note: '2019 年日兰高铁临沂北站启用' },
      { id: 'hedong_e', name: '河东新区（相公·凤凰岭·太平）', streets: ['相公街道', '凤凰岭街道', '太平街道', '汤河镇'], open: 2016, plan: 'mix' },
      // 第四圈层（2026–2032 未来展望：国际陆港与汤头康养城）
      { id: 'lugang_w', name: '兰山西部·国际陆港（汪沟·方城）', streets: ['汪沟镇', '方城镇'], district: ['兰山区'], open: 2022, plan: 'newtown', note: '国际物流陆港与产业新城' },
      { id: 'tangtou_e', name: '河东北部·汤头片区（汤头·郑旺·八湖）', streets: ['汤头街道', '郑旺镇', '八湖镇'], district: ['河东区'], open: 2024, plan: 'res', note: '高铁东翼康养文旅片区' },
      { id: 'luozhuang_outer', name: '罗庄区南部（册山·黄山·沂堂）', district: ['罗庄区'], open: 2024, plan: 'res' },
      { id: 'neighbor_counties', name: '周边县域（费县·郯城·临沭·兰陵·莒南）', district: ['费县', '郯城县', '临沭县', '兰陵县', '莒南县'], open: 2026, plan: 'res' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: CM.PLANS || CM.DATA.plans,
    centers: [
      xy(35.060, 118.348, { pop: 42000, jobs: 54000, r: 2.5 }), // 人民广场
      xy(35.075, 118.300, { pop: 32000, jobs: 48000, r: 2.6 }), // 临沂商城
      xy(35.105, 118.356, { pop: 24000, jobs: 34000, r: 2.5 }), // 北城新区
      xy(35.085, 118.405, { pop: 24000, jobs: 22000, r: 2.4 }), // 河东九曲
      xy(34.996, 118.285, { pop: 28000, jobs: 26000, r: 2.5 }), // 罗庄
      xy(35.035, 118.445, { pop: 18000, jobs: 24000, r: 2.4 }), // 沂河新区
      xy(35.118, 118.288, { pop: 18000, jobs: 16000, r: 2.3 }), // 临沂大学城
      xy(35.197, 118.375, { pop: 10000, jobs: 12000, r: 2.2 }), // 临沂北站
    ],
    rural: { pop: 500, jobs: 120 },
    roadYears: { '北京路沂河桥': 2006, '祊河桥': 2000, '蒙山高架路': 2017, '双岭高架路': 2019, '沂河路高架': 2022, '陶然路高架': 2024 },
    railYears: { '日兰高速线': 2019 },
    bridgeYears: { '北京路沂河桥': 2006 }, bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [], bgViz: {},
    landmarks: [
      xy(35.060, 118.348, { id: 'ly_square', name: '人民广场', w: 260, d: 200, year: 1998, kind: 'memorial', h: 25 }),
      xy(35.037, 118.337, { id: 'ly_station', name: '临沂站', w: 260, d: 140, year: 1985, kind: 'rail', h: 26 }),
      xy(35.197, 118.375, { id: 'ly_north', name: '临沂北站', w: 420, d: 280, year: 2019, kind: 'rail', h: 44 }),
      xy(35.098, 118.366, { id: 'ly_tower', name: '临沂广播电视塔', w: 100, d: 100, year: 2010, kind: 'tower', h: 326 }),
      xy(35.118, 118.288, { id: 'ly_lyu', name: '临沂大学', w: 900, d: 700, year: 2005, kind: 'campus' }),
      xy(35.067, 118.344, { id: 'ly_wangxizhi', name: '王羲之故居', w: 260, d: 200, year: 1990, kind: 'traditional', h: 16 }),
      xy(35.140, 118.352, { id: 'ly_olympic', name: '临沂奥体公园', w: 380, d: 300, year: 2023, kind: 'stadium', h: 48 }),
    ],
    facilities: [
      { id: 'ly_airport', n: '临沂启阳国际机场', t: 'air', at: llW(35.046, 118.412), rw: [llW(35.034, 118.410), llW(35.058, 118.414)], pax: [[2000, 0.15], [2010, 0.5], [2020, 1.4], [2035, 2.8]] },
      { id: 'ly_station', n: '临沂站', t: 'rail', lm: 'ly_station', pax: [[2000, 2.0], [2010, 2.8], [2025, 2.6]] },
      { id: 'ly_north', n: '临沂北站', t: 'rail', lm: 'ly_north', y0: [2019, 11], pax: [[2020, 2.8], [2028, 6.5], [2035, 8.2]] },
      { id: 'ly_lyu', n: '临沂大学', t: 'uni', lm: 'ly_lyu', y0: 2005, w: 0.04 },
      { id: 'ly_rmyy', n: '临沂市人民医院', t: 'hosp', at: llW(35.056, 118.352), w: 0.065 },
      { id: 'ly_rmgc_sq', n: '人民广场·泰盛商圈', t: 'shop', at: llW(35.060, 118.348), w: 0.06 },
      { id: 'ly_mall', n: '临沂国际商贸城', t: 'shop', at: llW(35.075, 118.295), w: 0.065 },
      { id: 'ly_bc_cbd', n: '北城新区商务区', t: 'cbd', at: llW(35.105, 118.356), y0: 2006, w: [[2006, 0.008], [2025, 0.03]] },
      { id: 'ly_olympic', n: '临沂奥体公园', t: 'stadium', lm: 'ly_olympic', y0: 2023, w: 0.016 },
      { id: 'ly_wxz', n: '王羲之故居', t: 'scenic', lm: 'ly_wangxizhi', w: 0.025 },
      { id: 'ly_wzh', n: '五洲湖·大剧院', t: 'scenic', at: llW(35.103, 118.358), y0: 2008, w: 0.025 },
    ],
    districtLabels: [
      ['兰山', ...llW(35.060, 118.348)],
      ['北城新区', ...llW(35.108, 118.356)],
      ['河东', ...llW(35.085, 118.405)],
      ['罗庄', ...llW(34.996, 118.285)],
      ['沂河新区', ...llW(35.035, 118.445)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的临沂', desc: '沂河与祊河在兰山脚下汇流，批发商城客商云集，城市正准备跨河向北发展。' },
      { y: 2004, m: 6, tag: '史实', title: '北城新区启动建设', desc: '跨过祊河的北城新区全面开工，拉大城市南北框架。', fx: { grow: { region: 'beicheng_core', pop: 1.7, jobs: 1.8, years: 8 } } },
      { y: 2019, m: 11, tag: '史实', title: '日兰高铁与临沂北站通车', desc: '临沂正式接入国家高速铁路网。', fx: { grow: { region: 'beicheng_n', pop: 1.6, jobs: 1.7, years: 8 } } },
      { y: 2022, m: 5, tag: '史实', title: '省级沂河新区挂牌', desc: '沂河东岸整合升级，先进制造与现代物流加速集聚。', fx: { grow: { region: 'jingkai', pop: 1.5, jobs: 1.6, years: 8 } } },
      { y: 2028, m: 6, tag: '规划', title: '京沪二线（潍宿高铁）接入临沂北站', desc: '规划展望：临沂跃升全国十字形高铁枢纽，商贸陆港与北城迎来新一轮爆发。', fx: { grow: { region: 'lugang_w', pop: 1.7, jobs: 1.8, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合临沂两河三岸、商贸物流与京沪二线高铁展望设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#0077C8', '#E63946', '#2A9D8F', '#F4A261', '#7B2CBF', '#00A8E8'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'ly', name: '临沂', title: '临沂 · 2000', sub: '真实地理 · 50×50 km 两河三岸 · 含未来展望',
    desc: '从 2000 年兰山商城起步，亲历跨祊河建北城、跨沂河兴东岸、日兰高铁与 2028 规划京沪二线高铁交汇的鲁南中心城市。',
    facts: [['范围', '50 km × 50 km'], ['起始', '2000 年'], ['人口', '200 → 490 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'ly-2000',
    region: '鲁南', tagline: '跨过沂河与祊河，织起鲁南商贸之都的地铁网', difficulty: 2, tags: ['无地铁开局', '两河三岸', '商贸枢纽', '未来展望'],
    intro: '2000 年的临沂以兰山商城闻名全国。四十年间，北城新区、临沂北站、沂河新区与国际陆港将沿两河三岸逐层展开，迎接 2028 年十字高铁枢纽时代。',
    features: [['bridge', '两河交汇', '沂河与祊河宽阔，跨河通道是全城骨架'], ['building', '北城与沂河新区', '按年代由内向外逐层解锁，成长势头极猛']],
    highlights: [[2004, '北城新区启动'], [2019, '日兰高铁临沂北站'], [2022, '沂河新区挂牌'], [2028, '京沪二线交汇(规划)']],
    geo: G, data: data,
    econ: { devOffset: -6, money: 1 },
    cfg: {
      W: 200, H: 200, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 2.0e6], [2005, 2.45e6], [2010, 3.0e6], [2015, 3.5e6], [2020, 4.0e6], [2025, 4.35e6], [2035, 4.8e6], [2050, 5.1e6], [2300, 5.3e6]], histEnd: 2025, jobsRatio: [[2000, 0.44], [2010, 0.49], [2020, 0.52], [2035, 0.54]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 28000, surface: 6000, elevated: 11000 },
        riverPerKm: { underground: 40000, surface: 25000, elevated: 25000 },
        hillPerKm: 10000, protectedPerKm: 6500,
        station: { underground: { S: 14000, M: 22500, L: 34000 }, elevated: { S: 6800, M: 10000, L: 15500 }, surface: { S: 4000, M: 6800, L: 10000 } },
        demolishPerCell: 30000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.7, M: 2.9, L: 5.0 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 320000, grantBase: [[2000, 14000], [2005, 26000], [2010, 52000], [2015, 78000], [2020, 100000], [2030, 128000], [2050, 150000]], debtLimit: -210000, rewardScale: 1.2 }),
      macro: {
        area: '临沂大都市圈（兰山、北城、河东、罗庄与沂河新区）', region: '中国内地',
        gdp0: 4200000, revRatio: [[2000, 0.11], [2010, 0.14], [2020, 0.15], [2040, 0.15]], revElastic: 1.45,
        prod: [[2000, 0.1], [2005, 0.11], [2010, 0.095], [2014, 0.075], [2018, 0.06], [2020, 0.048], [2030, 0.032], [2050, 0.016], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.7, fin: 0.3, ind: 0.55, tour: 0.4, prop: 0.55 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.7 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.55 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.1, desc: '基建与商贸物流投资带动临沂跨越式成长。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(35.075, 118.35)[0], cy: llW(35.075, 118.35)[1], zoom: 14 },
  });
})(window.CM);
