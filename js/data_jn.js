'use strict';
// 济南 · 2000–2040 场景（v2 都市圈扩图版：64 km × 52 km）。地理来自 OpenStreetMap（geo_jn.js），坐标单位为格（250 m）。
(function (CM) {
  const G = CM.GEOS && CM.GEOS.jn; if (!G) return;
  const P = G.proj;
  const llW = function (lat, lon) { return [+((lon - P.lon0) * P.kx).toFixed(2), +((P.lat0 - lat) * P.ky).toFixed(2)]; };
  const xy = function (lat, lon, o) { const p = llW(lat, lon); return Object.assign({ x: p[0], y: p[1] }, o); };
  const anchor = function (name, lat, lon, r) { const p = llW(lat, lon); return { name: name, x: p[0], y: p[1], r: r }; };

  const PLANS = CM.PLANS = {
    oldmix: { RES: 0.5, MIX: 0.35, COM: 0.1, INST: 0.05 },
    cbd: { COM: 0.7, MIX: 0.2, RES: 0.1 },
    mix: { RES: 0.45, MIX: 0.25, COM: 0.1, INST: 0.12, IND: 0.08 },
    res: { RES: 0.7, MIX: 0.15, COM: 0.05, INST: 0.05, IND: 0.05 },
    resind: { RES: 0.45, IND: 0.35, MIX: 0.1, COM: 0.05, INST: 0.05 },
    port: { IND: 0.45, RES: 0.35, MIX: 0.15, COM: 0.05 },
    ind: { IND: 0.6, RES: 0.25, MIX: 0.1, COM: 0.05 },
    campus: { INST: 0.6, RES: 0.25, MIX: 0.1, COM: 0.05 },
    expo: { COM: 0.45, MIX: 0.25, RES: 0.3 },
    newtown: { RES: 0.45, MIX: 0.3, COM: 0.2, INST: 0.05 },
  };

  // 遥墙国际机场范围（含二期扩建东跑道用地）
  const yaoqiang = [llW(36.880, 117.194), llW(36.880, 117.246), llW(36.835, 117.246), llW(36.835, 117.194)];
  // 泉水核心保护区（大明湖—趵突泉—黑虎泉明府城）
  const springCore = [llW(36.682, 117.008), llW(36.682, 117.036), llW(36.656, 117.036), llW(36.656, 117.008)];
  // 千佛山风景区
  const qianfoshan = [llW(36.647, 117.018), llW(36.647, 117.048), llW(36.625, 117.048), llW(36.625, 117.018)];

  const data = {
    traits: [
      { use: 'finance', flavor: 'cn', text: '参照中国内地地铁财政投资与 PPP 特许经营制度', why: '中国内地城市轨道交通以地方财政资本金为主，结合政策性贷款与特许经营。' },
      { use: 'conserve', star: true, icon: 'wave', label: '泉水保护区', level: 'heavy', regions: ['oldcity'],
        text: '明府城与四大泉群地下岩溶水系敏感，穿行老城须深埋绕泉，地下掘进与设站造价大幅提高',
        why: '济南“保泉”是地铁规划的头等难题，前期多条线路因避让趵突泉、黑虎泉脉而反复论证。' },
      { use: 'crossing', star: true, icon: 'bridge', label: '北跨黄河',
        text: '黄河悬河横亘主城以北，跨河桥隧造价高昂；随着 2020 年代起步区崛起，过河通道成为大动脉',
        why: '济南长期受南山北河夹击呈东西带状，跨黄河桥隧与轨道线是走向“黄河时代”的关键。' },
      { use: 'newDistrict', star: true, icon: 'building', label: '东强西兴·北起南控',
        text: '从 2000 年主城老区出发，奥体高新、长清大学城、西客站、起步区与章丘西翼按年代依次生长',
        why: '济南先后经历“东拓西进”与“北跨起步区”两轮空间大扩张，城镇化圈层清晰。' },
      { use: 'scenic', label: '南部山区与千佛山',
        text: '千佛山与南部山区是泉水补给源地，生态禁建，线路只能绕行或深埋穿越',
        why: '济南长期执行“南控”生态保护政策。' },
      { use: 'megaEvent', label: '第十一届全运会', level: 'mid',
        bid: { y: 2005, m: 10, title: '山东获第十一届全运会主办权', desc: '全运会主赛区落户济南，奥体中心与经十东路片区加快建设。' },
        open: [2009, 10], fac: 'jn_olympic',
        text: '2009 年第十一届全运会在奥体中心举办，带动东部新城起飞并带来赛事客流高峰',
        why: '2009 年 10 月第十一届全运会在济南奥体中心开幕。' },
      { use: 'foresight', id: 'jn_cbd_fs', label: '抢先布局中央商务区', level: 'mid',
        at: 'jn_cbd', ym: [2015, 6], before: 2014, r: 6, region: 'aoti',
        title: '济南中央商务区启动',
        hit: '中央商务区破土动工前地铁已提前通车，总部企业加速集聚。',
        miss: '中央商务区启动时周边尚无地铁，经十路与工业南路高峰拥堵加剧。',
        text: '在 2014 年前把地铁修到奥体西侧的中央商务区一带，可提前锁定总部办公增长红利',
        why: '济南中央商务区于 2015 年全面启动。' },
    ],
    city: '济南', riverName: '黄河', hsrYear: 2011,
    stages: [[2005, '老城保泉时代'], [2011, '全运东拓时代'], [2018, '米字高铁时代'], [2025, '北跨起步时代']], stageLast: '都市圈未来展望',
    eras: [
      { id: 'jn-e1', from: 2000, name: '老城保泉时代', tag: '史实',
        summary: '史实：南有泰山余脉、北有黄河，建成区集中在二环以内；泉城路、大观园和洪家楼拥挤不堪，黄河北岸与东西两翼仍是农田。',
        grow: { pop: { oldcity: 0.7, lixia_e: 1.15, shizhong: 1.1, huaiyin: 1.15, tianqiao_s: 1.15, gaoxin: 1.4 }, jobs: { oldcity: 0.9, lixia_e: 1.3, gaoxin: 1.6 } },
        demand: { hw: 1, sh: 1 }, corridors: [{ a: 'huaiyin', b: 'oldcity', f: 1.2 }, { a: 'lixia_e', b: 'oldcity', f: 1.2 }] },
      { id: 'jn-e2', from: 2006, name: '全运东拓时代', tag: '史实',
        summary: '史实：2009 年第十一届全运会在奥体中心开幕，经十东路、高新区与奥体文博片区迅速崛起；长清大学城迎来十余所高校入驻，高架快速路成网。',
        grow: { pop: { aoti: 1.8, gaoxin: 1.7, changqing_uni: 1.6, shizhong_s: 1.5, oldcity: 0.65 }, jobs: { aoti: 1.9, gaoxin: 1.9, oldcity: 0.85 } },
        relocate: { pop: { oldcity: 0.0004 } },
        demand: { sh: 1.05, lz: 1.06 }, corridors: [{ a: 'aoti', b: 'oldcity', f: 1.25 }, { a: 'gaoxin', b: 'oldcity', f: 1.2 }],
        goals: [{ id: 'jn-g1', type: 'connect', months: 48, reward: 40000, title: '经十路东西大动脉', desc: '东部奥体中心与高新区快速成形，经十路拥堵日甚。用地铁串联泉城广场、奥体中心与高新区。',
          anchors: [anchor('泉城广场', 36.661, 117.021, 3.5), anchor('奥体中心', 36.655, 117.116, 4), anchor('高新区', 36.678, 117.136, 4)] }] },
      { id: 'jn-e3', from: 2011, name: '米字高铁时代', tag: '史实',
        summary: '史实：2011 年京沪高铁济南西站启用，2015 年中央商务区启动，2018 年济青高铁济南东站通车；东西两翼唐冶、西客站与华山新城全面铺开。',
        grow: { pop: { xikezhan: 1.8, tangye: 1.7, huashan_e: 1.6, aoti: 1.5, gaoxin: 1.35, oldcity: 0.6 }, jobs: { aoti: 2.2, xikezhan: 1.6, gaoxin: 1.5, huashan_e: 1.5, oldcity: 0.85 } },
        relocate: { pop: { oldcity: 0.0004 }, jobs: { oldcity: 0.0002 } },
        demand: { sh: 1.08, decayHW: 1.12, hub: 1.14 },
        corridors: [{ a: 'xikezhan', b: 'oldcity', f: 1.25 }, { a: 'aoti', b: 'tangye', f: 1.2 }, { a: 'huashan_e', b: 'aoti', f: 1.2 }],
        goals: [{ id: 'jn-g2', type: 'connect', months: 48, reward: 48000, title: '三高铁站大串联', desc: '京沪高铁与济青高铁让济南跃升区域枢纽。用地铁连接济南西站、济南站与济南东站。',
          anchors: [anchor('济南西站', 36.669, 116.891, 4), anchor('济南站', 36.671, 116.991, 3.5), anchor('济南东站', 36.734, 117.145, 4)] }] },
      { id: 'jn-e4', from: 2019, name: '北跨起步时代', tag: '史实',
        summary: '史实：2021 年国家级新旧动能转换起步区获批，济泺路穿黄隧道、凤凰大桥、齐鲁大桥陆续通车，济莱与济郑高铁建成，城市加速跨河向北与向东融城。',
        grow: { pop: { qibuqu_core: 2.0, suncun: 1.5, zhangqiu_w: 1.5, tangye: 1.35, oldcity: 0.65 }, jobs: { qibuqu_core: 2.2, aoti: 1.5, suncun: 1.5, gaoxin: 1.35 } },
        demand: { lz: 1.1, decayHW: 1.15 },
        corridors: [{ a: 'qibuqu_core', b: 'tianqiao_s', f: 1.25 }, { a: 'zhangqiu_w', b: 'gaoxin', f: 1.2 }],
        goals: [{ id: 'jn-g3', type: 'connect', months: 48, reward: 55000, title: '跨过黄河进起步区', desc: '黄河北岸起步区大桥组团加速成形。把地铁跨过黄河延伸到起步区，与大明湖主城相连。',
          anchors: [anchor('大明湖', 36.674, 117.024, 3.5), anchor('黄河泺口', 36.730, 116.998, 4), anchor('起步区大桥组团', 36.785, 117.038, 5)] }] },
      { id: 'jn-e5', from: 2026, name: '空港与都市圈展望', tag: '规划',
        summary: '规划展望：2026–2030 年济滨高铁、济枣高铁与遥墙国际机场二期（T2 航站楼与第二跑道）相继投用，黄岗路穿黄隧道通车；起步区二期、临空经济区与章丘西翼全面融入主城半小时通勤圈。',
        grow: { pop: { qibuqu_n: 1.9, airport_city: 1.8, zhangqiu_w: 1.7, qibuqu_core: 1.6, oldcity: 0.7 }, jobs: { qibuqu_core: 1.9, airport_city: 2.0, zhangqiu_w: 1.6, aoti: 1.35 } },
        demand: { lz: 1.12, decayHW: 1.18, hub: 1.18 },
        corridors: [{ a: 'airport_city', b: 'huashan_e', f: 1.25 }, { a: 'qibuqu_n', b: 'qibuqu_core', f: 1.2 }, { a: 'zhangqiu_w', b: 'suncun', f: 1.2 }],
        goals: [{ id: 'jn-g4', type: 'connect', months: 60, reward: 65000, title: '空铁联运与章丘快线', desc: '遥墙机场二期启用、章丘加速融城。用轨道快线连接济南东站、遥墙国际机场与章丘绣源河新城。',
          anchors: [anchor('济南东站', 36.734, 117.145, 4), anchor('遥墙国际机场', 36.857, 117.216, 4.5), anchor('章丘圣井·绣源河', 36.705, 117.420, 5)] }] },
      { id: 'jn-e6', from: 2036, name: '模拟远景', tag: '模拟',
        summary: '模拟：2036 年后按模型推演，济南都市圈北联济阳、东融章丘、西接长清齐河，形成多中心网络化大都市。',
        grow: { pop: { qibuqu_n: 1.4, airport_city: 1.4, zhangqiu_w: 1.35, jiyang: 1.4, oldcity: 0.75 }, jobs: { qibuqu_core: 1.4, airport_city: 1.5, aoti: 1.25 } },
        demand: { lz: 1.15, decayHW: 1.2 }, corridors: [{ a: 'jiyang', b: 'qibuqu_core', f: 1.2 }] },
    ],
    briefing: {
      lead: '2000 年的济南建成区还紧紧缩在南山与黄河之间的狭长地带。未来四十年间，这座城市将经历全运东拓、京沪/济青米字高铁、跨黄河起步区、遥墙机场二期与东融章丘的波澜壮阔扩张。',
      modes: [
        ['metro', '地铁', '2000 年尚无地铁。老城保泉成本高，外围新城和市域快线可灵活采用高架与地面。'],
        ['bridge', '跨黄河通道', '2000 年跨河只有老黄河大桥；建邦大桥(2010)、济泺路隧道(2021)、凤凰大桥(2022)、齐鲁大桥(2024)与黄岗路隧道(2027)将按年份陆续建成。'],
        ['rail', '铁路演进', '开局仅有京沪、胶济普速线；胶济客专(2008)、京沪高铁(2011)、石济(2017)、济青(2018)、济莱(2022)、济郑(2023)及规划济滨(2026)/济枣(2027)将随年代铺开。'],
        ['plane', '遥墙机场', '1992 年启用单跑道；2027 年二期 T2 航站楼与第二跑道投用，客流大幅跃升。'],
      ],
    },
    airport: null,
    runways: [
      { a: llW(36.842, 117.213), b: llW(36.872, 117.219), from: 1992 },
      { a: llW(36.842, 117.232), b: llW(36.875, 117.238), from: 2027.5 },
    ],
    regions: [
      // 禁建生态与机场枢纽
      { id: 'qianfoshan', name: '千佛山风景区', scenic: true, open: null, geo: { park: '千佛山景区' }, relief: 140, note: '千佛山山体，不能开发' },
      { id: 'huashan_peak', name: '华山（华不注山）', scenic: true, open: null, poly: [llW(36.7312, 117.0610), llW(36.7315, 117.0662), llW(36.7262, 117.0672), llW(36.7255, 117.0612)], relief: 150, note: '华不注山孤峰山体，不能开发' },
      { id: 'nanshan', name: '南部山区', scenic: true, open: null, district: ['南部山区'], streets: ['西营街道', '柳埠街道', '仲宫街道'], relief: 170, note: '泉水补给生态保护区，不能开发' },
      { id: 'airport', name: '遥墙国际机场', poly: yaoqiang, open: null, hub: true, lockNote: '民用机场照常运营，用地不开发', note: '2027 年二期扩建为双跑道枢纽，可地下设站' },
      // 第一圈层（2000 开局建成区：老城核心 + 老卫星城核心）
      { id: 'oldcity', name: '明府城·泉水核心区', streets: ['泉城路街道', '大明湖街道', '趵突泉街道'], open: 2000, plan: 'oldmix', note: '四大泉群核心区，保泉限挖' },
      { id: 'shizhong', name: '市中老城（大观园·英雄山）', streets: ['大观园街道', '魏家庄街道', '泺源街道', '杆石桥街道', '四里村街道', '六里山街道', '七里山街道', '二七新村街道', '王官庄街道', '舜玉路街道', '舜耕街道'], open: 2000, plan: 'oldmix' },
      { id: 'lixia_e', name: '历下主城（山大·解放路·燕山）', streets: ['东关街道', '建新街道', '千佛山街道', '文东街道', '解放路街道', '燕山街道', '甸柳街道'], open: 2000, plan: 'mix' },
      { id: 'huaiyin', name: '槐荫老城（西市场·振兴街）', streets: ['青年公园街道', '振兴街街道', '五里沟街道', '西市场街道', '营市街街道', '南辛庄街道', '段店北路街道', '道德街街道', '中大槐树街道'], open: 2000, plan: 'mix' },
      { id: 'tianqiao_s', name: '天桥主城（北园·无影山·泺口）', streets: ['纬北路街道', '天桥东街街道', '官扎营街道', '北坦街道', '制锦市街道', '无影山街道', '工人新村南村街道', '工人新村北村街道', '北园街道', '药山街道', '宝华街街道', '堤口路街道', '泺口街道'], open: 2000, plan: 'resind' },
      { id: 'hongjialou', name: '历城主城（洪家楼·全福）', streets: ['山大路街道', '洪家楼街道', '东风街道', '全福街道'], open: 2000, plan: 'mix' },
      { id: 'changqing_old', name: '长清老城（文昌）', streets: ['文昌街道'], open: 2000, plan: 'mix' },
      { id: 'jiyang', name: '济阳城区（济阳·济北）', streets: ['济阳街道', '济北街道'], open: 2020, plan: 'mix' },
      // 第二圈层（2003–2008：全运东拓、高新与大学城）
      { id: 'gaoxin', name: '高新区·汉峪', streets: ['舜华路街道'], open: 2003, plan: 'cbd', note: '济南高新科技与软件总部集聚区' },
      { id: 'aoti', name: '奥体文博·中央商务区', streets: ['姚家街道', '智远街道', '龙洞街道'], open: 2004, plan: 'cbd', note: '2009 年全运会主赛区，2015 年起建设中央商务区' },
      { id: 'changqing_uni', name: '长清大学城（崮云湖）', streets: ['崮云湖街道'], open: 2005, plan: 'campus', note: '十余所高校汇聚的西部大学城' },
      { id: 'shizhong_s', name: '市中南（领秀城·兴隆）', streets: ['十六里河街道', '兴隆街道', '七贤街道', '白马山街道'], open: 2006, plan: 'res' },
      // 第三圈层（2009–2016：西客站、唐冶、华山与东站片区）
      { id: 'xikezhan', name: '西客站·腊山新城', streets: ['兴福街道', '腊山街道', '张庄路街道', '匡山街道'], open: 2009, plan: 'newtown', note: '2011 年京沪高铁济南西站带动西部崛起' },
      { id: 'tangye', name: '唐冶·港沟新城', streets: ['唐冶街道', '港沟街道', '彩石街道'], open: 2010, plan: 'newtown', growK: [2.2, 2.3] },
      { id: 'huashan_e', name: '华山·济南东站片区', streets: ['华山街道', '王舍人街道', '荷花路街道', '鲍山街道'], open: 2012, plan: 'newtown', growK: [1.9, 2.0], note: '2018 年济青高铁济南东站启用' },
      { id: 'suncun', name: '孙村·临港产业区', streets: ['孙村街道', '巨野河街道', '郭店街道', '董家街道'], open: 2014, plan: 'ind', growK: [2.2, 2.5] },
      // 第四圈层（2018–2024：北跨起步区一期与章丘西融城）
      { id: 'qibuqu_core', name: '起步区核心（大桥·崔寨）', streets: ['大桥街道', '崔寨街道'], open: 2019, plan: 'newtown', note: '2021 年获批国家级起步区，跨黄桥隧密集落地' },
      { id: 'zhangqiu_w', name: '章丘西·圣井绣源河', streets: ['圣井街道', '龙山街道', '枣园街道'], open: 2018, plan: 'newtown', note: '经十东路东延带动章丘加速融入主城' },
      { id: 'west_eco', name: '美里湖·玉清湖·平安', streets: ['美里湖街道', '玉清湖街道', '吴家堡街道', '党家街道', '陡沟街道', '平安街道'], open: 2021, plan: 'res' },
      // 第五圈层（2026–2032 未来展望：空港新城与起步区二期）
      { id: 'airport_city', name: '遥墙空港新城', streets: ['遥墙街道', '临港街道', '唐王街道'], open: 2026, plan: 'newtown', note: '规划展望：2027 年机场二期投用带动临空经济腾飞' },
      { id: 'qibuqu_n', name: '起步区北翼（桑梓店·孙耿·太平）', streets: ['桑梓店街道', '孙耿街道', '太平街道', '回河街道'], district: ['济南新旧动能转换起步区', '济阳区'], open: 2026, plan: 'newtown', note: '黄河北岸产城融合拓展区' },
      { id: 'zhangqiu_outer', name: '章丘区其余镇街', district: ['章丘区'], open: 2026, plan: 'res' },
      { id: 'qihe_eco', name: '齐河县·禹城市', district: ['齐河县', '禹城市'], open: 2028, plan: 'res', note: '济齐同城化跨河示范区' },
    ],
    defaultRegion: { id: 'outer', name: '市界周边地区', open: 2028, plan: 'res' },
    plans: PLANS,
    centers: [
      xy(36.665, 117.022, { pop: 44000, jobs: 62000, r: 2.5 }), // 泉城路·大明湖
      xy(36.663, 116.993, { pop: 38000, jobs: 40000, r: 2.3 }), // 大观园·济南站
      xy(36.685, 117.062, { pop: 34000, jobs: 28000, r: 2.4 }), // 洪家楼·山大
      xy(36.690, 117.015, { pop: 32000, jobs: 22000, r: 2.4 }), // 北园·天桥
      xy(36.655, 117.055, { pop: 30000, jobs: 26000, r: 2.3 }), // 燕山·文东
      xy(36.664, 116.952, { pop: 28000, jobs: 20000, r: 2.4 }), // 槐荫西市场·段店
      xy(36.668, 117.132, { pop: 18000, jobs: 28000, r: 2.5 }), // 高新区·汉峪
      xy(36.655, 117.116, { pop: 16000, jobs: 26000, r: 2.3 }), // 奥体·CBD
      xy(36.669, 116.891, { pop: 14000, jobs: 14000, r: 2.4 }), // 济南西站
      xy(36.615, 117.010, { pop: 20000, jobs: 12000, r: 2.3 }), // 领秀城·南城
      xy(36.680, 117.175, { pop: 18000, jobs: 15000, r: 2.3 }), // 雪山·鲍山
      xy(36.685, 117.225, { pop: 24000, jobs: 22000, r: 2.6 }), // 唐冶新城
      xy(36.690, 117.298, { pop: 22000, jobs: 30000, r: 2.6 }), // 孙村·高新东区
      xy(36.737, 117.152, { pop: 16000, jobs: 18000, r: 2.4 }), // 华山·济南东站
      xy(36.545, 116.830, { pop: 16000, jobs: 12000, r: 2.4 }), // 长清大学城
      xy(36.558, 116.775, { pop: 28000, jobs: 22000, r: 2.6 }), // 长清老城（文昌）
      xy(36.705, 117.420, { pop: 18000, jobs: 16000, r: 2.4 }), // 章丘圣井·绣源河
      xy(36.945, 117.175, { pop: 16000, jobs: 13000, r: 2.2 }), // 济阳城区
      xy(36.820, 117.115, { pop: 12000, jobs: 14000, r: 2.4 }), // 起步区崔寨·会展中心
    ],
    rural: { pop: 480, jobs: 110 },
    roadYears: {
      '济南黄河大桥': 1982, '建邦黄河大桥': 2010, '济南黄河济泺路隧道': 2021, '济南黄河凤凰大桥': 2022, '齐鲁黄河大桥': 2024, '济南黄河大桥新桥': 2024, '黄岗路穿黄隧道': 2027,
      '顺河高架路': 1998, '北园高架路': 2007, '二环东高架路': 2009, '二环西高架路': 2013, '二环南高架路': 2015, '工业北路高架': 2017,
    },
    railYears: {
      '胶济客专线': 2008, '京沪高铁': 2011, '石济客专线': 2017, '济青高速线': 2018,
      '济莱高速线': 2022, '济郑高速线': 2023, '济滨高速线': 2026, '济枣高速线': 2027,
    },
    bridgeYears: { '建邦黄河大桥': 2010, '凤凰大桥': 2022, '齐鲁黄河大桥': 2024 },
    bridgeDefaultYear: 2000, roadsAtStart: true, linkRoadYears: true, simRoads: [], bgViz: {},
    landmarks: [
      xy(36.660568, 117.009481, { id: 'jn_baotu', name: '趵突泉', w: 220, d: 180, year: 1000, kind: 'traditional', h: 16 }),
      xy(36.674803, 117.025931, { id: 'jn_daming', name: '大明湖·超然楼', w: 120, d: 100, year: 1300, kind: 'tower', style: 'chaoran', h: 52 }),
      xy(36.662745, 117.027734, { id: 'jn_jfg', name: '解放阁', w: 100, d: 90, year: 1965, kind: 'tower', h: 35 }),
      xy(36.661141, 117.015368, { id: 'jn_qcgc', name: '泉城广场·泉标', w: 380, d: 200, year: 1999, kind: 'memorial', style: 'quanbiao', h: 38 }),
      xy(36.638379, 117.031106, { id: 'jn_qfs', name: '千佛山', w: 320, d: 240, year: 586, kind: 'temple', h: 38 }),
      xy(36.725444, 117.063876, { id: 'jn_huayang', name: '华山·华阳宫', w: 180, d: 140, year: 1000, kind: 'temple', h: 24 }),
      xy(36.685766, 117.060001, { id: 'jn_hjl_church', name: '洪家楼耶稣圣心主教座堂', w: 130, d: 110, year: 1905, kind: 'church', style: 'hongjialou', h: 58 }),
      xy(36.671300, 116.990600, { id: 'jn_station', name: '济南站', w: 300, d: 160, year: 1904, kind: 'rail', h: 28 }),
      xy(36.669700, 116.890600, { id: 'jn_west', name: '济南西站', w: 460, d: 340, year: 2011, kind: 'rail', h: 48 }),
      xy(36.737500, 117.152000, { id: 'jn_east', name: '济南东站', w: 440, d: 320, year: 2018, kind: 'rail', h: 46 }),
      xy(36.656506, 117.113996, { id: 'jn_olympic', name: '济南奥体中心（东荷西柳）', w: 920, d: 460, year: 2009, kind: 'stadium', style: 'donghexiliu', h: 64 }),
      xy(36.651801, 117.113972, { id: 'jn_longao', name: '龙奥大厦', w: 420, d: 240, year: 2009, kind: 'palace', style: 'longao', h: 62 }),
      xy(36.658102, 117.089488, { id: 'jn_museum', name: '山东博物馆', w: 280, d: 220, year: 2010, kind: 'box', style: 'sd_museum', h: 44 }),
      xy(36.672192, 117.127604, { id: 'jn_qilu_soft', name: '齐鲁软件园', w: 500, d: 500, year: 2001, kind: 'cluster', style: 'qilusoft', h: 52 }),
      xy(36.669576, 117.097815, { id: 'jn_cbd', name: '绿地山东国际金融中心', w: 140, d: 140, year: 2019, kind: 'skyscraper', style: 'sd_ifc', h: 428 }),
      xy(36.657833, 117.093408, { id: 'jn_cbd_crc', name: '济南华润大厦', w: 120, d: 120, year: 2020, kind: 'skyscraper', style: 'taipei101', h: 259 }),
      xy(36.660637, 117.099969, { id: 'jn_cbd_chinalife', name: '济南国寿大厦', w: 115, d: 115, year: 2020, kind: 'skyscraper', h: 200 }),
      xy(36.660739, 117.105970, { id: 'jn_cbd_gold', name: '黄金时代广场', w: 115, d: 115, year: 2018, kind: 'skyscraper', h: 216 }),
      xy(36.659654, 117.142246, { id: 'jn_yunding', name: '汉峪金谷·云鼎大厦', w: 135, d: 135, year: 2020, kind: 'skyscraper', style: 'swfc', h: 339 }),
      xy(36.663180, 117.002589, { id: 'jn_lvdizx', name: '济南绿地中心', w: 130, d: 120, year: 2015, kind: 'skyscraper', style: 'lvdi', h: 303 }),
      xy(36.829500, 117.131500, { id: 'jn_hh_expo', name: '黄河国际会展中心', w: 680, d: 300, year: 2024, kind: 'expo', h: 34 }),
      xy(36.676049, 117.054291, { id: 'jn_sdu', name: '山东大学中心校区', w: 800, d: 650, year: 1958, kind: 'campus' }),
      xy(36.676375, 117.054590, { id: 'jn_sdu_zhixin', name: '山东大学·知新楼', w: 220, d: 100, year: 2010, kind: 'skyscraper', style: 'zhixin', h: 112 }),
      xy(36.651000, 117.044000, { id: 'jn_sdnu', name: '山东师范大学', w: 600, d: 500, year: 1950, kind: 'campus' }),
    ],
    facilities: [
      { id: 'jn_airport', n: '遥墙国际机场', t: 'air', at: llW(36.857, 117.216), rw: [llW(36.842, 117.213), llW(36.872, 117.219)], pax: [[2000, 0.25], [2005, 0.5], [2010, 1.0], [2019, 2.2], [2027, 4.0], [2035, 5.5]], note: '2027 年二期 T2 航站楼与第二跑道启用。' },
      { id: 'jn_station', n: '济南站', t: 'rail', lm: 'jn_station', pax: [[2000, 4.2], [2010, 5.5], [2019, 5.2], [2035, 5.5]] },
      { id: 'jn_west', n: '济南西站', t: 'rail', lm: 'jn_west', y0: [2011, 6], pax: [[2011.5, 2.5], [2015, 5.5], [2019, 8.0], [2035, 10.0]] },
      { id: 'jn_east', n: '济南东站', t: 'rail', lm: 'jn_east', y0: [2018, 12], pax: [[2019, 2.5], [2025, 5.2], [2035, 8.0]] },
      { id: 'jn_daming_st', n: '大明湖站', t: 'rail', at: llW(36.681, 117.022), pax: [[2000, 0.8], [2015, 1.2], [2035, 1.4]] },
      { id: 'jn_sdu', n: '山东大学', t: 'uni', lm: 'jn_sdu', w: 0.035 },
      { id: 'jn_sdnu', n: '山东师范大学', t: 'uni', lm: 'jn_sdnu', w: 0.02 },
      { id: 'jn_ujn', n: '济南大学', t: 'uni', at: llW(36.615, 116.968), y0: 2006, w: 0.018 },
      { id: 'jn_sdufe', n: '山东财经大学', t: 'uni', at: llW(36.647, 117.072), w: 0.016 },
      { id: 'jn_cq_uni', n: '长清大学城', t: 'uni', at: llW(36.545, 116.828), y0: 2005, w: 0.028 },
      { id: 'jn_zq_uni', n: '章丘大学园区', t: 'uni', at: llW(36.705, 117.435), y0: 2018, w: 0.02 },
      { id: 'jn_qilu', n: '齐鲁医院', t: 'hosp', at: llW(36.656, 117.019), w: 0.065 },
      { id: 'jn_sph', n: '山东省立医院', t: 'hosp', at: llW(36.663, 116.985), w: 0.06 },
      { id: 'jn_qfh', n: '省千佛山医院', t: 'hosp', at: llW(36.648, 117.042), w: 0.04 },
      { id: 'jn_qcl', n: '泉城路商圈', t: 'shop', at: llW(36.666, 117.023), w: 0.06 },
      { id: 'jn_dgy', n: '大观园·万达商圈', t: 'shop', at: llW(36.662, 116.996), w: 0.035 },
      { id: 'jn_hjl', n: '洪家楼商圈', t: 'shop', at: llW(36.688, 117.063), w: 0.03 },
      { id: 'jn_mixc', n: '济南万象城', t: 'shop', at: llW(36.664, 117.088), y0: 2019, w: 0.03 },
      { id: 'jn_cbd_fac', n: '济南中央商务区', t: 'cbd', lm: 'jn_cbd', y0: 2015, w: [[2015, 0.008], [2025, 0.032], [2035, 0.038]] },
      { id: 'jn_hyjg', n: '汉峪金谷', t: 'cbd', at: llW(36.654, 117.147), y0: 2013, w: [[2013, 0.006], [2025, 0.025]] },
      { id: 'jn_hh_expo', n: '黄河国际会展中心', t: 'venue', lm: 'jn_hh_expo', y0: 2024, w: 0.016 },
      { id: 'jn_baotu', n: '趵突泉', t: 'scenic', lm: 'jn_baotu', w: 0.03 },
      { id: 'jn_daming', n: '大明湖', t: 'scenic', lm: 'jn_daming', w: 0.028 },
      { id: 'jn_qfs', n: '千佛山', t: 'scenic', lm: 'jn_qfs', w: 0.018 },
      { id: 'jn_olympic', n: '济南奥体中心', t: 'stadium', lm: 'jn_olympic', y0: 2009, w: [[2009, 0.012], [2009.75, 0.035], [2009.9, 0.014]] },
    ],
    districtLabels: [
      ['历下', ...llW(36.665, 117.045)],
      ['市中', ...llW(36.650, 116.995)],
      ['槐荫', ...llW(36.664, 116.940)],
      ['天桥', ...llW(36.692, 117.008)],
      ['历城', ...llW(36.690, 117.080)],
      ['高新区', ...llW(36.666, 117.142)],
      ['唐冶', ...llW(36.685, 117.225)],
      ['孙村', ...llW(36.690, 117.298)],
      ['长清', ...llW(36.556, 116.795)],
      ['起步区', ...llW(36.820, 117.100)],
      ['章丘', ...llW(36.705, 117.415)],
      ['济阳', ...llW(36.935, 117.175)],
    ],
    events: [
      { y: 2000, m: 1, tag: '史实', title: '2000 年的济南', desc: '泉城夹在南山与黄河之间，建成区集中在二环以内；老城泉水密布、道路狭窄，尚无地铁。' },
      { y: 2003, m: 6, tag: '史实', title: '“东拓西进”城市空间战略', desc: '济南提出“东拓、西进、南控、北跨、中疏”，高新区与奥体片区加速开发。', fx: { grow: { region: 'gaoxin', pop: 1.4, jobs: 1.5, years: 8 } } },
      { y: 2005, m: 9, tag: '史实', title: '长清大学城启用', desc: '十余所高校陆续进驻长清崮云湖，西部科教新城成形。', fx: { grow: { region: 'changqing_uni', pop: 1.5, jobs: 1.3, years: 8 } } },
      { y: 2009, m: 10, tag: '史实', title: '第十一届全运会开幕', desc: '全运会在济南奥体中心盛大开幕，东部新城全面成形。', fx: { demand: { lz: 1.15, months: 1 } }, task: { id: 'jn-e1', type: 'facShare', fac: 'jn_olympic', target: 0.1, months: 48, rewardMonths: 1, title: '奥体中心日常客流', desc: '让前往济南奥体中心的市民中至少 10% 乘坐地铁。' } },
      { y: 2011, m: 6, tag: '史实', title: '京沪高铁与济南西站启用', desc: '济南西站通车，西部新城进入快速成长期。', fx: { grow: { region: 'xikezhan', pop: 1.5, jobs: 1.4, years: 8 } } },
      { y: 2015, m: 6, tag: '史实', title: '济南中央商务区启动建设', desc: '山、泉、湖、河、城五座超高层地标启动，东部总部办公集聚。', fx: { grow: { region: 'aoti', pop: 1.4, jobs: 2.0, years: 10 } } },
      { y: 2018, m: 12, tag: '史实', title: '济青高铁与济南东站通车', desc: '济青高铁通车，济南东站成为东部高铁门户。' },
      { y: 2021, m: 4, tag: '史实', title: '济南新旧动能转换起步区获批', desc: '国家级起步区落户黄河北岸，济泺路穿黄隧道同年通车，济南迈向“黄河时代”。', fx: { grow: { region: 'qibuqu_core', pop: 1.8, jobs: 2.0, years: 10 } } },
      { y: 2026, m: 10, tag: '规划', title: '济滨高铁通车与空港提速', desc: '规划展望：济滨高铁串联济南东站、遥墙机场与济阳，临空经济区启动爆发增长。', fx: { grow: { region: 'airport_city', pop: 1.7, jobs: 1.9, years: 10 } } },
      { y: 2027, m: 7, tag: '规划', title: '遥墙国际机场二期与黄岗路隧道投用', desc: '规划展望：机场 T2 航站楼与第二跑道启用，跨黄河再添大通道，起步区二期全面加速。', fx: { grow: { region: 'qibuqu_n', pop: 1.7, jobs: 1.8, years: 10 } } },
    ],
    histTasks: [], dynTasks: [],
    taskNote: '结合济南保泉、全运东拓、米字高铁、北跨起步与空港二期规划设计的阶段任务。',
    scenarios: [],
    dataNote: '地理底图来自 OpenStreetMap（ODbL 1.0）；2000–2025 为史实参考，2026 起为公开规划展望与模型推演。',
    lineColorsNice: ['#0077C8', '#E63946', '#2A9D8F', '#F4A261', '#7B2CBF', '#00A8E8', '#E76F51', '#52B788'],
    places: (G.places || []).map(function (p) { return [p[0], p[1], p[2], p[3]]; }),
  };

  CM.DATA = Object.assign({}, data);

  (CM.MAP_LIST = CM.MAP_LIST || []).push({
    id: 'jn', name: '济南', title: '济南 · 2000', sub: '真实地理 · 64×52 km 都市圈 · 含未来展望',
    desc: '从 2000 年二环以内的泉城起步，亲历全运东拓、米字高铁、跨黄河起步区，直到 2027 遥墙机场二期与东融章丘的未来都市圈。',
    facts: [['范围', '64 km × 52 km'], ['起始', '2000 年'], ['人口', '360 → 820 万'], ['货币', '人民币（元）'], ['模式', '经营挑战 / 自由建造']],
    modes: ['challenge', 'free'], kind: 'real', mapVersion: 2, scenario: 'jn-2000',
    region: '省会都市圈', tagline: '南山北河与四大泉群之间，修起泉城大都市圈地铁', difficulty: 2, tags: ['无地铁开局', '保泉限挖', '跨黄河', '未来展望'],
    intro: '2000 年的济南建成区紧凑地夹在南山与黄河之间。四十年间，城市将沿经十路东拓至章丘、西兴长清与西客站、北跨黄河建设起步区与双跑道遥墙国际机场。',
    features: [['bridge', '跨黄桥隧演进', '多座跨黄河大桥与隧道按历史和规划年份陆续通车'], ['train', '米字高铁与空港二期', '2008–2027 多条高铁与机场二期跑道随年代浮现']],
    highlights: [[2005, '长清大学城'], [2009, '第十一届全运会'], [2011, '济南西站'], [2018, '济南东站'], [2021, '起步区获批'], [2027, '遥墙机场二期(规划)']],
    geo: G, data: data,
    econ: { devOffset: -4, money: 1 },
    cfg: {
      W: 256, H: 208, START: { y: 2000, m: 1, d: 1, minute: 360 },
      growth: Object.assign({}, CM.CFG.growth, { popCurve: [[2000, 3.6e6], [2005, 4.2e6], [2010, 4.95e6], [2015, 5.75e6], [2020, 6.7e6], [2025, 7.25e6], [2035, 7.95e6], [2050, 8.35e6], [2300, 8.6e6]], histEnd: 2025, jobsRatio: [[2000, 0.45], [2010, 0.5], [2020, 0.53], [2035, 0.55], [2050, 0.55]] }),
      money: { code: 'CNY', unit: '元', wan: '万元', yi: '亿元', sym: '¥' },
      econBase: 2000,
      cost: Object.assign({}, CM.CFG.cost, {
        trackPerKm: { underground: 32000, surface: 7000, elevated: 13000 },
        riverPerKm: { underground: 44000, surface: 28000, elevated: 28000 },
        hillPerKm: 12000, protectedPerKm: 9000,
        station: { underground: { S: 16000, M: 26000, L: 40000 }, elevated: { S: 8000, M: 12000, L: 18000 }, surface: { S: 5000, M: 8000, L: 12000 } },
        demolishPerCell: 38000,
      }),
      ops: Object.assign({}, CM.CFG.ops, { carKmCost: 0.0012, stationDaily: { S: 2, M: 3.4, L: 6 } }),
      fareDefault: { mode: 'flat', flat: 2 }, fareRange: { min: 0, max: 10, step: 0.1, scale: true },
      economy: Object.assign({}, CM.CFG.economy, { startFunds: 400000, grantBase: [[2000, 18000], [2005, 35000], [2010, 70000], [2015, 102000], [2020, 128000], [2030, 160000], [2050, 185000]], debtLimit: -260000, rewardScale: 1.25 }),
      macro: {
        area: '济南大都市圈（主城、起步区、长清、章丘与济阳）', region: '中国内地',
        gdp0: 8200000, revRatio: [[2000, 0.12], [2010, 0.15], [2020, 0.16], [2040, 0.16]], revElastic: 1.45,
        prod: [[2000, 0.09], [2005, 0.1], [2010, 0.09], [2014, 0.075], [2018, 0.06], [2020, 0.045], [2030, 0.03], [2050, 0.015], [2080, 0.012]],
        infl: 'cn', longRun: { infl: 0.02 }, histEnd: 2025, ref: 'cn',
        struct: { trade: 0.42, fin: 0.42, ind: 0.55, tour: 0.45, prop: 0.55 },
        events: [
          { id: 'wto2001', y: 2001, m: 12, scale: 0.7 },
          { id: 'sars2003', y: 2003, m: 4, scale: 0.3 },
          { id: 'gfc2008', y: 2008, m: 9, scale: 0.6 },
          { id: 'stim2008', y: 2008, m: 11, scale: 1.1, desc: '基建投资带动济南全运会场馆、快速路与西部新城建设。' },
          { id: 'covid2020', y: 2020, m: 1, scale: 1 },
        ],
      },
    },
    cam: { cx: llW(36.665, 117.022)[0], cy: llW(36.665, 117.022)[1], zoom: 15 },
  });
})(window.CM);
