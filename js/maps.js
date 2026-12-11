'use strict';
// 地图：广州（真实地理）与新手教程「青湾」（虚构小城）。
// 各模块在加载时引用同一个 CM.DATA 对象，切换地图时替换它的内容，同时替换 CM.GEO（地理数据源）与网格尺寸、起始日期、人口曲线等参数。
(function (CM) {
  const CFG = CM.CFG, U = CM.U;
  // 随地图切换的配置项：格网、起始日期、人口增长、货币与价格基年、建设与运营成本、票价、财政、城市经济、出行选择与道路参数
  const CFG_KEYS = ['W', 'H', 'ZONE', 'START', 'growth', 'money', 'econBase', 'cost', 'ops', 'fareDefault', 'fareRange', 'economy', 'macro', 'choice', 'road', 'workWeek', 'systems'];   // systems：双制式（v3.6）
  const GZ_CFG = {}; for (const k of CFG_KEYS) GZ_CFG[k] = k === 'START' ? Object.assign({}, CFG.START) : CFG[k];
  // 广州图内人口与岗位按独立版校准；其他地图与青湾使用各自的增长曲线。
  GZ_CFG.growth = Object.assign({}, GZ_CFG.growth, {
    popCurve: [[1990, 4.47e6], [1995, 5.37e6], [2000, 7.31e6], [2005, 9.07e6], [2010, 11.27e6], [2015, 13.36e6], [2020, 15.86e6], [2030, 17.63e6], [2045, 18.77e6], [2070, 19.45e6], [2300, 19.92e6]],
    jobsRatio: [[1990, 0.5], [2000, 0.55], [2010, 0.59], [2020, 0.62], [2030, 0.63]],
  });
  // 出行选择参数按「发展阶段对应年份」平移并按本城货币缩放：devOffset 为广州曲线年份减本城年份，money 为本城货币相对广州曲线的倍数
  const shift = function (curve, off, k) { return curve.map(function (p) { return [p[0] - off, p[1] * (k || 1)]; }); };
  CM.deriveChoice = function (off, money) {
    const ch = GZ_CFG.choice;
    return {
      choice: Object.assign({}, ch, { vot: shift(ch.vot, off, money), carCostPerKm: shift(ch.carCostPerKm, off, money), parking: shift(ch.parking, off, money), occupancy: shift(ch.occupancy, off), hoRate: shift(ch.hoRate, off), workerRate: shift(ch.workerRate, off), distDecayHW: shift(ch.distDecayHW, off), distDecayHO: shift(ch.distDecayHO, off),
        purposeShare: { sc: shift(ch.purposeShare.sc, off), md: shift(ch.purposeShare.md, off), lz: shift(ch.purposeShare.lz, off) } }),
      road: Object.assign({}, GZ_CFG.road, { capGrowth: shift(GZ_CFG.road.capGrowth, off) }),
    };
  };
  const MAPS = {};
  // 其他地图（教程与新增城市）由各自的数据文件登记为 CM.MAP_LIST；未写的配置项沿用广州样本
  // 每格 250 m，所有地图的交通小区统一为 4×4 格。
  for (const m of CM.MAP_LIST || []) {
    const cfg = Object.assign({}, GZ_CFG);
    if (m.econ) Object.assign(cfg, CM.deriveChoice(m.econ.devOffset || 0, m.econ.money || 1));
    Object.assign(cfg, m.cfg);
    if (m.carAccess) cfg.choice = Object.assign({}, cfg.choice, { carAccess: m.carAccess });
    // 超大型站（v2.7）：各图的造价与运营费表只写到大型，按大型的倍数补齐（造价约 1.6 倍、运营费约 1.7 倍）。
    // 早期巴黎、伦敦的单价很小，这里保留有效数字而不是小数位，否则会被舍成 0
    { const CS = cfg.cost && cfg.cost.station, OP = cfg.ops && cfg.ops.stationDaily;
      if (CS) for (const t in CS) if (CS[t].XL == null) { const v = CS[t].L * 1.6; CS[t].XL = v >= 100 ? Math.round(v / 100) * 100 : +v.toPrecision(3); }
      if (OP && OP.XL == null) OP.XL = +(OP.L * 1.7).toPrecision(3); }
    // 城市经济：只在真实城市启用；没有专门参数的真实地图使用通用参数（'auto'），教程等虚构地图不启用
    cfg.macro = m.kind === 'real' ? (m.cfg.macro || 'auto') : null;
    m.cfg = cfg;
    MAPS[m.id] = m;
  }
  // 默认命名、地名搜索和坐标对齐使用同一份清理后的地点。
  const normalizePlaceNames = function (m) {
    const corrections = m.data.stationNameCorrections || {};
    const cleanName = function (name, kind) {
      const key = kind + ":" + name;
      if (Object.hasOwn(corrections, key)) return corrections[key];
      if (Object.hasOwn(corrections, name)) return corrections[name];
      const clean = name.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').trim();
      return /^\p{Nd}+$/u.test(clean) ? null : clean;
    };
    const normalize = function (places, repairs) {
      return places.flatMap(function (p) {
        const [name, x, y, kind] = p, clean = cleanName(name, kind);
        if (clean === name) return [p];
        if (repairs) {
          if (!repairs.has(name)) repairs.set(name, []);
          repairs.get(name).push([name, x, y, kind, clean]);
        }
        if (!clean) return [];
        // 去掉编号或隐形字符后实为同一站时，使用已有的正式站点坐标。
        if (places.some(function (q) { return kind <= 1 && q[0] === clean && q[3] === kind && U.dist(x, y, q[1], q[2]) < 0.6; })) return [];
        return [[clean, x, y, kind]];
      });
    };
    const places = m.data.places || [], labels = new Map(), corrected = normalize(places, labels);
    if (labels.size) {
      m.data.places = corrected;
      m.data.stationNameRepair = { revision: 1, labels: labels };
    }
    if (m.geo.places) m.geo.places = m.geo.places === places ? m.data.places : normalize(m.geo.places);
  };
  for (const id in MAPS) if (MAPS[id].kind === 'real') normalizePlaceNames(MAPS[id]);
  // 地图数据指纹：格网、要素数量与名称表；范围修订提高 mapVersion，原范围内的地形校正由 terrainRevision 识别。
  for (const id in MAPS) {
    const m = MAPS[id], G = m.geo;
    m.mapVersion = m.mapVersion || 1;
    const count = G.count || {};
    m.fp = U.fnv([id, m.cfg.W, m.cfg.H, count.water ?? (G.water || []).length, count.roads ?? (G.roads || []).length, (G.names || []).length, (m.data.regions || []).map(function (r) { return r.id; }).join(',')].join('|'));
  }
  // 位置校正（v2.3 玩家反馈：杭州站位置错位）：部分手填坐标取自国内地图（GCJ-02 坐标系），比 OSM（WGS-84）偏东南 400–600 m。
  // 铁路车站地标、铁路枢纽设施对齐 OSM 同名火车站（800 m 内）；任务与阶段目标的锚点对齐 OSM 同名地铁站（750 m 内）。
  // 只按名称精确匹配，与 OSM 已经一致的不变；上海、武汉的数据文件此前已对设施与锚点做过同样的校正
  (function () {
    const strip = function (s) { return String(s).replace(/（.*?）/g, '').trim(); };
    for (const id in MAPS) {
      const m = MAPS[id]; if (m.kind !== 'real' || !m.geo || !m.geo.places) continue;
      const byName = [new Map(), new Map()];
      for (const p of m.geo.places) if (p[3] === 0 || p[3] === 1) { const t = byName[p[3]]; if (!t.has(p[0])) t.set(p[0], []); t.get(p[0]).push(p); }
      const near = function (names, type, x, y, r) { let best = null; for (const n of names) for (const p of byName[type].get(n) || []) { const d = U.dist(p[1], p[2], x, y); if (d <= r && (!best || d < best.d)) best = { d: d, x: p[1], y: p[2] }; } return best; };
      const railNames = function (s) { s = strip(s); return [s, s.replace(/火车站$|站$/, ''), s.replace(/站$/, '')]; };
      for (const lm of m.data.landmarks || []) if (lm.kind === 'rail') { const b = near(railNames(lm.name), 1, lm.x, lm.y, 3.2); if (b && b.d > 0.4) { lm.x = b.x; lm.y = b.y; } }
      for (const f of m.data.facilities || []) if (f.at && f.t === 'rail') { const b = near(railNames(f.n), 1, f.at[0], f.at[1], 3.6); if (b && b.d > 0.4) f.at = [b.x, b.y]; }
      // v2.6.1 玩家反馈（任务地点标错）：半径放宽到 3 km，括号里写的地名也算（如「老城（公园前）」）
      const inner = function (s) { const q = /（([^（）·、—]+)）/.exec(String(s)); return q ? [q[1].replace(/一带$/, '')] : []; };
      const anchors = function (list) { for (const a of list || []) { const names = [strip(a.name), strip(a.name).replace(/一带$/, '')].concat(inner(a.name)), b = near(names, 0, a.x, a.y, 12) || near(railNames(a.name), 1, a.x, a.y, 12); if (b && b.d > 0.4) { a.x = b.x; a.y = b.y; } } };
      for (const t of (m.data.histTasks || []).concat(m.data.dynTasks || [])) anchors(t.anchors);
      for (const e of m.data.eras || []) for (const t of e.goals || []) anchors(t.anchors);
    }
  })();
  // 城市特色机制（traits.js）：展开成底层字段。广州是开局默认地图，useMap 不会再切换，要同步到当前配置
  for (const id in MAPS) if (CM.Traits) CM.Traits.compile(MAPS[id]);
  Object.assign(CM.DATA, MAPS.jn.data);
  for (const k of CFG_KEYS) if (k !== 'START') CFG[k] = MAPS.jn.cfg[k];
  // 地图范围扩展的存档迁移（地图版本升级）：spec = { from, dx, dy, oldW, oldH, oldRegionIds, oldLandmarkIds, note }。
  // dx / dy 为新格网中原地图左上角的位置（格，须为交通小区边长 4 的倍数，投影系数不变）。只改解析出的存档副本：
  //  · 城市逐格数据放入新格网对应位置，新增范围标记为待生成（载入时按存档年份生成，见 City.fillNewCells）；
  //  · 区域与地标状态改为按 id 对应（存档没有 id 时用旧版本的 id 列表补上）；
  //  · 车站、轨道控制点、任务锚点平移；片区编号（动态任务与冷却记录）按新格网换算；
  //  · 城市经济在载入后按新增范围的岗位比例调整统计口径（见 game.js），资金、债务、任务、历史记录保持不变。
  // spec 也可以是按版本排列的数组（v2.2：香港第 2 版再向西扩大为第 3 版），旧存档依次迁移；每步的新格网尺寸为 newW / newH，缺省为当前地图尺寸
  CM.extentMigration = function (specs, zone = 4) {
    const ZN = zone, list = (Array.isArray(specs) ? specs : [specs]).slice().sort(function (a, b) { return a.from - b.from; });
    for (const spec of list) {
      const nz = spec.zone || ZN, oz = spec.oldZone || nz;
      if (nz === oz && (spec.dx % nz || spec.dy % nz)) throw new Error('地图扩展偏移须为交通小区边长的倍数');
    }
    return function (p, from) {
      const steps = list.filter(function (s) { return s.from >= from; });
      if (!steps.length || steps[0].from !== from) throw new Error('不支持从第 ' + from + ' 版迁移');
      for (const spec of steps) migrateStep(p, spec, from, spec.zone || ZN);
      return p;
    };
  };
  function migrateStep(p, spec, from0, ZN) {
    const from = spec.from;
    {
      const m = MAPS[CM.mapIdOf(p.meta.map)], W = spec.newW || m.cfg.W, H = spec.newH || m.cfg.H, oW = spec.oldW, oH = spec.oldH, dx = spec.dx, dy = spec.dy;
      if (dx < 0 || dy < 0 || dx + oW > W || dy + oH > H) throw new Error('新旧格网尺寸不匹配');
      const C = p.city;
      // 逐格数据（前一步迁移留下的待生成标记一并平移）
      const keys = ['pop', 'jobs', 'bh', 'taken', 'lu', 'street', 'urbanYear'];
      const prevFill = C.fillNew ? U.unpackTyped(C.fillNew) : null;
      for (const k of keys) {
        const a = U.unpackTyped(C[k]);
        if (a.length !== oW * oH) throw new Error('城市数据尺寸与第 ' + from + ' 版地图不符');
        const b = new a.constructor(W * H);
        for (let j = 0; j < oH; j++) b.set(a.subarray(j * oW, (j + 1) * oW), (j + dy) * W + dx);
        C[k] = U.packTyped(b, C[k].t || (a instanceof Float32Array ? 'f32' : a instanceof Uint16Array ? 'u16' : 'u8'));
      }
      const fill = new Uint8Array(W * H).fill(1);
      for (let j = 0; j < oH; j++) { if (prevFill && prevFill.length === oW * oH) fill.set(prevFill.subarray(j * oW, (j + 1) * oW), (j + dy) * W + dx); else fill.fill(0, (j + dy) * W + dx, (j + dy) * W + dx + oW); }
      C.fillNew = U.packTyped(fill, 'u8');
      if (!prevFill) {
        C.fillYear = p.clock.y;
        C.fillT = p.clock.y + ((p.clock.m || 1) - 1) / 12;
      }
      if (!C.regionIds) C.regionIds = spec.oldRegionIds;
      if (!C.landmarkIds) C.landmarkIds = spec.oldLandmarkIds;
      // 扩图新事件排在机制库生成的事件之前时，按旧序号迁移已结算事件和对应的纪事编号。
      if (spec.eventInsert && (spec.eventInsert.beforeRules == null || (p.rulesRevision || 0) < spec.eventInsert.beforeRules)) {
        const { index, count } = spec.eventInsert;
        const shift = function (key) { return Number(key) >= index ? String(Number(key) + count) : key; };
        const eventId = function (id) { return typeof id === 'string' ? id.replace(/^ev-(\d+)$/, function (_, key) { return 'ev-' + shift(key); }) : id; };
        if (p.firedEvents) p.firedEvents = Object.fromEntries(Object.entries(p.firedEvents).map(function ([key, value]) { return [shift(key), value]; }));
        if (p.milestones) {
          if (p.milestones.done) p.milestones.done = Object.fromEntries(Object.entries(p.milestones.done).map(function ([key, value]) { return [eventId(key), value]; }));
          for (const entry of p.milestones.list || []) entry.id = eventId(entry.id);
        }
      }
      // 坐标平移
      // 车站的上次付费选址（site）随坐标一起平移，否则迁移后的微调会被误算为搬迁
      const sh = function (o) { if (o && typeof o.x === 'number') { o.x += dx; o.y += dy; } if (o && Array.isArray(o.site)) o.site = [o.site[0] + dx, o.site[1] + dy]; };
      // 回放里的已拆除设施与现存线网一起迁移，日期和线路归属记录不变。
      for (const net of [p.net, p.netGone]) if (net) {
        for (const id in net.stations) sh(net.stations[id]);
        for (const id in net.segments) { const s = net.segments[id]; if (s.pts) s.pts = s.pts.map(function (q) { return [q[0] + dx, q[1] + dy]; }); }
      }
      const ir = p.impactReport;
      if (ir) for (const k of ['stations', 'hot', 'roads', 'roadsWorse']) for (const o of ir[k] || []) if (o && typeof o.x === 'number' && typeof o.y === 'number') { o.x += dx; o.y += dy; }
      delete p.congRef;
      // 考古调查按格号去重，发现的位置也跟随格网移动。
      if (p.digs) p.digs = Object.fromEntries(Object.entries(p.digs).map(function ([key, value]) {
        const cell = Number(key);
        return [((cell / oW | 0) + dy) * W + cell % oW + dx, value];
      }));
      for (const find of p.finds || []) { find.x += dx; find.yy += dy; }
      // 片区编号
      const oz = spec.oldZone || ZN, oZW = oW / oz, nZW = W / ZN;
      const zmap = function (z) {
        if (!Number.isInteger(z) || z < 0 || z >= oZW * (oH / oz)) return z;
        if (oz === ZN) return ((z / oZW) | 0) * nZW + z % oZW + dx / ZN + dy / ZN * nZW;
        const x = (z % oZW + 0.5) * oz + dx, y = (((z / oZW) | 0) + 0.5) * oz + dy;
        return Math.floor(y / ZN) * nZW + Math.floor(x / ZN);
      };
      const shiftCool = function (key) {
        return key.replace(/^at:(-?[\d.]+),(-?[\d.]+)$/, (s, x, y) => 'at:' + (+x + dx).toFixed(1) + ',' + (+y + dy).toFixed(1));
      };
      migrateZoneRefs(p, zmap, sh, shiftCool);
      // 城市经济：载入后按新增范围调整统计口径（连续迁移时原范围随后续步骤平移）
      if (p.macro) { const ar = p.macro.areaRebase; if (ar && ar.oldBox && from > from0) { ar.oldBox[0] += dx; ar.oldBox[1] += dy; } else p.macro.areaRebase = { from: from, oldBox: [dx, dy, oW, oH] }; }
      const prevNote = p.mapUpgrade && from > from0 ? p.mapUpgrade.note : '';
      p.mapUpgrade = { from: from0, to: m.mapVersion, at: [p.clock.y, p.clock.m, p.clock.d], note: (prevNote ? prevNote + '；' : '') + (spec.note || '') };
    }
  }

  // 地图平移与小区细分共用存档里的小区引用。细分不移动格坐标或按坐标记录的冷却。
  function migrateZoneRefs(p, zmap, move = () => {}, shiftCool = key => key) {
    const taskKey = key => key.replace(/^(cong|cov):(\d+)$/, (_, kind, z) => kind + ':' + zmap(+z));
    const fixTask = function (t) {
      if (!t) return;
      if (typeof t.zone === 'number') t.zone = zmap(t.zone);
      if (typeof t.coolKey === 'string') t.coolKey = taskKey(t.coolKey);
      (t.anchors || []).forEach(move);
      move(t.spot);
      (t.parts || []).forEach(fixTask);
    };
    for (const it of p.plan?.items || []) {
      move(it);
      if (it.fac?.at) { const point = { x: it.fac.at[0], y: it.fac.at[1] }; move(point); it.fac.at = [point.x, point.y]; }
      fixTask(it.taskSpec);
    }
    const tasks = p.tasks || {};
    for (const list of [tasks.active, tasks.done, tasks.failed, tasks.offers, tasks.adjusted]) (list || []).forEach(fixTask);
    if (tasks.cool) tasks.cool = Object.fromEntries(Object.entries(tasks.cool).map(([key, until]) => [shiftCool(taskKey(key)), until]));
    const corp = p.corp;
    if (corp) {
      for (const t of [].concat(corp.tenders || [], corp.contracts || [], corp.closed || [])) {
        if (!t) continue;
        move(t.area);
        fixTask(t);
      }
      if (corp.cool) corp.cool = Object.fromEntries(Object.entries(corp.cool).map(([key, until]) => [
        key.replace(/^z:(\d+)$/, (_, z) => 'z:' + zmap(+z)), until,
      ]));
    }
    for (const reader of Object.values(p.voices?.follow || {})) for (const post of reader?.posts || []) {
      if (Number.isInteger(post?.at?.zone)) post.at.zone = zmap(post.at.zone);
    }
    const people = p.folks?.list;
    for (const person of Array.isArray(people) ? people : []) {
      if (!person) continue;
      for (const place of [person.home, person.dest, person.kid?.school]) {
        if (!place) continue;
        move(place);
        if (Number.isInteger(place.z)) place.z = zmap(place.z);
      }
    }
  }

  function zoneMigration(m, specs) {
    return function (p, from) {
      const spec = specs.find(entry => entry.from === from);
      if (!spec) throw new Error('不支持从第 ' + from + ' 版迁移');
      const { W, H, ZONE } = m.cfg, oldZone = spec.oldZone, oldWidth = W / oldZone;
      const oldCount = oldWidth * (H / oldZone), width = W / ZONE;
      const zmap = function (z) {
        if (!Number.isInteger(z) || z < 0 || z >= oldCount) return z;
        const x = (z % oldWidth + 0.5) * oldZone, y = (Math.floor(z / oldWidth) + 0.5) * oldZone;
        return Math.floor(y / ZONE) * width + Math.floor(x / ZONE);
      };
      migrateZoneRefs(p, zmap);
      delete p.congRef;
      p.mapUpgrade = { from, to: m.mapVersion, at: [p.clock.y, p.clock.m, p.clock.d], note: spec.note, zoneOnly: true };
      return p;
    };
  }

  CM.mergeMigration = function (mid, spec) {
    const prior = {};
    for (const id in spec.parts) { const ex = spec.parts[id].extent || (id === mid ? MAPS[mid].extent : null); if (ex) prior[id] = CM.extentMigration(ex, spec.parts[id].zone || 4); }
    const KEYS = ['pop', 'jobs', 'bh', 'taken', 'lu', 'street', 'urbanYear'];
    return function (p, from) {
      const m = MAPS[mid], W = m.cfg.W, H = m.cfg.H, N = W * H, NZ = m.cfg.ZONE || 4;
      // 各城的状态：存档本身（当前城市）与双城互联时附带的另一座城市
      const act = p.meta.map || mid, S = {}, ver = {};
      S[act] = p; ver[act] = from;
      const tw = p.twin && p.twin.state;
      if (tw && tw.meta && tw.city && tw.net && spec.parts[tw.meta.map] && tw.meta.map !== act) { S[tw.meta.map] = tw; ver[tw.meta.map] = tw.meta.mapVersion || 1; }
      delete p.twin;
      for (const id in S) {
        const P = spec.parts[id]; if (!P) throw new Error('不支持合并地图「' + id + '」的存档');
        if (ver[id] > P.ver) throw new Error('存档的「' + P.name + '」地图数据为第 ' + ver[id] + ' 版，无法合并');
        if (ver[id] < P.ver) { if (!prior[id]) throw new Error('不支持从「' + P.name + '」第 ' + ver[id] + ' 版迁移'); prior[id](S[id], ver[id]); }
      }
      const ids = Object.keys(spec.parts), baseId = S[spec.base] ? spec.base : act, others = ids.filter(function (id) { return id !== baseId; });
      // 双城互联时另一座城市的状态停在离开它的那个月（切回去才补算）：落后的月数。落后两年以上的，逐格数据按存档年份重新生成、片区按年份开放；
      // 任务期限按落后的月数顺延（与原来切换城市时的补算一致）
      const ymOf = function (s) { return s && s.clock ? s.clock.y * 12 + ((s.clock.m || 1) - 1) : 0; }, lag = {}, stale = {};
      for (const id in S) { lag[id] = Math.max(0, ymOf(p) - ymOf(S[id])); stale[id] = lag[id] > 24; }
      const sh = function (P) { return function (o) { if (o && typeof o.x === 'number' && typeof o.y === 'number') { o.x += P.dx; o.y += P.dy; } if (o && Array.isArray(o.site)) o.site = [o.site[0] + P.dx, o.site[1] + P.dy]; }; };
      const shPts = function (P, pts) { return pts.map(function (q) { return [q[0] + P.dx, q[1] + P.dy]; }); };
      const cellOf = function (P, c) { const i = c % P.oldW, j = (c / P.oldW) | 0, x = i + P.dx, y = j + P.dy; return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x; };
      // 旧小区（4 格）编号 → 新小区（6 格）编号：按旧小区中心所在的新小区
      const zmapOf = function (P) { const oz = P.zone || 4, oZW = P.oldW / oz, nZW = W / NZ; return function (z) { const cx = (z % oZW) * oz + oz / 2 + P.dx, cy = ((z / oZW) | 0) * oz + oz / 2 + P.dy; return U.clamp((cy / NZ) | 0, 0, H / NZ - 1) * nZW + U.clamp((cx / NZ) | 0, 0, nZW - 1); }; };
      // ---- 城市逐格数据 ----
      const place = function (id) {
        const P = spec.parts[id], C = S[id].city, out = {}, cover = new Uint8Array(N);
        for (const k of KEYS) {
          const a = U.unpackTyped(C[k]); if (a.length !== P.oldW * P.oldH) throw new Error('「' + P.name + '」的城市数据尺寸与旧地图不符');
          const b = new a.constructor(N);
          for (let c = 0; c < a.length; c++) { const q = cellOf(P, c); if (q >= 0) b[q] = a[c]; }
          out[k] = U.packTyped(b, C[k].t);
        }
        for (let c = 0; c < P.oldW * P.oldH; c++) { const q = cellOf(P, c); if (q >= 0) cover[q] = 1; }
        let fill = null;
        if (C.fillNew) { const f = U.unpackTyped(C.fillNew); if (f.length === P.oldW * P.oldH) { fill = new Uint8Array(N); for (let c = 0; c < f.length; c++) { const q = cellOf(P, c); if (q >= 0 && f[c]) fill[q] = 1; } } }
        return { cells: out, cover: U.packTyped(cover, 'u8'), fill: fill ? U.packTyped(fill, 'u8') : null };
      };
      const B = place(baseId), C0 = S[baseId].city, city = { seed: C0.seed };
      for (const k of KEYS) city[k] = B.cells[k];
      city.jMerge = { juris: spec.parts[baseId].juris, cover: B.cover, fill: B.fill, regen: ids.filter(function (id) { return S[id] && stale[id]; }).map(function (id) { return spec.parts[id].juris; }),
        parts: others.map(function (id) { const P = spec.parts[id]; if (!S[id] || stale[id]) return { juris: P.juris, cells: null }; const X = place(id); return { juris: P.juris, cells: X.cells, cover: X.cover, fill: X.fill }; }) };
      city.fillYear = p.clock.y; city.fillT = p.clock.y + ((p.clock.m || 1) - 1) / 12;
      // 片区与地标状态按 id 对应（base 城市在前，同名的「外围地区」取 base 的；过期的城市不取，按存档年份判断）
      city.regionIds = []; city.regionOpen = []; city.regionOpenDate = []; city.landmarkIds = []; city.landmarkOn = [];
      for (const id of [baseId].concat(others)) {
        const c = S[id] && !stale[id] && S[id].city; if (!c) continue;
        const P = spec.parts[id];
        (c.regionIds || P.regions || []).forEach(function (rid, k) { if (city.regionIds.indexOf(rid) >= 0) return; city.regionIds.push(rid); city.regionOpen.push((c.regionOpen || [])[k] || 0); city.regionOpenDate.push((c.regionOpenDate || [])[k] || null); });
        (c.landmarkIds || P.landmarks || []).forEach(function (lid, k) { if (city.landmarkIds.indexOf(lid) >= 0) return; city.landmarkIds.push(lid); city.landmarkOn.push((c.landmarkOn || [])[k] || 0); });
      }
      if (C0.lockRule) city.lockRule = C0.lockRule;

      // ---- 线网：坐标平移；另一座城市重新编号后并入 ----
      const pack = {};
      for (const id in S) {
        const P = spec.parts[id], s = S[id], f = sh(P);
        const net = s.net, gone = s.netGone || null;
        for (const k in net.stations) f(net.stations[k]);
        for (const k in net.segments) { const g = net.segments[k]; if (g.pts) g.pts = shPts(P, g.pts); }
        if (gone) { for (const k in gone.stations || {}) f(gone.stations[k]); for (const k in gone.segments || {}) { const g = gone.segments[k]; if (g && g.pts) g.pts = shPts(P, g.pts); } }
        pack[id] = { net: net, gone: gone };
      }
      const A = pack[act].net; let next = A.nextId || 1;
      const remap = {}, actLines = new Set(Object.keys(A.lines || {}));
      for (const id in pack) {
        if (id === act) continue;
        const o = pack[id], map = Object.create(null);
        const add = function (x) { if (typeof x === 'string' && map[x] == null) map[x] = (/^[a-z]/i.test(x) ? x[0] : 'x') + (next++); };
        for (const k of ['stations', 'segments', 'lines', 'links']) for (const x in o.net[k] || {}) add(x);
        if (o.gone) { for (const x in o.gone.stations || {}) add(x); for (const x in o.gone.lines || {}) add(x); for (const x in o.gone.segments || {}) add(x.split('@')[0]); }
        const r = CM.Metro.remapIds(o, x => map[x]);
        for (const k of ['stations', 'segments', 'lines', 'links']) if (r.net[k]) A[k] = Object.assign(A[k] || {}, r.net[k]);
        if (r.gone) { const G = p.netGone || (p.netGone = { stations: {}, segments: {}, lines: {} }); for (const k of ['stations', 'segments', 'lines']) G[k] = Object.assign(G[k] || {}, r.gone[k] || {}); if (r.gone.links) G.links = (G.links || []).concat(r.gone.links); }
        remap[id] = map;
      }
      A.nextId = next;
      // 跨市线路：同一个 xc 的两半接成一条线路（两侧的市界接口并成一个虚拟节点）；只建了一半的，市界接口前的末端轨道去掉
      const xcInfo = { joined: 0, cut: 0 }, lineMap = Object.create(null);
      (function () {
        const by = {};
        for (const lid in A.lines) { const L = A.lines[lid]; if (L.xc) (by[L.xc] = by[L.xc] || []).push(lid); }
        const segsOf = function (lid) { const out = []; for (const sid in A.segments) if (A.segments[sid].line === lid) out.push(sid); return out; };
        for (const xc in by) {
          const lids = by[xc], keep = lids.filter(function (l) { return actLines.has(l); })[0] || lids[0];   // 保留当前城市一侧的线路编号
          const portals = Object.keys(A.stations).filter(function (sid) { return A.stations[sid].xc === xc; });
          if (lids.length >= 2 && portals.length >= 2) {
            for (const lid of lids) {
              if (lid === keep) continue;
              for (const sid of segsOf(lid)) A.segments[sid].line = keep;
              for (const sid in A.stations) { const st = A.stations[sid]; for (const k of ['lv', 'pd']) if (st[k] && st[k][lid] != null) { if (st[k][keep] == null) st[k][keep] = st[k][lid]; delete st[k][lid]; } }
              delete A.lines[lid]; lineMap[lid] = keep;
            }
            const p0 = A.stations[portals[0]]; let sx = 0, sy = 0;
            for (const pid of portals) { sx += A.stations[pid].x; sy += A.stations[pid].y; }
            p0.x = sx / portals.length; p0.y = sy / portals.length;
            for (const pid of portals.slice(1)) { for (const sid in A.segments) { const g = A.segments[sid]; if (g.a === pid) g.a = portals[0]; if (g.b === pid) g.b = portals[0]; } delete A.stations[pid]; }
            for (const sid in A.segments) { const g = A.segments[sid]; if (g.a === g.b) delete A.segments[sid]; }
            xcInfo.joined++;
          } else {
            // 只有一半：从市界接口往回剪掉虚拟节点之间的末端轨道
            for (;;) {
              const deg = new Map(); for (const sid in A.segments) { const g = A.segments[sid]; if (lids.indexOf(g.line) < 0) continue; deg.set(g.a, (deg.get(g.a) || 0) + 1); deg.set(g.b, (deg.get(g.b) || 0) + 1); }
              let cut = null;
              for (const sid in A.segments) { const g = A.segments[sid]; if (lids.indexOf(g.line) < 0) continue; for (const e of [g.a, g.b]) { const st = A.stations[e]; if (st && st.v && deg.get(e) === 1) cut = sid; } if (cut) break; }
              if (!cut) break;
              delete A.segments[cut]; xcInfo.cut++;
            }
            // 剪完一段轨道都不剩的（只画到市界、还没有车站的一半）：线路去掉，配属的列车回车辆段
            for (const lid of lids) { let any = false; for (const sid in A.segments) if (A.segments[sid].line === lid) { any = true; break; } if (!any && A.lines[lid]) { delete A.lines[lid]; lineMap[lid] = null; } }
          }
          for (const lid of lids) if (A.lines[lid]) delete A.lines[lid].xc;
        }
        for (const sid in A.stations) { const st = A.stations[sid]; if (st.xc) delete st.xc; }
        // 不再连着任何区段的虚拟节点去掉
        const used = new Set(); for (const sid in A.segments) { used.add(A.segments[sid].a); used.add(A.segments[sid].b); }
        for (const sid in A.stations) if (A.stations[sid].v && !used.has(sid)) delete A.stations[sid];
      })();
      p.net = A;
      // ---- 经营：资金、债券与另一座城市待结算的款项合并到同一个账户 ----
      const E = p.econ;
      delete E.cityAccounts;
      for (const id in S) {
        const s = S[id], B2 = s.econ; if (!B2) continue;
        if (id === act && !(s.twinFinance || []).length) continue;
        let funds = id === act ? 0 : (B2.funds || 0), cap = B2.capex || 0;
        for (const f of s.twinFinance || []) {
          if (f.build) { const use = Math.min(f.total || 0, Math.max(0, cap)); cap -= use; funds -= (f.total || 0) - use; }
          else if (f.fare > 0) funds += f.fare;
        }
        E.funds = (E.funds || 0) + funds;
        if (id === act) { E.capex = cap; continue; } E.capex = (E.capex || 0) + Math.max(0, cap); E.built = (E.built || 0) + (B2.built || 0);
        let seq = E.bondSeq || 1; E.bonds = E.bonds || [];
        for (const b of B2.bonds || []) E.bonds.push(Object.assign({}, b, { id: 'B' + (seq++) }));
        E.bondSeq = seq;
        E.bondIssued = E.bondIssued || {}; for (const y in B2.bondIssued || {}) { const a = E.bondIssued[y] || (E.bondIssued[y] = { local: 0, ct: 0 }), b = B2.bondIssued[y] || {}; a.local = (a.local || 0) + (b.local || 0); a.ct = (a.ct || 0) + (b.ct || 0); }
        E.overdue = (E.overdue || 0) + (B2.overdue || 0);
        if (B2.overdueParts) { E.overdueParts = E.overdueParts || {}; for (const k in B2.overdueParts) E.overdueParts[k] = (E.overdueParts[k] || 0) + (B2.overdueParts[k] || 0); }
        E.mods = (E.mods || []).concat(B2.mods || []);
      }
      delete p.twinFinance; delete p.twinXc; delete p.twinDraft;
      // ---- 待执行的拆迁（双城互联时由另一座城市确认、到这座城市才执行的），格号换算到新格网 ----
      const dem = [];
      for (const id in S) for (const dm of S[id].twinDemolish || []) { const q = dm && typeof dm.c === 'number' ? cellOf(spec.parts[id], dm.c) : -1; if (q >= 0) dem.push({ c: q, frac: dm.frac }); }
      delete p.twinDemolish; if (dem.length) p.pendDemolish = dem;
      // ---- 任务、车队、纪事、提前布局与收藏 ----
      const fixState = function (id, s) {
        const P = spec.parts[id], f = sh(P), zmap = zmapOf(P), T = s.tasks || {};
        // 全市覆盖任务（含复合任务的覆盖项）合图后只统计原来这座城市的人口（economy.js Tasks.jurisCoverage）
        const coverageSide = function (t) {
          if (!t) return;
          if (t.type === 'coverage' && !t.juris) t.juris = P.juris || t.account;
          (t.parts || []).forEach(coverageSide);
        };
        for (const list of [T.active, T.done, T.failed, T.offers, T.adjusted]) (list || []).forEach(coverageSide);
        if (lag[id] > 0) for (const t of T.active || []) if (t && t.deadline) { const k = t.deadline[0] * 12 + t.deadline[1] - 1 + lag[id]; t.deadline = [Math.floor(k / 12), k % 12 + 1]; }
        const shiftCool = function (key) { return key.replace(/^at:(-?[\d.]+),(-?[\d.]+)$/, (_, x, y) => 'at:' + (+x + P.dx).toFixed(1) + ',' + (+y + P.dy).toFixed(1)); };
        migrateZoneRefs(s, zmap, f, shiftCool);
        const ir = s.impactReport; if (ir) for (const k of ['stations', 'hot', 'roads', 'roadsWorse']) for (const o of ir[k] || []) f(o);
        if (s.digs) s.digs = Object.fromEntries(Object.entries(s.digs).map(([k,v]) => [cellOf(P, +k), v]).filter(([k]) => k >= 0));
        for (const find of s.finds || []) { find.x += P.dx; find.yy += P.dy; }
        // 已触发的纪事与里程碑：按标题对应到新图的序号（新图里没有的不再保留）
        const evs = (m.data.events || []), idx = function (k) { const e = (P.events || [])[+k]; if (!e) return -1; return evs.findIndex(function (x) { return x.y === e[0] && (x.m || 1) === e[1] && x.title === e[2]; }); };
        const fe = {}; for (const k in s.firedEvents || {}) { const j = idx(k); if (j >= 0) fe[j] = s.firedEvents[k]; } s.firedEvents = fe;
        if (s.milestones) {
          const evId = function (x) { return typeof x === 'string' ? x.replace(/^ev-(\d+)$/, function (s0, k) { const j = idx(k); return j >= 0 ? 'ev-' + j : s0 + '-' + id; }) : x; };
          if (s.milestones.done) s.milestones.done = Object.fromEntries(Object.entries(s.milestones.done).map(function (e) { return [evId(e[0]), e[1]]; }));
          for (const en of s.milestones.list || []) en.id = evId(en.id);
        }
      };
      for (const id in S) fixState(id, S[id]);
      const trails = [];
      for (const id in S) {
        if (id === act) continue;
        const s = S[id], map = remap[id], lm = function (x) { const y = map[x] || x; return y in lineMap ? lineMap[y] : y; };   // null：线路已去掉
        const R = o => CM.Metro.remapIds(o, x => map[x] == null ? null : lm(x) || map[x]);
        // 任务：另一座城市的任务接在后面（引用的车站、线路改用新编号；与城市新项目挂钩的任务不保留）
        const T = p.tasks, T2 = s.tasks || {};
        const keep = function (t) { return !!t; };
        const have = new Set([].concat(T.active || [], T.done || [], T.failed || [], T.offers || []).map(function (t) { return t && t.id; }));
        let ts = (T.seq || 1);
        const pick = function (list) { return R((list || []).filter(keep)).map(function (t) { if (have.has(t.id)) t.id = t.id + '-' + id + (ts++); return t; }); };
        T.active = (T.active || []).concat(pick(T2.active)); T.done = (T.done || []).concat(pick(T2.done)); T.failed = (T.failed || []).concat(pick(T2.failed)); T.offers = (T.offers || []).concat(pick(T2.offers));
        T.seq = Math.max(ts, T2.seq || 1); T.nextDyn = Math.max(T.nextDyn || 0, T2.nextDyn || 0);
        T.issued = Object.assign({}, T2.issued || {}, T.issued || {}); T.cool = Object.assign({}, T2.cool || {}, T.cool || {}); T.adjusted = (T.adjusted || []).concat(T2.adjusted || []);
        if (T2.startYM != null) T.startYM = Math.min(T.startYM != null ? T.startYM : T2.startYM, T2.startYM);
        // 车队：列车配属的线路改用新编号（接成一条的跨市线路归到保留的一半）
        if (s.fleet && Array.isArray(s.fleet.trains)) {
          const F = p.fleet || (p.fleet = { v: 1, ver: 1, seq: 1, trains: [], ops: {}, note: {}, autoAlloc: true });
          for (const t of s.fleet.trains) F.trains.push(Object.assign({}, t, { id: 'T' + (F.seq++), line: t.line ? lm(t.line) : null, svc: null }));
          for (const lid in s.fleet.ops || {}) { const k = lm(lid); if (!F.ops[k]) F.ops[k] = s.fleet.ops[lid]; }
          F.ver = (F.ver || 1) + 1;
        }
        // 纪事、提前布局、收藏
        p.firedEvents = Object.assign({}, s.firedEvents || {}, p.firedEvents || {});
        if (s.milestones && s.milestones.done) {
          p.milestones = p.milestones || { done: {}, list: [] };
          const seen = new Set((p.milestones.list || []).map(e => e.id));
          p.milestones.list = (p.milestones.list || []).concat((s.milestones.list || []).filter(e => !seen.has(e.id)));
          p.milestones.done = Object.assign({}, s.milestones.done, p.milestones.done || {});
        }
        if (s.events) { const known = new Set((p.events || []).map(e => [e.y,e.m,e.title].join('|'))); p.events = (p.events || []).concat(s.events.filter(e => !known.has([e.y,e.m,e.title].join('|')))); }
        if (s.foresight) p.foresight = Object.assign({}, s.foresight, p.foresight || {});
        if (s.favs) {
          const fv = p.favs || (p.favs = { stations: [], lines: [], names: {} });
          fv.stations = (fv.stations || []).concat(R(s.favs.stations || []));
          fv.lines = (fv.lines || []).concat((s.favs.lines || []).map(lm).filter(Boolean));
          const names = Object.fromEntries(Object.entries(s.favs.names || {}).map(([x, name]) => [lm(x) || map[x] || x, name]));
          fv.names = Object.assign(names, fv.names || {});
        }
        if (s.unlockAll) p.unlockAll = true;
        trails.push(spec.parts[id].name);
      }
      // 跨市线路接成一条后，当前城市一侧的车队、收藏也改指保留的一半
      if (Object.keys(lineMap).length) {
        if (p.fleet) for (const t of p.fleet.trains || []) if (t.line && t.line in lineMap) { t.line = lineMap[t.line]; t.svc = null; }
        if (p.favs && p.favs.lines) p.favs.lines = p.favs.lines.map(function (l) { return l in lineMap ? lineMap[l] : l; }).filter(Boolean);
        if (p.fleet && p.fleet.ops) for (const lid in lineMap) delete p.fleet.ops[lid];
      }
      // ---- 其余：平移以外不能换算的记录作废，载入时重新建立 ----
      delete p.congRef; delete p.eraBase; delete p.startBase; delete p.bgBase;
      if (p.macro) { const ar = p.macro.areaRebase; if (ar && ar.oldBox) { const P = spec.parts[act]; ar.oldBox[0] += P.dx; ar.oldBox[1] += P.dy; } else if (spec.parts[act].juris) p.macro.areaRebase = { from: from, juris: spec.parts[act].juris }; }
      p.city = city;
      p.meta.map = mid;
      const prevNote = p.mapUpgrade ? p.mapUpgrade.note : '';
      const what = act === 'gf' ? '网页版早期连续地图的存档已迁入新地图' : trails.length ? '原' + spec.parts[act].name + '与' + trails.join('、') + '两座城市的存档合成一份' : '原' + spec.parts[act].name + '的存档并入新地图，' + others.map(function (id) { return spec.parts[id].name; }).join('、') + '按 ' + p.clock.y + ' 年的城市状态生成';
      p.mapUpgrade = { from: from, to: m.mapVersion, merge: true, at: [p.clock.y, p.clock.m, p.clock.d], xc: xcInfo,
        note: (prevNote ? prevNote + '；' : '') + spec.note + '：' + what + (xcInfo.joined ? '，' + xcInfo.joined + ' 条跨市线路接成一条' : '') };
      return p;
    };
  };
  CM.mapIdOf = id => id || 'jn';
  // 声明了范围扩展（extent）的地图：旧版本存档按扩展规格迁移
  for (const m of Object.values(MAPS)) if (m.extent && !m.migrate) {
    const initialZone = [].concat(m.extent).find(step => step.oldZone)?.oldZone || m.cfg.ZONE;
    m.migrate = CM.extentMigration(m.extent, initialZone);
  }
  for (const m of Object.values(MAPS)) if (m.zoneChange && !m.migrate) m.migrate = zoneMigration(m, m.zoneChange);
  // 杭州、武汉：第 2→3 版只调整了展示（格网、区域编号与玩家线网不变），第 2 版存档按第 3 版继续迁移；
  // v2.2 起第 3→4 版向外扩大（萧山机场、天河机场，见各自的 extent）
  CM.MAPS = MAPS;
  // 山东专题版地图展示顺序：济南、青岛、烟台、淄博、临沂、潍坊、济宁
  const mapOrder = ['jn', 'qd', 'yt', 'zb', 'ly', 'wf', 'jng'];
  for (const id of Object.keys(MAPS)) if (mapOrder.indexOf(id) < 0) mapOrder.push(id);
  CM.MAP_ORDER = mapOrder.filter(function (id) { return MAPS[id]; });
  CM.MAP_LIST = CM.MAP_ORDER.slice();
  CM.mapDisplayName = id => MAPS[CM.mapIdOf(id)]?.name || id;
  // ---------------- 地理数据按需载入（v2.7.1 内存） ----------------
  // 开始界面背景（广州）的地理数据随页面载入；其他地图启动时只有索引（js/geo-index.js：投影、地名、名称表、要素数量），
  // 水系、道路、铁路、绿地等完整数据在进入该地图（开局、读档）或画缩略图时由 loadGeo 载入，补进同一个对象（各处持有的引用不变）。
  // 离开该地图、缩略图画完后由 releaseGeo 释放；地面块线程自行载入同一文件。避免全部城市同时常驻内存
  const GEO_HEAVY = ['water', 'roads', 'streets', 'rail', 'parks', 'reserves', 'woods', 'admin'], geoLoads = {}, geoHold = {};
  const GEO_LOAD_TIMEOUT = 60000;
  const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
  let geoRetrySerial = 0;
  // 正常请求按资源内容使用固定地址。失败后请求新地址，避免反复命中旧缓存。
  CM.geoAssetPath = function (geo, retry) {
    if (!isHttp) return geo.file;
    const params = new URLSearchParams();
    if (geo.integrity) params.set('v', geo.integrity.slice('sha256-'.length));
    if (retry) params.set('retry', Date.now().toString(36) + '-' + (++geoRetrySerial).toString(36));
    const query = params.toString();
    return query ? geo.file + '?' + query : geo.file;
  };
  CM.geoReady = function (id) { const m = MAPS[id]; return !!(m && m.geo && (!m.geo.file || m.geo.water)); };
  function requestGeo(m, retry) {
    const stub = m.geo;
    return new Promise(function (resolve) {
      const script = document.createElement('script');
      let settled = false;
      const finish = function (full) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        resolve(full);
      };
      const timer = setTimeout(function () { finish(null); }, GEO_LOAD_TIMEOUT);
      script.onload = function () {
        const full = CM.GEOS[m.id];
        CM.GEOS[m.id] = stub;   // 超时后的迟到脚本也只恢复原引用，不能替换当前数据。
        const valid = full !== stub && Array.isArray(full?.water) && Array.isArray(full.roads) &&
          (!stub.count || (full.water.length === stub.count.water && full.roads.length === stub.count.roads));
        finish(valid ? full : null);
      };
      script.onerror = function () { finish(null); };
      if (isHttp && stub.integrity) script.integrity = stub.integrity;
      script.src = CM.geoAssetPath(stub, retry);
      document.head.appendChild(script);
    });
  }
  CM.loadGeo = function (id) {
    const m = MAPS[id];
    if (!m || CM.geoReady(id)) return Promise.resolve(m || null);
    if (!geoLoads[id]) geoLoads[id] = (async function () {
      let full = await requestGeo(m, false);
      if (!full) {
        await new Promise(function (resolve) { setTimeout(resolve, 400); });
        full = await requestGeo(m, true);
      }
      if (!full) {
        const error = new Error('地图数据载入失败：' + (m.data.city || id));
        error.code = 'GEO_LOAD'; error.file = m.geo.file;
        throw error;
      }
      for (const key of GEO_HEAVY) m.geo[key] = full[key];
      return m;
    })().finally(function () { delete geoLoads[id]; });
    return geoLoads[id];
  };
  // 占用期间（缩略图绘制中）不释放；当前地图与正在进行的进度所在地图始终保留（载入别的存档失败时要切回）
  CM.holdGeo = function (id) {
    geoHold[id] = (geoHold[id] || 0) + 1;
    return CM.loadGeo(id).catch(function (e) { CM.unholdGeo(id); throw e; });
  };
  CM.unholdGeo = function (id) { geoHold[id] = Math.max(0, (geoHold[id] || 0) - 1); CM.releaseGeo(id); };
  CM.releaseGeo = function (id) {
    const m = MAPS[id], G = m && m.geo;
    if (!G || !G.file || !G.water || id === CM.mapId || geoHold[id] > 0 || CM.game?.mapId === id) return;
    for (const k of GEO_HEAVY) delete G[k];
    if (CM.Geo && CM.Geo.forget) CM.Geo.forget(G);   // 已解码的几何同样释放
  };
  // 进入新进度、回到主菜单时释放其余地图（main.js）
  CM.releaseGeos = function () { for (const id in MAPS) CM.releaseGeo(id); };
  CM.mapId = null;
  CM.useMap = function (id, preserveMetroCache) {
    const m = MAPS[id] || MAPS.jn;
    if (CM.mapId === m.id && CM.GEO === m.geo) return m;
    if (!CM.geoReady(m.id)) throw new Error('地图数据尚未载入：' + m.name);
    CM.mapId = m.id;
    for (const k of Object.keys(CM.DATA)) delete CM.DATA[k];
    Object.assign(CM.DATA, m.data);
    CM.GEO = m.geo;
    for (const k of CFG_KEYS) CFG[k] = k === 'START' ? Object.assign({}, m.cfg.START) : m.cfg[k];
    if (CM.Geo) CM.Geo.init();
    if (!preserveMetroCache && CM.Metro && CM.Metro.clearCaches) CM.Metro.clearCaches();
    return m;
  };
  CM.curMap = function () { return MAPS[CM.mapId] || MAPS.jn; };
  // 货币时期：cfg.money.eras = [{ from: [年, 月], unit, wan, yi, sym, code, div }, …]（div 为每 1 显示单位折合的内部记账单位）。
  // 内部金额（资金、债务、票价、造价、账本）始终使用开局货币记账，不因货币改革改写；显示、票价滑块与图表按当期货币折算
  CM.moneyAt = function (mp, y, m) {
    const base = mp.cfg.money; if (!base || !base.eras) return base;
    let cur = base; const ym = U.ymIndex(y, m || 1);
    for (const e of base.eras) if (ym >= U.ymIndex(e.from[0], e.from[1] || 1)) cur = e;
    if (cur === base) return base;
    return Object.assign({}, base, cur, { eras: base.eras, baseUnit: base.unit });
  };
  CM.applyMoneyEra = function (y, m) {
    const mo = CM.moneyAt(CM.curMap(), y, m), prev = CFG.money;
    CFG.money = mo;
    return !prev || prev.code !== mo.code || (prev.div || 1) !== (mo.div || 1);
  };
  // 票价滑块范围（当前显示货币）：fareRange.scale 时按本城造价指数随年代放大（长时间跨度、物价变化大的地图），再按货币时期折算，步长取整到 1-2-5
  const nice = function (v) { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  CM.fareRangeNow = function (g) {
    const R = CFG.fareRange, div = (CFG.money && CFG.money.div) || 1;
    if (!R.scale || !g) return div === 1 ? R : { min: R.min / div, max: R.max / div, step: R.step / div };
    const k = g.econ.costIndex(g.clock.y) / div, step = nice(R.step * k);
    return { min: 0, max: Math.max(step * 4, Math.round(R.max * k / step) * step), step: step };
  };

  // 缩略图由地理底图预先生成，选图、简报与载入动画共用当前主题的图片。
  CM.mapThumb = function (id, theme) {
    return MAPS[id] ? 'img/map-thumbs/' + id + '-' + (theme === 'dark' ? 'dark' : 'light') + '.webp' : null;
  };
  CM.thumbInto = function (img, id, theme) {
    const src = CM.mapThumb(id, theme);
    if (src) img.src = src;
    return img;
  };
  // 返回主菜单或启动阶段：仅切换默认地图的元数据与配置，不强制同步载入完整 geo_jn.js
  CM.resetDefaultMap = function () {
    if (CM.geoReady('jn')) { CM.useMap('jn'); return; }
    const m = MAPS.jn;
    if (!m) return;
    CM.mapId = null;
    for (const k of Object.keys(CM.DATA)) delete CM.DATA[k];
    Object.assign(CM.DATA, m.data);
    CM.GEO = m.geo;
    for (const k of CFG_KEYS) CFG[k] = k === 'START' ? Object.assign({}, m.cfg.START) : m.cfg[k];
  };
  CM.resetDefaultMap();
})(window.CM);
