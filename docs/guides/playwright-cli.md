# Playwright CLI 本机工具说明

本机安装 `@playwright/cli` 0.1.25，命令为 `playwright-cli`。安装为用户级全局工具，不是 demo 或 Widget 的运行依赖；复制项目到其他环境仍可直接打开 demo，无需安装 Node.js。

检查命令：

```powershell
playwright-cli --version
playwright-cli --help screenshot
```

CLI 提供 `screenshot --filename <路径> --full-page`，也支持针对组件截图。截图归档遵循 [AGENTS.md](../../AGENTS.md)：需求截图放在 `assets/screenshots/<需求编号>/`，嵌入对应需求文档。

## 画布 demo 的截图

在仓库根目录启动仅监听本机的服务：

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory demo
```

访问 `http://127.0.0.1:8000/`。2026-11-24 已加载并保存首页和方案配置弹窗截图，证据见 [REQ-005](../requirements/REQ-005-2026-11-24-widget-requirements.md)。

2026-12-09 起，REQ-005、REQ-006 的交互截图、[REQ-009](../requirements/REQ-009-2026-12-09-workflow-progress-and-waiting-input.md) 的节点进度截图和 [REQ-010](../requirements/REQ-010-2026-12-09-widget-size-specs.md) 的尺寸规格截图统一由走查脚本生成；2026-12-11 起，[REQ-011](../requirements/REQ-011-2026-12-11-completed-task-rerun.md) 的重新执行截图也由该脚本生成。在仓库根目录打开浏览器并运行：

```powershell
playwright-cli open http://127.0.0.1:8000/
playwright-cli run-code --filename docs/guides/scripts/todo-widget-walkthrough.js --raw
```

[走查脚本](scripts/todo-widget-walkthrough.js) 用真实点击依次完成执行方案创建、下发、参数查看、进度推进、尺寸规格切换和已完成任务的重新执行，把截图写入 `assets/screenshots/` 下的 CL-005、CL-006、REQ-006、REQ-009、REQ-010、REQ-011 目录，并返回每一步的状态检查结果；截图前会把进行中节点的闪烁动画定格在亮起状态。演示数据初始没有已完成的任务，脚本会先下发一项待办并等待约 33 秒。脚本依赖演示数据的默认状态和模拟节奏，页面调整后需同步修改。单次运行只代表脚本覆盖到的路径，其余浏览器和真实 AgentSpace 宿主需另行验证；REQ-009 的改动前截图无法由脚本生成。

## 行云Next Widget 的走查截图

行云Next 的五个 Widget 需要 Vite 编译，不能用静态服务预览。2026-12-09 按 [REQ-008](../requirements/REQ-008-2026-12-09-xingyun-next-widget-split.md) 拆分时，使用下面的流程完成截图和布局检查。

1. 在需要验证的 Widget 目录执行 `npm ci` 和 `npm run dev -- --port <端口> --strictPort --host 127.0.0.1`。五个 Widget 依次使用 5181（myWorkbench）、5182（teamSpace）、5183（versionSpace）、5184（maintenanceSpace）、5185（harness）。
2. 在仓库根目录打开浏览器并运行走查脚本：

```powershell
playwright-cli open http://127.0.0.1:5181/
playwright-cli run-code --filename docs/guides/scripts/xingyun-next-walkthrough.js --raw
```

[走查脚本](scripts/xingyun-next-walkthrough.js) 用真实点击依次进入各 Widget 的主要页面、弹窗和详情，在 1440×900、790×900、390×844 三种视口下截图到 `assets/screenshots/xingyun-next-walkthrough/`（相对启动目录，按需移动到需求截图目录），并返回每一步的布局检测结果：内容是否被裁切、页面是否出现横向滚动、文字是否被截断、可点击元素是否互相遮挡、弹窗是否超出 Widget 容器，以及控制台报错。

脚本中的端口、步骤和选择器对应 REQ-008 拆分后的页面结构；页面调整后需同步修改脚本。单次运行只代表脚本覆盖到的路径，其余视口、其他浏览器和真实 AgentSpace 宿主需另行验证。截图和检测结果应如实记入需求文档，未覆盖的部分明确说明。
