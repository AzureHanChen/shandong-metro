'use strict';
// 烟台 · 2000–2040 场景（v2 滨海大都市圈扩图版：64 km × 42 km）。地理来自 OpenStreetMap（geo_yt.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.yt; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  const zhifudao = [llW(37.615, 121.345), llW(37.615, 121.410), llW(37.590, 121.410), llW(37.590, 121.345)];
  const taishan = [llW(37.505, 121.345), llW(37.505, 121.415), llW(37.475, 121.415), llW(37.475, 121.345)];
  // 莱山旧机场（2015 年 5 月转场蓬莱国际机场，2016 年起旧址释放）
  const laishanAir = [llW(37.416, 121.360), llW(37.416, 121.388), llW(37.386, 121.388), llW(37.386, 121.360)];
  // 蓬莱国际机场（2015 年 5 月启用，2024 年 T2 启用）
  const penglaiAir = [llW(37.674, 120.968), llW(37.674, 121.005), llW(37.640, 121.005), llW(37.640, 120.968)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'hubMove', star: true, icon: 'plane', label: '机场转场：莱山 → 蓬莱',
        text: '2015 年 5 月莱山旧机场关闭、蓬莱国际机场启用，航空枢纽西移至黄渤海新区并释放莱山南片区用地',
        why: '烟台蓬莱国际机场于 2015 年 5 月 28 日正式转场运营。' },
      { use: 'scenic', star: true, icon: 'mountain', label: '六十公里山海走廊',
        text: '北临黄渤海、南依丘陵，从蓬莱机场、八角湾、开发区经芝罘、莱山到牟平养马岛拉出超长滨海走廊',
        why: '烟台市区是典型的带状组团滨海城市。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '夹河与芝罘湾',
        text: '夹河把芝罘老城与福山、黄渤海新区隔开，跨河通道是西翼通勤咽喉',
        why: '夹河入海口宽阔，是东西向干线的必经节点。' },
      { use: 'foresight', id: 'yt_ls_fs', label: '提前布局莱山与烟台南站', level: 'mid',
        at: 'yt_south', ym: [2014, 12], before: 2014, r: 6, region: 'laishan',
        title: '青荣城际烟台南站启用',
        hit: '烟台南站启用前轨道交通已通达莱山，高铁接驳与新城开发双丰收。',
        miss: '烟台南站启用时缺乏轨道接驳，前往老城与开发区耗时较长。',
        text: '2014 年前把地铁修到莱山南部，可提前锁定青荣城际高铁枢纽客流',
        why: '2014 年 12 月青荣城际铁路开通，烟台南站成为烟台高铁门户。' },
    ],
    city: '烟台', riverName: '夹河', hsrYear: 2014,
    stages: [[2005, '芝罘老城时代'], [2013, '莱山与开发区时代'], [2020, '城际与机场西移时代']], stageLast: '黄渤海新区展望',
    eras: [
      { id: 'yt-e1', from: 2000, name: '芝罘老城时代', tag: '史实',
        summary: '史实：芝罘南大街与烟台山一带是全市商业中心，市政府正筹划东迁莱山，西侧开发区刚起步，蓬莱潮水与八角湾尚为海岸农田。',
        grow: { pop: { zhifu_core: 0.9, laishan: 1.4, kaifaqu_core: 1.5, fushan_old: 1.1 }, jobs: { zhifu_core: 1.0, laishan: 1.5, kaifaqu_core: 1.6 } },
        demand: { hw: 1, sh: 1 }, corridors: [{ a: 'kaifaqu_core', b: 'zhifu_core', f: 1.2 }, { a: 'laishan', b: 'zhifu_core', f: 1.2 }] },
      { id: 'yt-e2', from: 2006, name: '莱山与开发区时代', tag: '史实',
        summary: '史实：市政府东迁莱山，烟台大学与体育公园周边繁华起来；开发区向西沿金沙滩扩展，高新区在东部启动。',
        grow: { pop: { laishan: 1.6, kaifaqu_core: 1.6, zhifu_s: 1.4, gaoxin: 1.5, zhifu_core: 0.75 }, jobs: { laishan: 1.7, kaifaqu_core: 1.8, gaoxin: 1.6, zhifu_core: 0.9 } },
        demand: { sh: 1.05, lz: 1.08 }, corridors: [{ a: 'kaifaqu_core', b: 'zhifu_core', f: 1.25 }, { a: 'laishan', b: 'zhifu_core', f: 1.25 }],
        goals: [{ id: 'yt-g1', type: 'connect', months: 48, reward: 38000, title: '山海东西主轴', desc: '开发区、芝罘老城与莱山三点一线构成全城客流脊梁。用地铁连接开发区长江路、烟台站与莱山烟台大学。',
          anchors: [anchor('开发区长江路', 37.558, 121.255, 4), anchor('烟台站·南大街', 37.547, 121.384, 3.5), anchor('莱山·烟台大学', 37.472, 121.454, 4)] }] },
      { id: 'yt-e3', from: 2014, name: '城际高铁与机场西移时代', tag: '史实',
        summary: '史实：2014 年青荣城际烟台南站启用，2015 年莱山机场关闭并转场蓬莱国际机场；八角湾新城与牟平加速成长，2024 年潍烟高铁通车。',
        grow: { pop: { bajiaowan: 1.8, gaoxin: 1.6, muping: 1.4, airport: 1.7, kaifaqu_core: 1.35, zhifu_core: 0.7 }, jobs: { bajiaowan: 2.0, kaifaqu_core: 1.6, gaoxin: 1.7, laishan: 1.4 } },
        demand: { lz: 1.1, decayHW: 1.15, hub: 1.15 },
        corridors: [{ a: 'bajiaowan', b: 'kaifaqu_core', f: 1.25 }, { a: 'gaoxin', b: 'laishan', f: 1.2 }],
        goals: [{ id: 'yt-g2', type: 'connect', months: 48, reward: 45000, title: '接入烟台南站与高新区', desc: '高铁时代到来，用地铁串联芝罘、烟台南站与东部高新区。',
          anchors: [anchor('芝罘南大街', 37.541, 121.385, 3.5), anchor('烟台南站', 37.431, 121.387, 4), anchor('烟台高新区', 37.445, 121.525, 4.5)] }] },
      { id: 'yt-e4', from: 2025, name: '黄渤海新区与空港展望', tag: '规划',
        summary: '规划展望：黄渤海新区（八角湾—古现—蓬莱空港新城）全面崛起，蓬莱机场 T2 航站楼启用，烟台西站与空港快线把 60 公里山海走廊连成一体。',
        grow: { pop: { bajiaowan: 1.7, penglai_city: 1.9, gaoxin: 1.4, muping: 1.35, zhifu_core: 0.75 }, jobs: { bajiaowan: 1.8, penglai_city: 2.0, gaoxin: 1.5, laishan: 1.35 } },
        demand: { lz: 1.14, decayHW: 1.18, hub: 1.18 },
        corridors: [{ a: 'penglai_city', b: 'bajiaowan', f: 1.25 }, { a: 'muping', b: 'gaoxin', f: 1.2 }],
        goals: [{ id: 'yt-g3', type: 'connect', months: 60, reward: 55000, title: '山海空港快线', desc: '蓬莱国际机场与八角湾新城远离芝罘老城。用快线串联烟台开发区、八角湾与蓬莱国际机场。',
          anchors: [anchor('开发区长江路', 37.558, 121.255, 4), anchor('八角湾国际会展', 37.625, 121.140, 4.5), anchor('蓬莱国际机场', 37.658, 120.985, 5)] }] },
      { id: 'yt-e5', from: 2035, name: '模拟远景', tag: '模拟',
        summary: '模拟：蓬莱空港、黄渤海新区、芝罘莱山与牟平养马岛形成东西贯通的滨海轨道走廊。',
        grow: { pop: { penglai_city: 1.4, bajiaowan: 1.4, muping: 1.3 }, jobs: { bajiaowan: 1.4, gaoxin: 1.35 } },
        demand: { lz: 1.15, decayHW: 1.2 }, corridors: [{ a: 'bajiaowan', b: 'laishan', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的烟台集中在芝罘老城。未来四十年，市政府东迁莱山、莱山老机场西迁至蓬莱国际机场、八角湾与黄渤海新区崛起，将拉出一条横跨 64 公里的壮丽山海轨道走廊。',
      modes: [
        ['metro', '地铁', '2000 年尚无地铁。漫长海岸走廊极适合“中心地下+两翼高架快线”组合。'],
        ['plane', '机场转场', '2000–2015 年由莱山机场运营；2015 年 5 月转场西翼蓬莱国际机场，莱山旧址 2016 年开放开发。'],
        ['rail', '铁路演进', '青荣城际(2014)、龙烟铁路(2017)与潍烟高铁(2024)依次通车。'],
      ],
    },
    airport: { closeYear: 2015, runway: [llW(37.392, 121.368), llW(37.412, 121.378)] },
    runways: [
      { a: llW(37.646, 120.980), b: llW(37.670, 120.988), from: 2015.4 },
    ],
    regions: [
      { id: 'tashan', name: '塔山·岱王山风景区', scenic: true, open: null, geo: { park: '烟台塔山风景区' }, relief: 180, note: '市区南部丘陵山体，不能开发' },
      { id: 'zhifudao', name: '芝罘岛', scenic: true, open: null, streets: ['芝罘岛街道'], relief: 120, note: '陆连海岛，生态保护' },
      { id: 'airport', name: '莱山旧机场片区', poly: laishanAir, open: 2016, plan: 'newtown', note: '2015 年 5 月机场转场关闭，2016 年起释放再开发' },
      { id: 'penglai_air', name: '蓬莱国际机场', poly: penglaiAir, open: null, hub: true, lockNote: '国际机场用地不开发', note: '2015 年 5 月启用，可地下设站' },
      // 第一圈层（2000 建成区）
      { id: 'zhifu_core', name: '芝罘老城（南大街·烟台山·幸福·世回尧）', streets: ['东山街道', '向阳街道', '毓璜顶街道', '奇山街道', '白石街道', '凤凰台街道', '通伸街道', '幸福街道', '世回尧街道'], open: 2000, plan: 'oldmix' },
      { id: 'fushan_old', name: '福山老城（清洋）', streets: ['清洋街道'], open: 2000, plan: 'mix' },
      { id: 'kaifaqu_core', name: '烟台开发区东（福莱山·金沙滩）', streets: ['福莱山街道'], open: 2000, plan: 'resind' },
      { id: 'muping_old', name: '牟平老城（宁海·文化）', streets: ['宁海街道', '文化街道'], open: 2000, plan: 'mix' },
      // 第二圈层（2003–2009：莱山中心、芝罘南与高新区）
      { id: 'laishan', name: '莱山中心（市政府·烟大·滨海）', streets: ['滨海路街道', '黄海路街道', '初家街道'], open: 2003, plan: 'cbd', note: '2004 年市政府东迁莱山' },
      { id: 'zhifu_s', name: '芝罘南（只楚·黄务）', streets: ['只楚街道', '黄务街道'], open: 2005, plan: 'mix' },
      { id: 'gaoxin', name: '烟台高新区（马山）', streets: ['马山街道'], district: ['烟台高新区'], open: 2008, plan: 'newtown' },
      { id: 'fushan_e', name: '福山新区（福新·东厅）', streets: ['福新街道', '东厅街道', '门楼街道'], open: 2008, plan: 'res' },
      // 第三圈层（2013–2020：八角湾、莱山南与牟平西）
      { id: 'bajiaowan', name: '黄渤海新区（古现·八角湾·大季家）', streets: ['古现街道', '大季家街道'], district: ['烟台经济技术开发区'], open: 2013, plan: 'newtown', note: '八角湾中央创新区与先进制造基地' },
      { id: 'laishan_s', name: '莱山南（烟台南站·解甲庄）', streets: ['莱山街道', '解甲庄街道', '院格庄街道'], open: 2014, plan: 'newtown' },
      { id: 'muping', name: '牟平新城（大窑·武宁·养马岛）', streets: ['大窑街道', '武宁街道'], open: 2015, plan: 'res' },
      // 第四圈层（2024–2032 未来展望：蓬莱空港新城）
      { id: 'penglai_city', name: '蓬莱区·空港新城（潮水·刘家沟）', streets: ['潮水镇', '刘家沟镇'], district: ['蓬莱区'], open: 2022, plan: 'newtown', note: '依托蓬莱国际机场与潍烟高铁烟台西站崛起' },
      { id: 'fushan_outer', name: '福山区其余镇街', district: ['福山区'], open: 2022, plan: 'res' },
      { id: 'muping_outer', name: '牟平区其余镇街', district: ['牟平区'], open: 2024, plan: 'res' },
      { id: 'qixia_outer', name: '栖霞市北部镇街', district: ['栖霞市'], open: 2026, plan: 'res' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: CM.PLANS || CM.DATA.plans,
    centers: [
      xy(37.541, 121.385, { pop: 42000, jobs: 52000, r: 2.4 }), // 芝罘南大街
      xy(37.562, 121.345, { pop: 28000, jobs: 22000, r: 2.3 }), // 幸福新城
      xy(37.532, 121.348, { pop: 28000, jobs: 22000, r: 2.2 }), // 只楚·鲁东大学
      xy(37.515, 121.372, { pop: 26000, jobs: 20000, r: 2.2 }), // 世回尧·黄务
      xy(37.508, 121.430, { pop: 22000, jobs: 26000, r: 2.2 }), // 莱山滨海北·市政府
      xy(37.470, 121.452, { pop: 26000, jobs: 34000, r: 2.4 }), // 莱山烟大·佳世客
      xy(37.435, 121.418, { pop: 14000, jobs: 16000, r: 2.0 }), // 烟台南站·初家
      xy(37.558, 121.255, { pop: 28000, jobs: 38000, r: 2.6 }), // 开发区长江路
      xy(37.625, 121.140, { pop: 12000, jobs: 18000, r: 2.4 }), // 八角湾
      xy(37.498, 121.268, { pop: 22000, jobs: 18000, r: 2.2 }), // 福山老城
      xy(37.445, 121.525, { pop: 14000, jobs: 18000, r: 2.2 }), // 高新区
      xy(37.388, 121.600, { pop: 22000, jobs: 18000, r: 2.3 }), // 牟平老城
      xy(37.658, 120.985, { pop: 6000, jobs: 9000, r: 2.0 }),   // 蓬莱空港
    ],
    rural: { pop: 420, jobs: 100 },
    roadYears: { '观海路': 2000, '滨海中路': 2002, '荣乌高速': 2004, '港城大街': 2006, '德润快速路': 2024, '山海快速路': 2025 },
    railYears: { '青荣城际线': 2014, '龙烟线': 2017, '潍烟高速线': 2024 },
    bridgeYears: {}, bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [], bgViz: {},
    landmarks: [
      xy(37.548, 121.399, { id: 'yt_hill', name: '烟台山灯塔', w: 120, d: 120, year: 1905, kind: 'tower', h: 42 }),
      xy(37.547, 121.377, { id: 'yt_station', name: '烟台站', w: 280, d: 150, year: 1956, kind: 'rail', h: 28 }),
      xy(37.431, 121.387, { id: 'yt_south', name: '烟台南站', w: 360, d: 240, year: 2014, kind: 'rail', h: 40 }),
      xy(37.657, 121.049, { id: 'yt_west', name: '烟台西站', w: 340, d: 220, year: 2024, kind: 'rail', h: 36 }),
      xy(37.625, 121.140, { id: 'yt_bjw_expo', name: '八角湾国际会展中心', w: 500, d: 260, year: 2022, kind: 'expo', h: 32 }),
      xy(37.472, 121.454, { id: 'yt_ytu', name: '烟台大学', w: 650, d: 500, year: 1984, kind: 'campus' }),
      xy(37.456, 121.464, { id: 'yt_stadium', name: '烟台体育公园', w: 320, d: 280, year: 2006, kind: 'stadium', h: 45 }),
      xy(37.541, 121.384, { id: 'yt_shihao', name: '世茂海湾1号', w: 130, d: 110, year: 2017, kind: 'skyscraper', h: 323 }),
    ],
    facilities: [
      { id: 'yt_laishan_air', n: '烟台莱山机场（旧）', t: 'air', at: llW(37.402, 121.372), rw: [llW(37.392, 121.368), llW(37.412, 121.378)], y1: [2015, 5], pax: [[2000, 0.2], [2010, 0.6], [2015, 0.9]], note: '2015 年 5 月关闭并转场蓬莱国际机场。' },
      { id: 'yt_penglai_air', n: '烟台蓬莱国际机场', t: 'air', at: llW(37.658, 120.985), rw: [llW(37.646, 120.980), llW(37.670, 120.988)], y0: [2015, 5], pax: [[2015.5, 1.0], [2024, 2.2], [2035, 3.6]], note: '2015 年启用，2024 年 T2 航站楼投用。' },
      { id: 'yt_station', n: '烟台站', t: 'rail', lm: 'yt_station', pax: [[2000, 2.5], [2010, 3.2], [2025, 3.6]] },
      { id: 'yt_south', n: '烟台南站', t: 'rail', lm: 'yt_south', y0: [2014, 12], pax: [[2015, 2.0], [2025, 4.5], [2035, 6.0]] },
      { id: 'yt_west', n: '烟台西站', t: 'rail', lm: 'yt_west', y0: [2024, 10], pax: [[2025, 1.2], [2035, 2.8]] },
      { id: 'yt_ytu', n: '烟台大学', t: 'uni', lm: 'yt_ytu', y0: 2003, w: 0.032 },
      { id: 'yt_ldu', n: '鲁东大学', t: 'uni', at: llW(37.523, 121.356), w: 0.025 },
      { id: 'yt_sdbt', n: '山东工商学院', t: 'uni', at: llW(37.478, 121.452), y0: 2003, w: 0.018 },
      { id: 'yt_yhd', n: '毓璜顶医院', t: 'hosp', at: llW(37.537, 121.389), w: 0.06 },
      { id: 'yt_ysh', n: '烟台山医院', t: 'hosp', at: llW(37.545, 121.396), w: 0.045 },
      { id: 'yt_ndj', n: '南大街商圈', t: 'shop', at: llW(37.540, 121.385), w: 0.06 },
      { id: 'yt_ls_sq', n: '莱山佳世客·万象汇', t: 'shop', at: llW(37.468, 121.451), y0: 2005, w: 0.045 },
      { id: 'yt_kfq_sq', n: '开发区长江路商圈', t: 'cbd', at: llW(37.558, 121.255), w: 0.04 },
      { id: 'yt_bjw_fac', n: '八角湾中央创新区', t: 'venue', lm: 'yt_bjw_expo', y0: 2022, w: 0.02 },
      { id: 'yt_hill', n: '烟台山景区', t: 'scenic', lm: 'yt_hill', w: 0.025 },
      { id: 'yt_jsh', n: '金沙滩海滨公园', t: 'scenic', at: llW(37.573, 121.248), w: 0.022 },
      { id: 'yt_stadium', n: '烟台体育公园', t: 'stadium', lm: 'yt_stadium', y0: 2006, w: 0.014 },
    ],
    districtLabels: [
      ['芝罘', ...llW(37.542, 121.378)],
      ['莱山', ...llW(37.475, 121.448)],
      ['黄渤海新区', ...llW(37.565, 121.235)],
      ['福山', ...llW(37.498, 121.268)],
      ['高新区', ...llW(37.445, 121.525)],
      ['牟平', ...llW(37.388, 121.600)],
      ['蓬莱空港', ...llW(37.658, 120.995)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的烟台', desc: '芝罘老城依山面海，东西两翼的莱山与开发区蓄势待发。' },
      { y: 2004, m: 10, tag: '史实', title: '市政府东迁莱山', desc: '烟台市行政中心迁至莱山，莱山商住与高校片区加速繁荣。', fx: { grow: { region: 'laishan', pop: 1.5, jobs: 1.6, years: 8 } } },
      { y: 2014, m: 12, tag: '史实', title: '青荣城际铁路与烟台南站开通', desc: '烟台迈入动车高铁时代。' },
      { y: 2015, m: 5, tag: '史实', title: '莱山机场关闭 · 蓬莱国际机场转场启用', desc: '烟台航空门户西移至蓬莱潮水，莱山旧机场用地释放再开发。', fx: { grow: { region: 'bajiaowan', pop: 1.6, jobs: 1.7, years: 10 } } },
      { y: 2024, m: 10, tag: '史实', title: '潍烟高铁通车与蓬莱机场 T2 启用', desc: '胶东北部高铁贯通，烟台西站与空港新城联动提速。', fx: { grow: { region: 'penglai_city', pop: 1.8, jobs: 1.9, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合烟台山海带状走廊、机场西迁与黄渤海新区展望设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#0077B6', '#E63946', '#2A9D8F', '#F4A261', '#8338EC', '#00B4D8'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'yt', name: '烟台', title: '烟台 · 2000', sub: '真实地理 · 64×42 km 山海走廊 · 含机场转场',
    desc: '从 2000 年芝罘老城起步，西至蓬莱国际机场与八角湾，东至牟平养马岛，亲历 2015 莱山转场蓬莱机场与黄渤海新区崛起。',
    facts: [['范围', '64 km × 42 km'], ['起始', '2000 年'], ['人口', '185 → 380 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'yt-2000',
    region: '胶东半岛', tagline: '六十公里山海海岸带，从莱山旧机场一路连到蓬莱空港', difficulty: 2, tags: ['无地铁开局', '滨海带状', '机场转场', '未来展望'],
    intro: '2000 年的烟台沿黄渤海海岸线东西舒展。四十年间，市政府东迁莱山、2015 年机场西迁蓬莱、八角湾与潍烟高铁烟台西站崛起，将这条 64 公里的山海带彻底盘活。',
    features: [['plane', '莱山 → 蓬莱转场', '2015 年旧机场关闭释放用地，西翼新机场启用'], ['mountain', '64km 山海走廊', '蓬莱空港—八角湾—开发区—芝罘—莱山—牟平一线串联']],
    highlights: [[2004, '市政府东迁莱山'], [2014, '烟台南站启用'], [2015, '蓬莱机场转场'], [2024, '潍烟高铁与机场T2']],
    geo: G, data: data,
    econ: { devOffset: -5, money: 1 },
    cfg: {
      W: 256, H: 168, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 1.85e6], [2005, 2.15e6], [2010, 2.55e6], [2015, 2.95e6], [2020, 3.3e6], [2025, 3.55e6], [2035, 3.85e6], [2050, 4.05e6], [2300, 4.15e6]], histEnd: 2025, jobsRatio: [[2000, 0.46], [2010, 0.5], [2020, 0.53], [2035, 0.54]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 30000, surface: 6500, elevated: 12000 },
        riverPerKm: { underground: 40000, surface: 25000, elevated: 25000 },
        hillPerKm: 11000, protectedPerKm: 7000,
        station: { underground: { S: 15000, M: 24000, L: 37000 }, elevated: { S: 7500, M: 11000, L: 16500 }, surface: { S: 4500, M: 7500, L: 11000 } },
        demolishPerCell: 34000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0011, stationDaily: { S: 1.8, M: 3.1, L: 5.5 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 340000, grantBase: [[2000, 15000], [2005, 28000], [2010, 56000], [2015, 82000], [2020, 102000], [2030, 128000], [2050, 148000]], debtLimit: -220000, rewardScale: 1.2 }),
      macro: {
        area: '烟台山海大都市圈（蓬莱空港、黄渤海新区、芝罘、莱山与牟平）', region: '中国内地',
        gdp0: 5600000, revRatio: [[2000, 0.12], [2010, 0.15], [2020, 0.16], [2040, 0.16]], revElastic: 1.45,
        prod: [[2000, 0.095], [2005, 0.105], [2010, 0.09], [2014, 0.075], [2018, 0.06], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.6, fin: 0.35, ind: 0.65, tour: 0.55, prop: 0.5 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.8 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.65 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.05, desc: '基建投资拉动烟台开发区与滨海道路建设。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(37.541, 121.385)[0], cy: llW(37.541, 121.385)[1], zoom: 14 },
  });
})(window.CM);
