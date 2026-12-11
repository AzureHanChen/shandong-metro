# 城市与地铁 · 山东七市专题版（Shandong Metro）

**简体中文** · [繁體中文](README.zh-TW.md)

> **声明**：本项目是基于 **[VinsonFung/city-and-metro](https://github.com/VinsonFung/city-and-metro)** 的**非官方、非商业修改版**，完整保留原作者版权声明、[非商业使用许可证 1.0](LICENSE.txt) 与 [第三方许可声明](THIRD_PARTY_NOTICES.txt)。严禁用于任何商业用途。

- **在线游玩**：[https://metro.kirai.cn/](https://metro.kirai.cn/)（由 [阿里云 ESA](https://www.aliyun.com/product/esa) 驱动）
- **改编维护**：[AzureHanChen](https://www.kirai.cn/)（[www.kirai.cn](https://www.kirai.cn/)）
- **原版项目**：[VinsonFung/city-and-metro](https://github.com/VinsonFung/city-and-metro)（[在线原版](https://city-and-metro.pages.dev/)）

---

## 收录城市（山东 7 座大都市圈）

移除原版 16 座城市与新手教程，全部替换为基于真实 OpenStreetMap（ODbL 1.0）地理底图与真实行政区/街道边界制作的山东 7 市（2000 年起，含 2026–2040 规划展望）：

| 城市 | 地图范围（250 m/格） | 核心特色与时间演进 |
| --- | --- | --- |
| **济南** | `64 × 52 km` (`256×208`) | 明府城保泉限挖、北跨黄河起步区、全运会奥体东拓、米字高铁与 2027 遥墙机场二期双跑道展望 |
| **青岛** | `66 × 60 km` (`264×240`) | 环胶州湾跨海桥隧、2008 奥帆赛、**2021 流亭机场关闭转场胶东国际机场**、2027 胶州湾第二海底隧道展望 |
| **烟台** | `64 × 42 km` (`256×168`) | 60 公里山海走廊、**2015 莱山旧机场关闭转场蓬莱国际机场**、八角湾与黄渤海新区 |
| **淄博** | `58 × 54 km` (`232×216`) | 张店、周村、临淄、淄川、桓台、博山六大组团、老工业基地转型与齐盛湖/科学城展望 |
| **临沂** | `50 × 50 km` (`200×200`) | 沂河与祊河两河三岸、北城跨河崛起、临沂商城、沂河新区与日兰/潍宿高铁展望 |
| **潍坊** | `52 × 46 km` (`208×184`) | 平原十字骨架（新手友好）、白浪河两岸、高新区东扩与济青/潍烟/津潍高铁枢纽 |
| **济宁** | `60 × 50 km` (`240×200`) | 运河古城任城、太白湖新区、济宁高新区与兖州、曲阜（曲阜东站）、邹城四城组团 |

---

## 本地构建与运行

需要 Node.js 20+（零第三方 npm 依赖）：

```bash
# 构建静态产物到 dist/ 并执行完整性与特色机制校验
node scripts/build.mjs

# 本地预览
cd dist && python3 -m http.server 8080
```

运行 `node scripts/test-map-opening.mjs` 可检查片区开放与设站限制。

### 重新从 OpenStreetMap 生成地理底图（可选）

```bash
python3 scripts/gen-shandong-geo.py jn qd yt zb ly wf jng
```

地理底图更新后，用 Playwright 和 Chromium 运行 `node scripts/gen-map-thumbnails.mjs` 重新生成选图缩略图。可用 `CM_PLAYWRIGHT` 和 `CM_BROWSER` 指定已有安装的位置。

---

## 许可与致谢

- 游戏核心引擎与美术版权归原作者 **VinsonFung** 所有，继续遵循 [LICENSE.txt](LICENSE.txt)（**非商业使用许可证 1.0**）。
- 山东七市预处理地理数据（`js/geo_*.js`）源自 OpenStreetMap，按 **ODbL 1.0** 提供，详见 [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt) 与 [licenses/ODbL-1.0.txt](licenses/ODbL-1.0.txt)。
