# 行云Next Widget（五个独立 Widget）

REQ-008 · 创建于 2026-12-09 · 更新于 2026-12-09 · 当前规格与页面验证报告见 [REQ-008](../docs/requirements/REQ-008-2026-12-09-xingyun-next-widget-split.md)

原「行云Next 端到端工作台」单组件已拆分为五个可独立发布、独立复制的 Widget。每个 Widget 都不再包含左侧导航树和顶部栏，页面区直接铺满宿主提供的容器；各 Widget 之间不再互相跳转。

| 目录 | Widget | 内容 |
|---|---|---|
| [myWorkbench](myWorkbench/README.md) | 我的工作台 | 指标、按段分组的待办、关键事件、最近作业 |
| [teamSpace](teamSpace/README.md) | 团队空间 | 四段交付地图、段间移交、阻塞落人 |
| [versionSpace](versionSpace/README.md) | 版本空间 | 版本驾驶舱、需求全景、里程碑与交付、质量与知识 |
| [maintenanceSpace](maintenanceSpace/README.md) | 维护空间 | 维护待办、网上问题台账、七步处理流、局点地图、知识沉淀、任务追踪 |
| [harness](harness/README.md) | 工程面 | Harness 工程师视角的运行总览、工作流编排、事件、Agent、运行、门禁、资源 |

## 目录结构

每个目录都是完整的 Widget 工程：package.json、manifest.json、index.js、Card.vue、源码、样式、图标和 widget.test.js，可以单独复制使用。接入方式见各目录的 README。

以下文件在各目录中各有一份相同副本，修改后需同步到其余目录：

- 五个目录都有：mockData.js、icons.js、common.js、base.css、Card.vue、index.js、vite.config.js。
- myWorkbench、teamSpace、versionSpace 另有：taskDetail.js、taskDetail.css，即点任务卡进入的「任务作业现场」详情页；详情页右上角的「返回」回到各自 Widget 的列表页。

## 运行、打包与验证

在任一 Widget 目录内执行：

```powershell
npm ci
npm run dev      # 独立预览，index.html 仅用于挂载组件
npm test         # 构建后在 jsdom 中检查双实例隔离与主要交互
```

npm run build 生成 dist/index.esm.js、manifest.json 和 assets/icon.svg，宿主需解析外部依赖 vue。manifest 中的发布者、名称和默认 12 × 10 网格为演示配置，上架前需核实。

页面中的身份、人员和业务数据均为演示样例，保存在各组件实例的内存中，刷新后重置；五个 Widget 的演示状态彼此独立，不连接真实系统，未在 AgentSpace 上架验证。

## 变更记录

| 日期 | 需求 | 内容 |
|---|---|---|
| 2026-12-08 | REQ-007 v1.0 | 新增行云Next 工作台 Widget |
| 2026-12-09 | REQ-007 v1.1 | 改为独立 Vue 组件，限定在独立目录 |
| 2026-12-09 | REQ-008 | 拆分为五个独立 Widget，移除侧栏与顶部栏，删除跨 Widget 入口 |
| 2026-12-09 | REQ-008 v1.1 | 删除「我的工作台」顶部的决策横幅及其中的决策按钮，确认归因的入口保留在测试段作业现场 |

## 交互原型

[个人待办与团队空间](prototypes/team-space/index.html)是独立 HTML 演示，使用本机模拟数据，不参与五个 Widget 的发布。见 [REQ-012](../docs/requirements/REQ-012-2026-12-17-team-space-prototype.md)。
