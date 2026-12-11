# Aphelios Widget：需求与交互设计

本仓库提供 Widget 离线 demo、需求规格和页面交互设计。画布模拟 AgentSpace Host；顶部只配置演示环境，业务操作归属于各 Widget。

## 文档入口

- [文档管理与完整导航](docs/README.md)：分类职责及本次整理去向。
- [需求规格](docs/requirements/README.md)：当前业务规则与验收标准。
- [Widget 需求规格](docs/requirements/REQ-005-2026-11-24-widget-requirements.md)：业务规则、关键流程、截图及验收标准。
- [Workflow 节点进度与待输入状态](docs/requirements/REQ-009-2026-12-09-workflow-progress-and-waiting-input.md)：任务节点进度展示和“待输入”状态。
- [Widget 尺寸规格](docs/requirements/REQ-010-2026-12-09-widget-size-specs.md)：本轮新增的大、中、小三种尺寸规格，含中规格紧凑列表、小规格状态统计和完整视图。
- [已完成任务重新执行](docs/requirements/REQ-011-2026-12-11-completed-task-rerun.md)：任务显示“已完成”但 Agent 生成的内容不正确时，可以重新执行；任务追踪保留历次任务。
- [编写规范](docs/guides/requirements-standard.md)与 [AGENTS.md](AGENTS.md)：协作及交付流程。

## 目录

```text
aphelios-widget/
├── demo/                    # 可运行页面
├── docs/
│   ├── requirements/        # 当前需求规格
│   ├── guides/              # 规范、模板、调测方法
│   └── reference/           # 原始输入材料
└── assets/
    ├── design/              # 原始设计图
    └── screenshots/         # 实际页面截图
```

## 启动与调测

从仓库根目录运行：

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory demo
```

打开 [本地页面](http://127.0.0.1:8000/)。服务只提供 demo 目录，仅允许本机访问。也可直接打开 demo/index.html 自行查看；自动调测统一使用 HTTP。

页面支持演示 Widget 尺寸切换（大通栏、中 2:1、小 1:1）、演示部门切换、待办筛选、详情、模拟下发和空间执行方案管理。对象和空间是样例，配置保存在页面内存，刷新后恢复；不会实际发送 Webhook 或连接 AgentSpace。真实对象跳转使用数据中的 HTTP(S) sourceUrl，未配置时如实提示。任务下发后会模拟显示 Workflow 的节点进度（已完成为绿色、进行中为闪烁黄灯、待执行为灰色），流程等待输入时任务状态显示“待输入”；已完成的任务可以在列表或详情中重新执行，重新执行会生成新的 Agent 任务，任务追踪保留历次任务。进度为演示模拟，不连接 AgentSpace。

页面运行时的图片、图标等素材使用 `demo/assets/` 下的本地文件及相对路径，随页面代码一同提交，便于整体复制到公司环境；原始参考和验收截图单独保存在仓库根目录的 assets 下。
