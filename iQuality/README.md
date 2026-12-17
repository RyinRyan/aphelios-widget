# iQuality · 版本 QA

使用 Node 22.12+，在本目录执行 `npm ci`、`npm run dev`，访问终端打印的本机地址。用 `npm test` 校验样例数据与隔离，用 `npm run build` 生成组合页和五个独立包。可用 `python -m http.server 8000 --bind 127.0.0.1 --directory dist` 预览构建结果。

| 组件 | 单独预览参数 | 职责 |
|---|---|---|
| products | ?widget=products | 按质量领域选择工具 |
| todo | ?widget=todo | 按阶段筛选及模拟完成 |
| risk | ?widget=risk | 风险分级与复评 |
| matrix | ?widget=matrix | 浏览八个里程碑及作业目标 |
| desktops | ?widget=desktops | 产品线导航 |

每个 dist 子目录包含 manifest.json、assets/icon.svg 和默认导出 Vue 3 组件的 index.esm.js，宿主提供 vue。发布标识与网格为样例。组合页将 model.js 的 createBoard() 返回值作为 board 属性传给三个作业组件，切换版本时用版本号作 key 重置局部状态。不传时各组件独立。入口组件接收 urls 属性，按显示名称映射 HTTP(S) 地址。

演示数据保存在内存，刷新重置。未连接真实系统。详见 [REQ-012](../docs/requirements/REQ-012-2026-12-15-iquality.md)。
