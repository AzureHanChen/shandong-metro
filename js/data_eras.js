'use strict';
// 山东专题版地图数据初始化同步
(function (CM) {
  const m = CM.MAPS && CM.MAPS[CM.mapId || 'jn'];
  if (m && m.data) Object.assign(CM.DATA, m.data);
})(window.CM);
