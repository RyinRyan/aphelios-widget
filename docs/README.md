# 文档导航与管理

| 目录 | 用途 | 入口 |
|---|---|---|
| requirements | 当前有效需求，包含规则、交互、截图和验收 | [需求索引与当前规格](requirements/README.md)；近期新增 [已完成任务重新执行](requirements/REQ-011-2026-12-11-completed-task-rerun.md)、[Widget 尺寸规格](requirements/REQ-010-2026-12-09-widget-size-specs.md) 和 [Workflow 节点进度与待输入状态](requirements/REQ-009-2026-12-09-workflow-progress-and-waiting-input.md) |
| guides | 文档规范、模板和调测方法 | [编写规范](guides/requirements-standard.md) |
| reference | 用户提供的原始输入，不等同当前规格 | [参考说明](reference/README.md) |

## 维护规则

同一需求只维护一份当前规格，每轮澄清更新该文件、版本记录、demo 和关键截图；独立新需求才新建文档。已取代文档合并有效内容、修正引用后删除，不在工作目录保留作废副本；通过 Git 查询历史。

本次已合并删除 REQ-001～REQ-004，移除 CL-002/004/005 及其索引、重复变更模板、旧 CL-003/004 过渡截图。有效规则和当前截图已收入完整需求。原始后台设计 V2.0 是用户提供的参考材料，不属于作废需求，因此保留并明确其参考身份。

本次未修改业务页面，不生成重复截图。
