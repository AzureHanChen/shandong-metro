'use strict';
// 青岛 · 2000–2040 场景（v2 环湾大都市圈扩图版：66 km × 60 km）。地理来自 OpenStreetMap（geo_qd.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.qd; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  // 流亭老机场（2021 年 8 月转场胶东，2022 年起旧址开放为“未来之城”）
  const liuting = [llW(36.284, 120.365), llW(36.284, 120.394), llW(36.251, 120.394), llW(36.251, 120.365)];
  // 胶东国际机场（2021 年 8 月启用，双跑道枢纽，用地不开发）
  const jiaodong = [llW(36.382, 120.068), llW(36.382, 120.118), llW(36.342, 120.118), llW(36.342, 120.068)];
  // 崂山风景区山体
  const laoshan = [llW(36.24, 120.51), llW(36.24, 120.68), llW(36.07, 120.68), llW(36.07, 120.51)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '环抱胶州湾',
        text: '胶州湾把东岸主城与西海岸新区隔海相望，海底隧道与跨海通道造价极高，却是联通两岸的咽喉',
        why: '2011 年胶州湾大桥与海底隧道同日通车，2027 年规划胶州湾第二海底隧道通车。' },
      { use: 'hubMove', star: true, icon: 'plane', label: '机场转场：流亭 → 胶东',
        text: '2021 年 8 月流亭老机场关闭、胶东国际机场启用，航空客流西移，流亭原址释放为“未来之城”',
        why: '青岛胶东国际机场于 2021 年 8 月 12 日正式转场运营，流亭机场同步关闭。' },
      { use: 'megaEvent', star: true, icon: 'flag', label: '2008 奥帆赛', level: 'mid',
        bid: { y: 2001, m: 7, title: '青岛成为 2008 奥运会帆船赛伙伴城市', desc: '奥帆中心与浮山湾畔全面升级，东部沿海加速现代化。' },
        open: [2008, 8], fac: 'qd_sailing',
        text: '2008 年奥运会帆船比赛在浮山湾举办，带动东部新城区与海滨旅游客流大增',
        why: '2008 年 8 月第 29 届奥运会帆船比赛在青岛奥帆中心举行。' },
      { use: 'scenic', label: '崂山丘陵地形',
        text: '崂山三面环海、丘陵起伏，生态保护区不能开发，穿山隧道造价偏高',
        why: '青岛丘陵海岸地形决定了高比例地下敷设。' },
      { use: 'conserve', label: '老城历史风貌区', level: 'light', regions: ['shinan_w'],
        text: '中山路、八大关一带历史建筑密集，地下建设和拆迁成本更高',
        why: '青岛老城保留了大量近代历史建筑群。' },
      { use: 'foresight', id: 'qd_xh_fs', label: '提前布局西海岸', level: 'mid',
        at: 'qd_tangdao', ym: [2014, 6], before: 2013, r: 7, region: 'xihaian_core',
        title: '青岛西海岸新区获批',
        hit: '西海岸新区获批前地铁已跨海就位，两岸通勤与产业集聚提速。',
        miss: '西海岸获批时跨海只能依赖隧道公交，早晚高峰堵车严重。',
        text: '2013 年前把地铁修到唐岛湾/长江路一带，可提前吃满国家级新区红利',
        why: '2014 年 6 月国务院批复设立青岛西海岸新区。' },
    ],
    city: '青岛', riverName: '胶州湾', hsrYear: 2014,
    stages: [[2005, '老城东迁时代'], [2011, '奥帆与桥隧时代'], [2018, '西海岸环湾时代'], [2025, '胶东空港时代']], stageLast: '环湾都市圈展望',
    eras: [
      { id: 'qd-e1', from: 2000, name: '老城东迁时代', tag: '史实',
        summary: '史实：市政府东迁至五四广场后，市南东部与香港中路快速繁荣；老城中山路、台东与李村拥挤，黄岛与胶州还是相对独立的港城与县城。',
        grow: { pop: { shinan_e: 1.35, shibei: 1.15, licang: 1.25, laoshan_w: 1.4, shinan_w: 0.75 }, jobs: { shinan_e: 1.55, shibei: 1.15, laoshan_w: 1.5 } },
        demand: { hw: 1, sh: 1 }, corridors: [{ a: 'shibei', b: 'shinan_e', f: 1.25 }, { a: 'licang', b: 'shinan_e', f: 1.2 }] },
      { id: 'qd-e2', from: 2006, name: '奥帆与桥隧时代', tag: '史实',
        summary: '史实：2008 年奥帆赛在浮山湾举行，2011 年 6 月胶州湾大桥与胶州湾海底隧道同日通车，青岛告别“青黄不接”，城阳与黄岛长江路进入爆发期。',
        grow: { pop: { licang: 1.4, chengyang: 1.5, laoshan_w: 1.5, xihaian_core: 1.7, shinan_w: 0.7 }, jobs: { shinan_e: 1.4, laoshan_w: 1.7, xihaian_core: 1.7, licang: 1.35 } },
        demand: { sh: 1.06, lz: 1.12 }, corridors: [{ a: 'xihaian_core', b: 'shinan_w', f: 1.25 }, { a: 'licang', b: 'shinan_e', f: 1.2 }],
        goals: [{ id: 'qd-g1', type: 'connect', months: 48, reward: 42000, title: '串联青岛站、五四广场与青岛北站', desc: '南北主轴贯穿市南、市北与李沧。用地铁连通青岛站、五四广场与青岛北站。',
          anchors: [anchor('青岛站', 36.064, 120.312, 3.5), anchor('五四广场', 36.063, 120.382, 3.5), anchor('青岛北站', 36.169, 120.374, 4)] }] },
      { id: 'qd-e3', from: 2014, name: '西海岸环湾时代', tag: '史实',
        summary: '史实：2014 年西海岸新区获批国家级新区，青岛北站、青荣城际、济青高铁与青盐铁路相继通车；灵山湾影视城、红岛高新区与即墨撤市设区同步推进。',
        grow: { pop: { xihaian_core: 1.7, xihaian_w: 1.7, hongdao: 1.7, chengyang: 1.4, jimo: 1.4, shinan_w: 0.65 }, jobs: { xihaian_core: 2.0, laoshan_w: 1.7, hongdao: 1.7, xihaian_w: 1.6 } },
        relocate: { pop: { shinan_w: 0.0003 } },
        demand: { lz: 1.1, decayHW: 1.15, hub: 1.14 },
        corridors: [{ a: 'xihaian_core', b: 'shinan_e', f: 1.25 }, { a: 'chengyang', b: 'licang', f: 1.2 }],
        goals: [{ id: 'qd-g2', type: 'connect', months: 48, reward: 52000, title: '跨海联通西海岸', desc: '西海岸新区与东岸主城跨海通勤爆发。用地铁跨海连接青岛站一带与薛家岛、唐岛湾。',
          anchors: [anchor('青岛站', 36.064, 120.312, 3.5), anchor('薛家岛', 35.967, 120.242, 4), anchor('唐岛湾·长江路', 35.955, 120.185, 4.5)] }] },
      { id: 'qd-e4', from: 2021, name: '胶东空港与北岸时代', tag: '史实',
        summary: '史实：2021 年 8 月流亭机场关闭、胶东国际机场转场投用，上合示范区与空港新城加速崛起；流亭原址释放为“未来之城”，红岛站正式启用。',
        grow: { pop: { airport: 2.2, jiaodong_city: 1.8, hongdao: 1.6, xihaian_w: 1.5, jimo: 1.4 }, jobs: { jiaodong_city: 2.0, airport: 2.0, hongdao: 1.6, xihaian_core: 1.4 } },
        demand: { lz: 1.12, decayHW: 1.18, hub: 1.18 },
        corridors: [{ a: 'jiaodong_city', b: 'hongdao', f: 1.25 }, { a: 'hongdao', b: 'licang', f: 1.25 }],
        goals: [{ id: 'qd-g3', type: 'connect', months: 54, reward: 60000, title: '环湾空港快线', desc: '胶东国际机场远离主城，亟需高速轨道接驳。用快线串联青岛北站、红岛站与胶东国际机场。',
          anchors: [anchor('青岛北站', 36.169, 120.374, 4), anchor('红岛站', 36.240, 120.165, 4.5), anchor('胶东国际机场', 36.365, 120.089, 5)] }] },
      { id: 'qd-e5', from: 2027, name: '第二海底隧道与未来展望', tag: '规划',
        summary: '规划展望：2027 年世界最长海底公路隧道“胶州湾第二隧道”通车，黄岛北岸与东岸主城实现双通道直连；蓝谷海洋科学城、上合示范区与流亭未来之城全面成熟。',
        grow: { pop: { airport: 1.6, jiaodong_city: 1.6, xihaian_n: 1.6, langu: 1.7, jimo: 1.4 }, jobs: { airport: 1.7, jiaodong_city: 1.7, langu: 1.8, xihaian_n: 1.5 } },
        demand: { lz: 1.15, decayHW: 1.2 },
        corridors: [{ a: 'xihaian_n', b: 'shibei', f: 1.25 }, { a: 'langu', b: 'laoshan_w', f: 1.2 }] },
      { id: 'qd-e6', from: 2036, name: '模拟远景', tag: '模拟',
        summary: '模拟：环胶州湾一体化轨道大都市圈全面建成，东西北三岸均衡协同发展。',
        grow: { pop: { jiaodong_city: 1.35, langu: 1.4, xihaian_w: 1.3, jimo: 1.3 }, jobs: { jiaodong_city: 1.4, laoshan_w: 1.3, xihaian_core: 1.3 } },
        demand: { lz: 1.15, decayHW: 1.2 }, corridors: [{ a: 'jimo', b: 'chengyang', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的青岛还隔着胶州湾“青黄不接”。未来四十年，你将亲历 2008 奥帆赛、2011 桥隧跨海、2014 西海岸新区、2021 流亭转场胶东国际机场，直到 2027 胶州湾第二海底隧道与环湾大都市圈。',
      modes: [
        ['metro', '地铁', '2000 年尚无地铁。海底跨湾段造价高，但串联东西岸与空港的收益极为可观。'],
        ['bridge', '跨海通道演进', '2011 年胶州湾大桥与海底隧道同日通车，2027 年规划胶州湾第二海底隧道贯通。'],
        ['plane', '机场转场', '2000–2021 年由城阳流亭机场运行；2021 年 8 月关闭并转场至西北角的胶东国际机场，流亭原址 2022 年开放再开发。'],
        ['rail', '铁路演进', '胶济客专(2008)、青荣城际(2014)、济青高铁与青盐铁路(2018)依次落成。'],
      ],
    },
    airport: { closeYear: 2021, runway: [llW(36.256, 120.371), llW(36.280, 120.378)] },
    runways: [
      { a: llW(36.348, 120.080), b: llW(36.378, 120.085), from: 2021.6 },
      { a: llW(36.348, 120.104), b: llW(36.378, 120.109), from: 2021.6 },
    ],
    regions: [
      // 禁建生态、转场老机场与新机场
      { id: 'laoshan_mt', name: '崂山风景区', scenic: true, open: null, woodMin: 0.45, woodIn: ['崂山区'], relief: 260, note: '海上名山，生态禁建' },
      { id: 'airport', name: '流亭机场片区（未来之城）', poly: liuting, open: 2022, plan: 'newtown', note: '2021 年 8 月机场转场关闭，2022 年起释放再开发' },
      { id: 'jiaodong_air', name: '胶东国际机场', poly: jiaodong, open: null, hub: true, lockNote: '4F 级国际机场用地不开发', note: '2021 年 8 月启用，可地下设站接驳' },
      // 第一圈层（2000 开局建成区：东岸老城 + 老黄岛/胶南/胶州/即墨老城区）
      { id: 'shinan_w', name: '市南老城（栈桥·八大关）', streets: ['云南路街道', '中山路街道', '江苏路街道', '八大关街道', '八大峡街道'], open: 2000, plan: 'oldmix' },
      { id: 'shinan_e', name: '市南东部（五四广场·香港中路）', streets: ['湛山街道', '八大湖街道', '金门路街道', '金湖路街道', '香港中路街道', '珠海路街道'], open: 2000, plan: 'cbd' },
      { id: 'shibei', name: '市北主城（台东·四方·浮山后）', district: ['市北区'], open: 2000, plan: 'mix' },
      { id: 'licang', name: '李沧主城（李村·沧口·青岛北站）', district: ['李沧区'], open: 2000, plan: 'mix' },
      { id: 'huangdao_old', name: '黄岛老城·前湾港', streets: ['黄岛街道', '辛安街道'], open: 2000, plan: 'port' },
      { id: 'jiaonan_old', name: '胶南老城（隐珠·珠海）', streets: ['隐珠街道', '珠海街道', '胶南街道'], open: 2000, plan: 'mix' },
      // 第二圈层（2003–2008：崂山金家岭、城阳与西海岸长江路/薛家岛）
      { id: 'laoshan_w', name: '崂山金家岭·石老人', streets: ['金家岭街道', '中韩街道', '沙子口街道'], open: 2003, plan: 'cbd', note: '财富管理金融综合改革试验区' },
      { id: 'xihaian_core', name: '西海岸中心（长江路·唐岛湾·薛家岛）', streets: ['长江路街道', '薛家岛街道'], open: 2004, plan: 'cbd', note: '西海岸核心商住与隧道口门户' },
      { id: 'chengyang', name: '城阳主城（城阳·流亭·夏庄·惜福镇·棘洪滩）', streets: ['城阳街道', '流亭街道', '夏庄街道', '惜福镇街道', '棘洪滩街道'], district: ['城阳区'], open: 2004, plan: 'mix' },
      // 第三圈层（2011–2017：红岛高新、灵山湾与即墨/胶州主城真实街道）
      { id: 'hongdao', name: '红岛·青岛高新区（红岛·河套·上马）', streets: ['红岛街道', '河套街道', '上马街道'], open: 2012, plan: 'newtown', note: '环胶州湾北岸科技新城' },
      { id: 'xihaian_w', name: '灵山湾·古镇口（灵山卫·灵珠山·铁山）', streets: ['灵山卫街道', '灵珠山街道', '铁山街道'], open: 2013, plan: 'newtown', note: '东方影都与海洋科教片区' },
      { id: 'jimo', name: '即墨主城（通济·环秀·潮海·北安·龙山）', streets: ['通济街道', '环秀街道', '潮海街道', '北安街道', '龙山街道', '龙泉街道', '大信街道'], open: 2014, plan: 'mix', note: '2017 年撤市设区，融入青岛北翼' },
      { id: 'jiaozhou', name: '胶州主城·上合示范区（阜安·中云·三里河·九龙）', streets: ['阜安街道', '中云街道', '三里河街道', '九龙街道', '胶北街道'], open: 2016, plan: 'newtown', note: '上合示范区核心承载区' },
      // 第四圈层（2020–2026：胶东临空区、即墨蓝谷与其余真实镇街）
      { id: 'jiaodong_city', name: '胶东临空经济区（胶东·李哥庄·胶莱）', streets: ['胶东街道', '李哥庄镇', '胶莱街道', '胶西街道', '洋河镇'], district: ['胶州市'], open: 2021, plan: 'newtown', note: '依托胶东国际机场崛起的新兴临空城' },
      { id: 'xihaian_n', name: '黄岛北翼（红石崖·王台·宝山）', streets: ['红石崖街道', '王台街道', '宝山镇'], district: ['黄岛区', '青岛西海岸新区'], open: 2022, plan: 'ind', note: '2027 年第二海底隧道直连片区' },
      { id: 'langu', name: '即墨蓝谷·崂山北宅（鳌山卫·温泉·北宅）', streets: ['鳌山卫街道', '温泉街道', '北宅街道', '王哥庄街道', '蓝村街道', '移风店镇'], district: ['即墨区', '崂山区'], open: 2025, plan: 'newtown', note: '海洋科研与北翼宜居片区' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: CM.PLANS || CM.DATA.plans,
    centers: [
      xy(36.065, 120.382, { pop: 38000, jobs: 65000, r: 2.4 }), // 五四广场·香港中路
      xy(36.070, 120.318, { pop: 40000, jobs: 42000, r: 2.3 }), // 中山路·青岛站
      xy(36.084, 120.348, { pop: 45000, jobs: 36000, r: 2.4 }), // 台东·市北
      xy(36.115, 120.368, { pop: 34000, jobs: 28000, r: 2.4 }), // 四方·新都心
      xy(36.105, 120.398, { pop: 36000, jobs: 26000, r: 2.5 }), // 浮山后
      xy(36.156, 120.415, { pop: 34000, jobs: 30000, r: 2.5 }), // 李村商圈
      xy(36.102, 120.468, { pop: 24000, jobs: 34000, r: 2.4 }), // 崂山金家岭
      xy(36.169, 120.374, { pop: 24000, jobs: 20000, r: 2.3 }), // 青岛北站·沧口
      xy(36.307, 120.395, { pop: 24000, jobs: 22000, r: 2.5 }), // 城阳中心
      xy(35.955, 120.185, { pop: 26000, jobs: 30000, r: 2.6 }), // 西海岸长江路·唐岛湾
      xy(36.008, 120.195, { pop: 20000, jobs: 26000, r: 2.4 }), // 黄岛老城·前湾港
      xy(35.885, 120.015, { pop: 22000, jobs: 20000, r: 2.5 }), // 胶南老城
      xy(36.240, 120.165, { pop: 12000, jobs: 15000, r: 2.4 }), // 红岛高新
      xy(36.390, 120.448, { pop: 24000, jobs: 22000, r: 2.5 }), // 即墨主城
      xy(36.285, 120.032, { pop: 22000, jobs: 20000, r: 2.5 }), // 胶州主城
    ],
    rural: { pop: 460, jobs: 110 },
    roadYears: {
      '胶州湾大桥': 2011, '胶州湾隧道': 2011, '胶州湾第二隧道': 2027,
      '东西快速路': 2001, '环湾路': 2008, '跨海大桥高架路': 2011, '辽阳路快速路': 2023, '重庆高架路': 2023,
    },
    railYears: { '胶济客专线': 2008, '青荣城际线': 2014, '济青高速线': 2018, '青盐线': 2018 },
    bridgeYears: { '胶州湾大桥': 2011 }, bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [],
    bgViz: { ferries: [
      { name: '青岛港—黄岛轮渡', piers: ['青岛轮渡', '黄岛轮渡'], n: 2, color: '#f4f1e8', pts: [llW(36.068, 120.298), llW(36.009, 120.220)] },
    ] },
    landmarks: [
      xy(36.063, 120.319, { id: 'qd_zhanqiao', name: '栈桥', w: 400, d: 30, year: 1892, kind: 'traditional', h: 15 }),
      xy(36.063, 120.382, { id: 'qd_wusi', name: '五四广场', w: 280, d: 200, year: 1997, kind: 'memorial', h: 30 }),
      xy(36.054, 120.394, { id: 'qd_sailing', name: '奥帆中心', w: 420, d: 280, year: 2008, kind: 'stadium', h: 35 }),
      xy(36.051, 120.344, { id: 'qd_badaguan', name: '八大关', w: 400, d: 300, year: 1931, kind: 'traditional', h: 18 }),
      xy(36.064, 120.312, { id: 'qd_station', name: '青岛站', w: 280, d: 160, year: 1901, kind: 'rail', h: 30 }),
      xy(36.169, 120.374, { id: 'qd_north', name: '青岛北站', w: 450, d: 320, year: 2014, kind: 'rail', h: 48 }),
      xy(36.240, 120.165, { id: 'qd_hongdao', name: '红岛站', w: 420, d: 280, year: 2023, kind: 'rail', h: 44 }),
      xy(36.063, 120.369, { id: 'qd_haitian', name: '海天中心', w: 160, d: 140, year: 2021, kind: 'skyscraper', h: 369 }),
      xy(35.955, 120.185, { id: 'qd_tangdao', name: '唐岛湾·西海岸中心', w: 260, d: 200, year: 2014, kind: 'skyscraper', h: 240 }),
      xy(35.925, 120.095, { id: 'qd_movie', name: '东方影都', w: 500, d: 340, year: 2018, kind: 'expo', h: 32 }),
      xy(36.067, 120.335, { id: 'qd_ouc', name: '中国海洋大学鱼山校区', w: 550, d: 450, year: 1924, kind: 'campus' }),
      xy(36.073, 120.410, { id: 'qd_qdu', name: '青岛大学', w: 700, d: 550, year: 1985, kind: 'campus' }),
    ],
    facilities: [
      { id: 'qd_liuting', n: '流亭国际机场（旧）', t: 'air', at: llW(36.266, 120.374), rw: [llW(36.256, 120.371), llW(36.280, 120.378)], y1: [2021, 8], pax: [[2000, 0.35], [2008, 1.2], [2019, 3.0], [2021, 2.5]], note: '2021 年 8 月关闭转场至胶东国际机场。' },
      { id: 'qd_jiaodong', n: '青岛胶东国际机场', t: 'air', at: llW(36.365, 120.089), rw: [llW(36.348, 120.080), llW(36.378, 120.085)], y0: [2021, 8], pax: [[2021.7, 3.0], [2025, 4.2], [2035, 6.2]], note: '2021 年 8 月正式启用的 4F 级国际航空枢纽。' },
      { id: 'qd_station', n: '青岛站', t: 'rail', lm: 'qd_station', pax: [[2000, 3.8], [2010, 5.2], [2019, 5.5], [2035, 5.8]] },
      { id: 'qd_north', n: '青岛北站', t: 'rail', lm: 'qd_north', y0: [2014, 1], pax: [[2014.1, 2.2], [2018, 5.5], [2025, 8.2], [2035, 9.5]] },
      { id: 'qd_hongdao', n: '红岛站', t: 'rail', lm: 'qd_hongdao', y0: [2023, 7], pax: [[2023.5, 1.8], [2030, 4.5], [2035, 5.5]] },
      { id: 'qd_jimo_n', n: '即墨北站', t: 'rail', at: llW(36.404, 120.389), y0: [2014, 12], pax: [[2015, 0.6], [2025, 1.4], [2035, 2.0]] },
      { id: 'qd_jz_n', n: '胶州北站', t: 'rail', at: llW(36.396, 120.050), y0: [2018, 12], pax: [[2019, 0.8], [2030, 2.0]] },
      { id: 'qd_ouc', n: '中国海洋大学', t: 'uni', lm: 'qd_ouc', w: 0.025 },
      { id: 'qd_ouc_ls', n: '中国海洋大学崂山校区', t: 'uni', at: llW(36.161, 120.493), y0: 2006, w: 0.024 },
      { id: 'qd_qdu', n: '青岛大学', t: 'uni', lm: 'qd_qdu', w: 0.028 },
      { id: 'qd_upc', n: '中国石油大学(华东)', t: 'uni', at: llW(35.943, 120.175), y0: 2004, w: 0.026 },
      { id: 'qd_qdfy', n: '青大附院', t: 'hosp', at: llW(36.068, 120.323), w: 0.06 },
      { id: 'qd_municipal', n: '青岛市市立医院', t: 'hosp', at: llW(36.071, 120.388), w: 0.05 },
      { id: 'qd_taidong', n: '台东商圈', t: 'shop', at: llW(36.083, 120.347), w: 0.055 },
      { id: 'qd_hkrd', n: '香港中路·万象城', t: 'shop', at: llW(36.066, 120.376), w: 0.06 },
      { id: 'qd_licun', n: '李村商圈', t: 'shop', at: llW(36.156, 120.415), w: 0.045 },
      { id: 'qd_jjl', n: '金家岭金融区', t: 'cbd', at: llW(36.102, 120.468), y0: 2012, w: [[2012, 0.008], [2025, 0.03]] },
      { id: 'qd_xh_cbd', n: '西海岸长江路商圈', t: 'cbd', lm: 'qd_tangdao', y0: 2005, w: [[2005, 0.008], [2025, 0.028]] },
      { id: 'qd_movie', n: '东方影都', t: 'venue', lm: 'qd_movie', y0: 2018, w: 0.018 },
      { id: 'qd_zhanqiao', n: '栈桥', t: 'scenic', lm: 'qd_zhanqiao', w: 0.032 },
      { id: 'qd_badaguan', n: '八大关', t: 'scenic', lm: 'qd_badaguan', w: 0.025 },
      { id: 'qd_sailing', n: '奥帆中心', t: 'stadium', lm: 'qd_sailing', w: [[2008, 0.015], [2008.6, 0.04], [2008.75, 0.022]] },
    ],
    districtLabels: [
      ['市南', ...llW(36.066, 120.365)],
      ['市北', ...llW(36.098, 120.365)],
      ['李沧', ...llW(36.158, 120.415)],
      ['崂山', ...llW(36.105, 120.470)],
      ['城阳', ...llW(36.307, 120.395)],
      ['西海岸新区', ...llW(35.955, 120.180)],
      ['即墨', ...llW(36.390, 120.448)],
      ['胶州', ...llW(36.285, 120.032)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的青岛', desc: '胶州湾将东岸主城与西岸黄岛隔开，五四广场与香港中路正在成长为新的城市中心，尚无地铁。' },
      { y: 2008, m: 8, tag: '史实', title: '2008 奥帆赛开幕', desc: '第 29 届奥运会帆船比赛在浮山湾奥帆中心举行。', fx: { demand: { lz: 1.2, months: 1 } }, task: { id: 'qd-e1', type: 'facShare', fac: 'qd_sailing', target: 0.12, months: 48, rewardMonths: 1, title: '奥帆中心客流接驳', desc: '让前往奥帆中心的游客与市民至少 12% 乘坐地铁。' } },
      { y: 2011, m: 6, tag: '史实', title: '胶州湾大桥与海底隧道通车', desc: '跨海大桥与海底隧道同日通车，东西岸车程缩短至十余分钟。', fx: { grow: { region: 'xihaian_core', pop: 1.5, jobs: 1.5, years: 8 } } },
      { y: 2014, m: 6, tag: '史实', title: '青岛西海岸新区获批', desc: '国务院批复设立国家级青岛西海岸新区，灵山湾与唐岛湾加速开发。', fx: { grow: { region: 'xihaian_w', pop: 1.7, jobs: 1.7, years: 10 } } },
      { y: 2018, m: 12, tag: '史实', title: '济青高铁与青盐铁路通车', desc: '青岛接入全国高速铁路网，北岸与西岸联系更加紧密。' },
      { y: 2021, m: 8, tag: '史实', title: '流亭机场关闭 · 胶东国际机场转场启用', desc: '青岛迎来 4F 级新门户胶东国际机场，流亭旧址释放为“未来之城”开发用地。', fx: { grow: { region: 'jiaodong_city', pop: 1.8, jobs: 2.0, years: 10 } } },
      { y: 2027, m: 10, tag: '规划', title: '胶州湾第二海底隧道通车', desc: '规划展望：世界最长海底公路隧道贯通黄岛北岸与东岸主城，环湾交通全面提速。', fx: { grow: { region: 'xihaian_n', pop: 1.7, jobs: 1.7, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合青岛奥帆赛、跨海桥隧、机场转场与第二海底隧道规划设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#0066B3', '#E60027', '#009E60', '#F39200', '#7E3F98', '#00A1DE', '#D81E5B', '#48A9A6'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'qd', name: '青岛', title: '青岛 · 2000', sub: '真实地理 · 66×60 km 环湾都市圈 · 含机场转场',
    desc: '从 2000 年环胶州湾港城起步，涵盖东岸主城、西海岸、红岛、即墨与胶州，亲历 2008 奥帆赛、2011 桥隧跨海、2021 流亭转场胶东机场与 2027 第二海底隧道。',
    facts: [['范围', '66 km × 60 km'], ['起始', '2000 年'], ['人口', '450 → 960 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'qd-2000',
    region: '胶东半岛', tagline: '山海环湾、流亭转场胶东，编织胶州湾大都市圈', difficulty: 3, tags: ['无地铁开局', '跨海', '机场转场', '未来展望'],
    intro: '2000 年的青岛被胶州湾分成东西北三岸。四十年间，你将应对奥帆赛、跨海桥隧、西海岸国家级新区、流亭转场胶东国际机场以及 2027 第二海底隧道带来的格局巨变。',
    features: [['bridge', '双海底隧道与跨海大桥', '2011 跨海桥隧与 2027 第二海底隧道按年份通车'], ['plane', '流亭 → 胶东转场', '2021 年旧机场关闭并开放再开发，新机场启用双跑道'], ['mountain', '环湾三岸大格局', '东岸、西海岸、红岛、即墨、胶州全纳入']],
    highlights: [[2008, '奥帆赛'], [2011, '胶州湾桥隧'], [2014, '西海岸新区'], [2021, '胶东机场转场'], [2027, '第二海底隧道(规划)']],
    geo: G, data: data,
    econ: { devOffset: -3, money: 1 },
    cfg: {
      W: 264, H: 240, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 4.5e6], [2005, 5.2e6], [2010, 6.1e6], [2015, 7.0e6], [2020, 8.1e6], [2025, 8.6e6], [2035, 9.3e6], [2050, 9.8e6], [2300, 10.1e6]], histEnd: 2025, jobsRatio: [[2000, 0.47], [2010, 0.51], [2020, 0.54], [2035, 0.55], [2050, 0.55]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 33000, surface: 7500, elevated: 13500 },
        riverPerKm: { underground: 52000, surface: 34000, elevated: 34000 },
        hillPerKm: 13000, protectedPerKm: 8000,
        station: { underground: { S: 16500, M: 27000, L: 41000 }, elevated: { S: 8000, M: 12000, L: 18000 }, surface: { S: 5000, M: 8000, L: 12000 } },
        demolishPerCell: 40000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0012, stationDaily: { S: 2, M: 3.4, L: 6 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 450000, grantBase: [[2000, 22000], [2005, 42000], [2010, 82000], [2015, 120000], [2020, 148000], [2030, 185000], [2050, 215000]], debtLimit: -280000, rewardScale: 1.3 }),
      macro: {
        area: '青岛环胶州湾大都市圈（东岸、西海岸、红岛、即墨与胶州）', region: '中国内地',
        gdp0: 10500000, revRatio: [[2000, 0.12], [2010, 0.16], [2020, 0.17], [2040, 0.16]], revElastic: 1.5,
        prod: [[2000, 0.095], [2005, 0.105], [2010, 0.095], [2014, 0.075], [2018, 0.06], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.65, fin: 0.45, ind: 0.55, tour: 0.65, prop: 0.55 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.85 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.3 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.7 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.1, desc: '基建投资加速青岛跨海桥隧与环湾轨道交通筹备。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(36.075, 120.365)[0], cy: llW(36.075, 120.365)[1], zoom: 14 },
  });
})(window.CM);
