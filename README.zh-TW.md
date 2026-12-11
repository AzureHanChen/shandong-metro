# 城市與地鐵 · 山東七市專題版（Shandong Metro）

[简体中文](README.md) · **繁體中文**

在山東七座真實城市規劃並經營地鐵。從第一座車站開始，連接住宅區、商圈、校園與機場，隨都市發展擴張路網。「經營挑戰」需要平衡建設、營運成本、票價與撥款。「自由建造」可自選起始年份，也可選擇解鎖全圖建設。

本專案由 AzureHanChen 維護，是 VinsonFung《城市與地鐵》的非官方、非商業修改版，保留原作者版權、使用許可與第三方聲明。

- [線上遊玩山東版](https://metro.kirai.cn/) · [由阿里雲 ESA 提供服務](https://www.aliyun.com/product/esa)
- [改編維護者](https://www.kirai.cn/) · [原版專案](https://github.com/VinsonFung/city-and-metro) · [遊玩原版](https://city-and-metro.pages.dev/)

## 收錄城市

地圖採用 OpenStreetMap 地理資料與行政區、街道邊界。各城市預設從 2000 年開局，包含歷史事件與 2026–2040 年的規劃展望。

| 城市 | 地圖範圍（250 m／格） | 特色與時間演進 |
| --- | --- | --- |
| **濟南** | `64 × 52 km`（`256×208`） | 明府城保泉限挖、跨黃河起步區、全運會帶動東擴、米字形高鐵與 2027 年遙牆機場第二跑道展望 |
| **青島** | `66 × 60 km`（`264×240`） | 膠州灣跨海橋隧、2008 年奧運帆船賽、2021 年流亭機場轉場至膠東國際機場、第二條海底隧道展望 |
| **煙台** | `64 × 42 km`（`256×168`） | 60 公里山海走廊、2015 年萊山機場轉場至蓬萊國際機場、八角灣與黃渤海新區 |
| **淄博** | `58 × 54 km`（`232×216`） | 張店、周村、臨淄、淄川、桓台、博山六大組團、老工業基地轉型與齊盛湖、科學城展望 |
| **臨沂** | `50 × 50 km`（`200×200`） | 沂河與祊河兩河三岸、北城跨河發展、臨沂商城、沂河新區及高鐵展望 |
| **濰坊** | `52 × 46 km`（`208×184`） | 適合新手的平原十字格局、白浪河兩岸、高新區東擴與高鐵樞紐 |
| **濟寧** | `60 × 50 km`（`240×200`） | 運河古城任城、太白湖新區、濟寧高新區，以及兗州、曲阜與鄒城等組團 |

## 本機建置與預覽

需要 Node.js 20 或更新版本。建置使用 Node.js 內建模組。

```bash
node scripts/build.mjs
cd dist && python3 -m http.server 8080
```

在專案根目錄執行 `node scripts/test-map-opening.mjs` 可驗證區域開放與設站限制。

若需從 OpenStreetMap 重新產生底圖，可在專案根目錄執行下列指令。

```bash
python3 scripts/gen-shandong-geo.py jn qd yt zb ly wf jng
```

更新底圖後，使用 Playwright 和 Chromium 執行 `node scripts/gen-map-thumbnails.mjs` 重新產生選圖縮圖。可用 `CM_PLAYWRIGHT` 和 `CM_BROWSER` 指定既有安裝的位置。

## 版權與許可

**Copyright © 2026 VinsonFung。保留所有權利，嚴禁商業使用。**

遊戲核心引擎與美術遵循[非商業使用許可 1.0](LICENSE.txt)。山東七市的 OpenStreetMap 地理資料（`js/geo_*.js`）依 [ODbL 1.0](licenses/ODbL-1.0.txt) 提供。詳見[第三方聲明](THIRD_PARTY_NOTICES.txt)。
