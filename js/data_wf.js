'use strict';
// 潍坊 · 2000–2040 场景（v2 都市圈扩图版：52 km × 46 km）。地理来自 OpenStreetMap（geo_wf.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.wf; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  const wfAirport = [llW(36.662, 119.104), llW(36.662, 119.134), llW(36.632, 119.134), llW(36.632, 119.104)];
  const gaoxinPoly = [llW(36.755, 119.188), llW(36.755, 119.295), llW(36.670, 119.295), llW(36.670, 119.188)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '白浪河与虞河',
        text: '白浪河把潍城老城与奎文中心一分为二，东西向主干线须跨越河道串联老城、市政府与高新区',
        why: '白浪河是潍坊的母亲河，串联起十笏园、风筝广场与白浪绿洲。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '东扩高新·北连高铁枢纽',
        text: '2000 年以潍城奎文为主，高新区(2004)、坊子新区(2007)、寒亭高铁城(2014)与津潍高铁片区(2026)逐层向外开放',
        why: '潍坊形成清晰的东西产业轴与南北高铁轴。' },
      { use: 'foresight', star: true, id: 'wf_north_fs', label: '提前布局潍坊北站', level: 'mid',
        at: 'wf_north', ym: [2018, 12], before: 2018, r: 6, region: 'hanting_core',
        title: '济青高铁潍坊北站启用',
        hit: '潍坊北站通车前轨道交通已通达寒亭，高铁接驳顺畅高效。',
        miss: '潍坊北站远离中心城区，缺少轨道交通使进城耗时较长。',
        text: '2018 年前把南北干线延伸到寒亭高铁片区，可提前锁定济青与津潍高铁客流',
        why: '2018 年 12 月济青高铁通车，2027 年规划津潍高铁引入潍坊北站。' },
    ],
    city: '潍坊', riverName: '白浪河', hsrYear: 2018,
    stages: [[2005, '白浪河两岸时代'], [2012, '高新东扩时代'], [2018, '济青高铁时代']], stageLast: '米字高铁枢纽展望',
    eras: [
      { id: 'wf-e1', from: 2000, name: '白浪河两岸时代', tag: '史实',
        summary: '史实：白浪河西岸的潍城老城与东岸的奎文风筝广场是全城重心，四周还是平坦农田，东风街与健康街车流渐增。',
        grow: { pop: { weicheng_core: 1.05, kuiwen_core: 1.3 }, jobs: { weicheng_core: 1.1, kuiwen_core: 1.4 } },
        demand: { hw: 1, sh: 1 }, corridors: [{ a: 'weicheng_core', b: 'kuiwen_core', f: 1.25 }] },
      { id: 'wf-e2', from: 2006, name: '高新东扩与坊子新城时代', tag: '史实',
        summary: '史实：高新区（动力装备与声学光电产业）迅猛崛起，坊子新区与经济区同步扩张，城市十字架拉开。',
        grow: { pop: { gaoxin: 1.8, fangzi_core: 1.5, econ_zone: 1.5, kuiwen_core: 1.2, weicheng_core: 0.9 }, jobs: { gaoxin: 2.0, kuiwen_core: 1.3, fangzi_core: 1.4 } },
        demand: { sh: 1.05, lz: 1.05 }, corridors: [{ a: 'gaoxin', b: 'kuiwen_core', f: 1.3 }, { a: 'fangzi_core', b: 'kuiwen_core', f: 1.2 }],
        goals: [{ id: 'wf-g1', type: 'connect', months: 48, reward: 34000, title: '东风街东西主干线', desc: '潍坊站、风筝广场与高新区构成最强东西客流带。用地铁串联潍坊站、风筝广场与高新区。',
          anchors: [anchor('潍坊站', 36.696, 119.092, 3.5), anchor('风筝广场·奎文', 36.707, 119.145, 3.5), anchor('高新区', 36.715, 119.220, 4)] }] },
      { id: 'wf-e3', from: 2018, name: '济青与潍烟高铁时代', tag: '史实',
        summary: '史实：2018 年济青高铁潍坊北站启用，2020 年潍莱、2024 年潍烟高铁相继通车，宝通街快速路贯通东西，寒亭高铁新城成型。',
        grow: { pop: { hanting_core: 1.7, gaoxin: 1.4, fangzi_core: 1.35, econ_zone: 1.35 }, jobs: { gaoxin: 1.5, hanting_core: 1.7, kuiwen_core: 1.25 } },
        demand: { lz: 1.08, decayHW: 1.14, hub: 1.14 },
        corridors: [{ a: 'hanting_core', b: 'kuiwen_core', f: 1.25 }, { a: 'fangzi_core', b: 'kuiwen_core', f: 1.2 }],
        goals: [{ id: 'wf-g2', type: 'connect', months: 48, reward: 42000, title: '南北串联高铁北站与坊子', desc: '潍坊北站启用后南北客流拉长。用地铁连接潍坊北站、市政府/奎文与坊子新区。',
          anchors: [anchor('潍坊北站', 36.796, 119.189, 4), anchor('市政府·奎文', 36.707, 119.162, 3.5), anchor('坊子新区', 36.655, 119.165, 4)] }] },
      { id: 'wf-e4', from: 2027, name: '津潍高铁与未来展望', tag: '规划',
        summary: '规划展望：2027 年京沪辅助通道津潍高铁贯通，潍坊北站升级为全国性十字高铁枢纽；高新区东拓与潍昌同城加速。',
        grow: { pop: { hanting_core: 1.6, gaoxin: 1.5, suburb_w: 1.5, fangzi_core: 1.35 }, jobs: { hanting_core: 1.7, gaoxin: 1.6 } },
        demand: { lz: 1.12, decayHW: 1.18, hub: 1.18 },
        corridors: [{ a: 'hanting_core', b: 'gaoxin', f: 1.25 }, { a: 'suburb_w', b: 'weicheng_core', f: 1.2 }] },
      { id: 'wf-e5', from: 2036, name: '模拟远景', tag: '模拟',
        summary: '模拟：风筝之都升级为环放射现代化轨道都市圈。',
        grow: { pop: { hanting_core: 1.35, gaoxin: 1.35, suburb_w: 1.3 }, jobs: { gaoxin: 1.35, hanting_core: 1.35 } },
        demand: { lz: 1.12, decayHW: 1.2 }, corridors: [{ a: 'hanting_core', b: 'gaoxin', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的潍坊平原开阔、白浪河穿城，建成区集中在潍城与奎文。四十年间，高新区东扩、坊子新区南延、寒亭高铁北站迎来济青/潍烟/津潍多条高铁交汇，是规划标准十字+环线地铁网的绝佳画布。',
      modes: [
        ['metro', '地铁', '2000 年尚无地铁。平坦地形让高架与地下结合极其顺手。'],
        ['rail', '高铁演进', '胶济客专(2008)、济青高铁(2018)、潍荣(2020)、潍烟(2024)及规划津潍高铁(2027)依次成网。'],
      ],
    },
    airport: null,
    runways: [{ a: llW(36.638, 119.115), b: llW(36.656, 119.123), from: 1995 }],
    regions: [
      // 严格按真实行政区与功能区划界，零缝隙
      { id: 'airport', name: '潍坊南苑机场', poly: wfAirport, open: null, hub: true, lockNote: '机场用地不开发', note: '民用机场枢纽，可地下穿越' },
      { id: 'kuiwen_core', name: '奎文中心城区', seed: llW(36.707, 119.148), seedW: 1.0, seedIn: ['奎文区'], open: 2000, plan: 'cbd' },
      { id: 'gaoxin', name: '潍坊高新区', seed: llW(36.715, 119.225), seedW: 1.15, seedIn: ['奎文区'], open: 2003, plan: 'cbd', note: '动力装备与声学科技高地' },
      { id: 'weicheng_core', name: '潍城区', district: ['潍城区'], open: 2000, plan: 'oldmix' },
      { id: 'fangzi_core', name: '坊子区', district: ['坊子区'], open: 2005, plan: 'res' },
      { id: 'hanting_core', name: '寒亭区（含潍坊北站）', district: ['寒亭区'], open: 2008, plan: 'newtown', note: '济青、潍烟与津潍高铁交汇门户' },
      { id: 'suburb_w', name: '昌乐县·安丘市', district: ['昌乐县', '安丘市'], open: 2022, plan: 'res' },
      { id: 'econ_zone', name: '昌邑市·寿光市·峡山区', district: ['昌邑市', '寿光市', '峡山生态经济开发区'], open: 2024, plan: 'res' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: CM.PLANS || CM.DATA.plans,
    centers: [
      xy(36.707, 119.145, { pop: 38000, jobs: 50000, r: 2.4 }), // 风筝广场
      xy(36.710, 119.105, { pop: 36000, jobs: 34000, r: 2.4 }), // 潍城老城
      xy(36.707, 119.165, { pop: 28000, jobs: 36000, r: 2.3 }), // 市政府
      xy(36.715, 119.220, { pop: 24000, jobs: 36000, r: 2.6 }), // 高新区
      xy(36.765, 119.205, { pop: 20000, jobs: 18000, r: 2.3 }), // 寒亭
      xy(36.655, 119.165, { pop: 20000, jobs: 18000, r: 2.3 }), // 坊子
      xy(36.796, 119.189, { pop: 12000, jobs: 14000, r: 2.2 }), // 潍坊北站
    ],
    rural: { pop: 460, jobs: 110 },
    roadYears: { '青银高速': 2000, '宝通街快速路': 2022, '北海路': 2002 },
    railYears: { '胶济客专线': 2008, '济青高速线': 2018, '潍荣高速线': 2020, '潍烟高速线': 2024, '津潍-济青联络线': 2027 },
    bridgeYears: {}, bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [], bgViz: {},
    landmarks: [
      xy(36.696, 119.092, { id: 'wf_station', name: '潍坊站', w: 280, d: 150, year: 1902, kind: 'rail', h: 28 }),
      xy(36.796, 119.189, { id: 'wf_north', name: '潍坊北站', w: 400, d: 280, year: 2018, kind: 'rail', h: 42 }),
      xy(36.711, 119.101, { id: 'wf_shihuyuan', name: '十笏园', w: 200, d: 160, year: 1885, kind: 'traditional', h: 14 }),
      xy(36.707, 119.145, { id: 'wf_kite', name: '风筝广场·博物馆', w: 280, d: 200, year: 1989, kind: 'palace', h: 24 }),
      xy(36.714, 119.190, { id: 'wf_wfu', name: '潍坊学院', w: 650, d: 500, year: 2000, kind: 'campus' }),
      xy(36.702, 119.156, { id: 'wf_olympic', name: '潍坊奥体中心', w: 320, d: 260, year: 2009, kind: 'stadium', h: 42 }),
    ],
    facilities: [
      { id: 'wf_airport', n: '潍坊机场', t: 'air', at: llW(36.647, 119.119), rw: [llW(36.638, 119.115), llW(36.656, 119.123)], pax: [[2000, 0.1], [2010, 0.3], [2025, 0.9]] },
      { id: 'wf_station', n: '潍坊站', t: 'rail', lm: 'wf_station', pax: [[2000, 2.2], [2010, 3.0], [2025, 3.2]] },
      { id: 'wf_north', n: '潍坊北站', t: 'rail', lm: 'wf_north', y0: [2018, 12], pax: [[2019, 2.4], [2027, 6.2], [2035, 8.0]] },
      { id: 'wf_wfu', n: '潍坊学院', t: 'uni', lm: 'wf_wfu', y0: 2003, w: 0.032 },
      { id: 'wf_sdsmu', n: '山东第二医科大学', t: 'uni', at: llW(36.690, 119.075), w: 0.025 },
      { id: 'wf_rmyy', n: '潍坊市人民医院', t: 'hosp', at: llW(36.705, 119.146), w: 0.06 },
      { id: 'wf_taihua', n: '泰华城·风筝广场商圈', t: 'shop', at: llW(36.709, 119.136), w: 0.065 },
      { id: 'wf_gude', n: '谷德广场·高新商圈', t: 'shop', at: llW(36.716, 119.205), y0: 2012, w: 0.042 },
      { id: 'wf_gx_cbd', n: '高新区软件园·制造基地', t: 'cbd', at: llW(36.718, 119.235), y0: 2005, w: [[2005, 0.01], [2025, 0.032]] },
      { id: 'wf_shy', n: '十笏园文化街区', t: 'scenic', lm: 'wf_shihuyuan', w: 0.025 },
      { id: 'wf_kite_sc', n: '世界风筝博物馆', t: 'scenic', lm: 'wf_kite', w: 0.022 },
    ],
    districtLabels: [
      ['奎文', ...llW(36.707, 119.155)],
      ['潍城', ...llW(36.710, 119.105)],
      ['高新区', ...llW(36.715, 119.222)],
      ['寒亭', ...llW(36.765, 119.205)],
      ['坊子', ...llW(36.655, 119.165)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的潍坊', desc: '风筝之都地势平坦，白浪河两岸商贸繁荣，高新区正在东翼蓄势待发。' },
      { y: 2006, m: 5, tag: '史实', title: '高新区先进制造业爆发', desc: '动力装备与声学电子产业在高新区迅速集聚，东西通勤需求大增。', fx: { grow: { region: 'gaoxin', pop: 1.6, jobs: 1.8, years: 8 } } },
      { y: 2018, m: 12, tag: '史实', title: '济青高铁与潍坊北站通车', desc: '潍坊北站启用，高铁把寒亭与中心城区紧密拉近。', fx: { grow: { region: 'hanting_core', pop: 1.6, jobs: 1.6, years: 8 } } },
      { y: 2027, m: 10, tag: '规划', title: '津潍高铁贯通 · 十字高铁枢纽成形', desc: '规划展望：京沪二线引入潍坊北站，寒亭高铁新城与高新区迎来新一轮跃升。', fx: { grow: { region: 'hanting_core', pop: 1.6, jobs: 1.7, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合潍坊十字轴发展、高铁北站与津潍高铁展望设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#0077B6', '#E63946', '#2A9D8F', '#F4A261', '#7209B7', '#00B4D8'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'wf', name: '潍坊', title: '潍坊 · 2000', sub: '真实地理 · 52×46 km 平原都市圈 · 新手友好',
    desc: '从 2000 年白浪河两岸起步，亲历高新东扩、坊子新区、济青/潍烟高铁与 2027 津潍高铁十字枢纽展望。',
    facts: [['范围', '52 km × 46 km'], ['起始', '2000 年'], ['人口', '165 → 350 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'wf-2000',
    region: '鲁中', tagline: '平坦画布上的十字骨架，串联白浪河两岸与十字高铁北站', difficulty: 1, tags: ['无地铁开局', '平原城市', '新手友好', '未来展望'],
    intro: '2000 年的潍坊平原开阔、路网规整。随着高新区、坊子新区与寒亭高铁北站逐轮开放，从标准十字干线升级到环放射轨道网，手感极其顺滑。',
    features: [['bridge', '白浪河两岸', '跨河连接老城与奎文、高新'], ['train', '多条高铁交汇', '济青(2018)、潍烟(2024)与规划津潍高铁(2027)陆续落地']],
    highlights: [[2006, '高新区制造业集聚'], [2018, '济青高铁潍坊北站'], [2024, '潍烟高铁通车'], [2027, '津潍高铁贯通(规划)']],
    geo: G, data: data,
    econ: { devOffset: -5, money: 1 },
    cfg: {
      W: 208, H: 184, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 1.65e6], [2005, 1.95e6], [2010, 2.3e6], [2015, 2.6e6], [2020, 2.95e6], [2025, 3.15e6], [2035, 3.45e6], [2050, 3.65e6], [2300, 3.8e6]], histEnd: 2025, jobsRatio: [[2000, 0.45], [2010, 0.49], [2020, 0.52], [2035, 0.54]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 27500, surface: 5800, elevated: 10800 },
        riverPerKm: { underground: 36000, surface: 22000, elevated: 22000 },
        hillPerKm: 9500, protectedPerKm: 6000,
        station: { underground: { S: 13800, M: 22000, L: 33500 }, elevated: { S: 6500, M: 9800, L: 15000 }, surface: { S: 4000, M: 6500, L: 9800 } },
        demolishPerCell: 29000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.7, M: 2.8, L: 4.8 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 320000, grantBase: [[2000, 14000], [2005, 25000], [2010, 48000], [2015, 72000], [2020, 92000], [2030, 118000], [2050, 138000]], debtLimit: -210000, rewardScale: 1.2 }),
      macro: {
        area: '潍坊大都市圈（奎文、潍城、高新、寒亭与坊子）', region: '中国内地',
        gdp0: 4200000, revRatio: [[2000, 0.12], [2010, 0.15], [2020, 0.15], [2040, 0.15]], revElastic: 1.4,
        prod: [[2000, 0.095], [2005, 0.105], [2010, 0.09], [2014, 0.07], [2018, 0.058], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.45, fin: 0.3, ind: 0.7, tour: 0.35, prop: 0.45 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.75 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.6 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.05, desc: '制造业与基建投资推动潍坊东扩北延。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(36.71, 119.15)[0], cy: llW(36.71, 119.15)[1], zoom: 14 },
  });
})(window.CM);
