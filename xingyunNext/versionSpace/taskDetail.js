/* 行云Next Widget 公共副本：任务作业现场（点任务卡进入的详情页）。
   含此模块的 widget 目录各放一份（内容完全相同），修改后同步到其余目录。 */
import { ICO } from './icons.js'
import { createMockData } from './mockData.js'
import { pill, tag } from './common.js'

const { PEOPLE, VERSION } = createMockData()

/* ============ 任务体系（按段四种形态） ============ */
export function createTaskDetail({ S, toast, openModal, evidenceModal, EVIDENCE, backLabel }) {
  const TASKS={
   'T-DES-0109':{type:'design',seg:'设计段',name:'告警阈值模板批量导入 · 需求分析与设计',owner:'zeng',agent:'DesignHarness',
     ir:'IR-2026-0109',status:()=>S.diagnosisConfirmed?'已交付':'设计完成·待交接',
     steps:['RR 需求整理','5W2H 澄清','IR 需求分析','SR 提炼','AR 软件设计','实验设计/TR2','交付件归档'],
     stepStatus:['done','done','done','done','done','done','done']},
   'T-DEV-SVC':{type:'dev',seg:'开发段',name:'AR-2026-0782 告警规则引擎微服务改造',owner:'qin',agent:'TSDD Agent',
     ar:'AR-2026-0782',status:()=>S.retestPassed?(S.regressionApproved?'回归通过':'回测通过·待审定'):'自主循环中',
     steps:['实现计划','任务细化','用例确认','调测项对齐','开发实现','代码检视','UT 校验','环境调测','提交 MR','MR 审核','确认归档'],
     stepStatus:['done','done','done','done','run','todo','todo','todo','todo','todo','todo'],
     gates:[5,6,7,9]},
   'T-TST-REG':{type:'test',seg:'测试段',name:'批量导入性能 · 测试策略与回归',owner:'li',agent:'TestAgent',
     status:()=>S.regressionApproved?'回归结论已审定':S.retestPassed?'回测通过·待审定':S.diagnosisConfirmed?'修复回测中':'回归执行中',
     steps:['测试策略','测新用例设计','影响分析圈旧','回归执行','缺陷归因','回归评估'],
     stepStatus:['done','done','done','done','fail','todo']},
   'T-MNT-ONL':{type:'maint',seg:'维护段',name:'存量局点阈值下发失败 · 网上问题',owner:'zhang',agent:'RMT Agent',
     status:()=>'定位与萃取中',
     steps:['问题受理','已知推荐','未知定位','人工确认','萃取入库','挂载地图','报告'],
     stepStatus:['done','done','done','run','todo','todo','todo']}
  };

  /* 从本 widget 的列表进入作业现场；返回入口由 widget 自行处理 */
  function openTask(id) {
    S.task = id; S.taskTab = 'flow'
    const tk = TASKS[id]
    if (tk.type === 'design') S.dseg = 0      /* 设计段默认节点①RR */
    if (tk.type === 'dev') S.dseg = 4         /* 开发段默认节点⑤开发实现（自主循环当前位） */
    toast(`进入${tk.seg} · 已定义作业流现场`)
  }

  function renderTask(){
    const tk=TASKS[S.task];if(!tk)return '';
    const p=PEOPLE[tk.owner];
    let body='';
    if(tk.type==='design')body=taskDesign(tk);
    else if(tk.type==='dev')body=taskDev(tk);
    else if(tk.type==='test')body=taskTest(tk);
    else body=taskMaint(tk);
    return `
  <div class="task-hero">
    <div class="th-top"><div class="th-eyebrow">${tk.seg} · 任务作业现场</div><button class="task-back" data-action="task-back">← 返回${backLabel}</button></div>
    <h2>${tk.name}</h2>
    <p>已定义作业流 · 执行主体 ${p.name}（${p.role}）· 协作 Agent：${tk.agent}</p>
    <div class="th-meta">${tag('流程约束已挂接','blue')}${tag('证据可回溯','purple')}${tk.gates?tag('4 道 LLM 门禁','amber'):''}</div>
  </div>
  <div class="tabbar"><div class="tab ${S.taskTab==='flow'?'active':''}" data-action="task-tab" data-tab="flow">作业流</div><div class="tab ${S.taskTab==='ctx'?'active':''}" data-action="task-tab" data-tab="ctx">上下文与交接</div><div class="tab ${S.taskTab==='ev'?'active':''}" data-action="task-tab" data-tab="ev">证据</div></div>
  ${S.taskTab==='flow'?body:S.taskTab==='ctx'?taskCtx(tk):taskEv(tk)}`
  }

  /* ---- 设计段流 ---- */
  /* 7 节点作业详情数据（IA 复用【设计段】原型：信息/步骤 + 交互分析 + 生成物三栏） */
  const DSEG=[
   {key:'rr',ico:'1',title:'RR 需求整理',skill:'jdc-skill',who:'AI · 自动拉取',meta:'RR-2026052706021 · 告警阈值模板批量导入（成都联通实验局）',
    info:[['需求描述','【NCE】阈值模板批量导入：割接窗口内批量下发阈值模板'],['客户要求','成都联通实测：2000 条需 8 分钟占满割接窗口；目标 5000 条 ≤30s'],['现有差距','单条串行下发，无分片并行；校验在导入后，失败无法逐条定位'],['需求价值','压缩割接窗口占用，支撑一线批量交付效率']],
    steps:[['RR 结构化解析','识别四要素，标记信息缺口 2 项'],['5W2H 信息补全','AI 补全 → 标注待确认项（峰值口径）'],['AI 需求评审','按领域可配置规则（不涉及写明即可）'],['人工审核确认','SE 确认割接窗口与峰值决策点'],['生成 jdc-req.md','交付件落工作空间']],
    chat:[['ai','jdc-skill','已完成 RR-2026052706021 结构化解析。识别信息缺口 2 项：① HowMuch（5000 条是否为峰值上限）；② 失败率口径。已基于历史同类需求给出建议值，请确认或修订。'],
          ['human','SE · 曾观音','峰值 5000 条确认（成都联通三期扩容后规模）；失败率口径验收阶段补充。'],
          ['ai','jdc-skill','收到。jdc-req.md 已生成，AI 评审 2 条意见均为提醒项（不涉及已写明）。审核通过后自动同步 CloudReq 生成 IR-2026-0109（IF-03）。']],
    out:['g:# jdc-req · RR-2026052706021','g:## 需求描述','告警阈值模板批量导入：割接窗口内 5000 条 ≤30s','g:## 5W2H','Who: 网络部署/一线交付工程师','When: V100R027C10（成都联通实验局）','Why: 2000 条 8 分钟占满割接窗口，批量效率不达一线要求','Where: ON Toolkit 告警阈值管理','What: 批量导入阈值模板，5000 条 ≤30s','How: 分片并行 + 校验前置（待 IR 阶段细化）','HowMuch: 单批次 5000 条（峰值，已确认）','g:## 结论','建议审核通过 → 同步 CloudReq'],
    assets:[['CloudReq 原始需求','已拉取','green'],['历史同类需求（批量导入）','已对标','green'],['UFAD 性能口径','已参考','green']]},
   {key:'5w2h',ico:'2',title:'5W2H 澄清',skill:'ir-5w2h',who:'SE 审 · 人工 Gate',meta:'IR-2026-0109 · 七要素结构化 · 割接窗口与峰值口径强制确认',
    info:[['执行主体','AI 结构化 + 曾观音确认（人工 Gate）'],['强制确认项','5000 条峰值上限 · 失败率口径（未确认不放行）'],['落账交付件','ir-req-analysis.md §1 5W2H · §2.1 验收口径'],['评审左移','澄清过程即评审，非事后集中评审']],
    steps:[['七要素分解','Who/When/Why/Where/What/How/HowMuch 逐项落账'],['缺口标注','峰值上限与失败率口径标为待确认'],['人工确认','曾观音确认峰值 5000 + 验收补充'],['口径更新','验收口径写入 ir-req-analysis.md §2.1'],['重新评审','更新后自动重评 → 通过']],
    chat:[['ai','ir-5w2h','基于成都联通实验局反馈补全 5W2H：Why 割接窗口 00:00-02:00，导入 2000 条需 8 分钟占满窗口；What 5000 条 ≤30s；How 分片并行 + 校验前置。W待确认：5000 条是否为峰值上限？失败率口径？'],
          ['human','SE · 曾观音','峰值 5000 条确认；补充验收：校验失败率 ≤1%，失败项逐条给原因报告。'],
          ['sys','SYS','已更新 ir-req-analysis.md §2.1 验收口径（≤30s + ≤1% + 逐条报告），重新评审通过']],
    out:['g:# ir-req-analysis.md（节选）','g:## 5W2H','Who: 网络部署/一线交付工程师（SE 复核）','When: V100R027C10 · 割接窗口 00:00-02:00','Why: 2000 条 8 分钟占满窗口 → 批量效率不达一线要求','What: 5000 条 ≤30s（峰值已确认）','How: 分片并行 + 校验前置','g:## §2.1 验收口径','导入 5000 条 ≤30s；失败率 ≤1%；失败项逐条原因报告'],
    assets:[['割接窗口基线（成都联通）','已加载','green'],['ir-req-analysis.md','已更新','green']],
    more:{act:'open-evidence',ev:'EV-CHAT-5W2H',label:'5W2H 全文 ↗'}},
   {key:'ir',ico:'3',title:'IR 需求分析',skill:'ir-skill · 15 子 Skill',who:'AI · 8 步全自动',meta:'IR-2026-0109 · 场景/用例/DFX/安全四维分析 → checker-ir 放行',
    info:[['场景分析','命中存量「告警阈值配置」3 场景，无新增（直通）'],['用例分析','UC-模板批量导入（11 字段），异常分支 3a/5a 覆盖'],['DFX 分析','性能维（5000 条 ≤30s）置顶 + 冲突消解'],['安全分析','STRIDE 2 项 → 校验前置化解']],
    steps:[['ir-5w2h 结构化','七要素分解 · 阈值导入 5W2H 落账'],['ir-group 分类决策','标准需求 · 全分析链路'],['ir-scenario 场景分析','命中存量场景，无新增（直通）'],['ir-usecase 用例分析','UC-模板批量导入（11 字段），异常 3a/5a'],['ir-security / fmea / dfs','STRIDE · 割接窗口失效模式（IF-09/11 比对）'],['ir-dfx 汇总','五维汇总 · 性能维（≤30s）置顶 + 冲突消解'],['checker-ir 检查','三维检查 P0=0 ✓ · 放行'],['ir-create-sr SR 提炼','3 条 SR 统一编号 · 追溯 100%']],
    chat:[['ai','ir-skill','场景分析：命中「告警阈值配置」存量场景 3 个，无新增（无需确认，直通）。UC-模板批量导入已展开（11 字段），异常分支 3a（格式非法）/5a（冲突超限）已覆盖。'],
          ['ai','ir-security','STRIDE 分析完成：仿冒/篡改风险 2 项 → 关联校验前置化解（导入前逐条校验，失败拒绝不入写库路径）。'],
          ['ai','checker-ir','三维检查完成 · P0=0 ✓（完整性/准确性/一致性全过），放行进入 SR 提炼。']],
    out:['g:# 需求分析说明书 · IR-2026-0109','g:## 场景分析','命中存量「告警阈值配置」3 场景，无新增','g:## 用例分析','UC-模板批量导入（Actor/前置/主成功/扩展 3a·5a）','g:## DFX 分析','性能：5000 条 ≤30s（割接窗口）置顶','安全：STRIDE 2 项 → 校验前置化解','g:## 功能影响列表','新增 1 / 修改 2','g:## 需求分解列表（SR）','SR-2026-0344/0347/0348（统一编号+追溯）'],
    assets:[['告警阈值配置场景树','命中存量','green'],['北向性能基线 v2.1','已加载','green'],['STRIDE 安全基线','已比对','green'],['割接窗口失效模式库','已比对','green']],
    more:{act:'ir-workbench',label:'8 步全录 ⤢'}},
   {key:'sr',ico:'4',title:'SR 提炼',skill:'ir-create-sr',who:'AI · 统一编号',meta:'IR-2026-0109 → SR-2026-0344 / 0347 / 0348 · IR↔SR 追溯 100%',
    info:[['SR-2026-0344','阈值模板分片并行导入（核心 SR · 性能主路径）'],['SR-2026-0347','导入模板格式校验与错误报告（校验前置）'],['SR-2026-0348','阈值规则冲突检测（安全维 STRIDE 消解产物）'],['追溯','IR↔SR 双向 100% · 已挂版本空间需求树']],
    steps:[['需求分解','IR-2026-0109 → 3 条 SR（功能/校验/安全各一）'],['统一编号','挂接版本空间需求分解树'],['追溯校验','IR↔SR 双向追溯 100%（14 项门控之一）'],['冲突消解','性能维与安全维冲突 → 校验前置消解'],['资产回刷','SR 回刷行云设计资产（IF-10）']],
    chat:[['ai','ir-create-sr','SR 提炼完成：共 3 条（0344 性能主路径 / 0347 校验前置 / 0348 安全消解），统一编号，IR↔SR 追溯 100%。'],
          ['sys','SYS','SR-2026-0344/0347/0348 已挂入版本空间分解树（需求全景可下钻），AR 拆分由后续 ar-skill 承接。']],
    out:['g:# SR 分解 · IR-2026-0109','g:## SR-2026-0344','阈值模板分片并行导入 · 核心性能 SR（5000 条 ≤30s）','g:## SR-2026-0347','导入模板格式校验与错误报告 · 校验前置','失败率 ≤1% + 逐条原因报告','g:## SR-2026-0348','阈值规则冲突检测 · 安全维 STRIDE 消解产物','g:## 追溯','IR-2026-0109 ↔ SR-0344/0347/0348 · 双向 100% ✓'],
    assets:[['版本空间需求分解树','已挂接','green'],['行云 SR 资产','已回刷（IF-10）','green']]},
   {key:'ar',ico:'5',title:'AR 软件设计',skill:'ar-skill · 7 子 Skill',who:'AI · SE 确认',meta:'AR-2026-0782 · 告警规则引擎微服务改造 · 复用/扩展/新增三表',
    info:[['复用','RuleEngine — 现有规则执行内核，零改造'],['扩展','RuleTemplate — 策略字段 + 分片键'],['新增','PolicyResolver — 级别映射与冲突策略（缺口点）'],['US 拆分','US-1/2/3 · Given-When-Then · 14 项门控全过']],
    steps:[['ar-reusecode 复用决策','codehub 源码分析（codewiki 回流）→ 三表'],['ar-input-prep 输入准备','DDD 分层映射 + DFX 清单'],['ar-architecture 架构设计','逻辑视图 + 运行视图'],['ar-module-design 模块类设计','类图 + AR→US 逐类映射'],['ar-data-model 数据+接口','ER 图 + REST + 安全 CBB'],['ar-dev-view-trace 追溯校验','14 项门控 · IR↔SR↔AR↔DS']],
    chat:[['ai','ar-reusecode','源码分析完成（context.md）：已有 RuleEngine CBB（规则加载/执行）。复用决策：复用 RuleEngine 内核；扩展 RuleTemplate 策略字段；新增 PolicyResolver（无存量实现）。预估 AR→US 拆 3 条。'],
          ['human','SE + 开发','复用决策确认。PolicyResolver 按新增实现，注意不要跨服务引用（追溯门控）。'],
          ['ai','ar-skill','US 分解完成：US-1 规则模板策略字段扩展 · US-2 PolicyResolver 新增 · US-3 规则冲突检测与告警，14 项门控全部通过（IR↔SR↔AR↔DS 双向追溯 100%）。']],
    out:['g:# AR-2026-0782 告警规则引擎（US 分解）','g:## US-1','规则模板策略字段扩展（扩展 RuleTemplate）','给定 策略配置下发 / 当 规则加载时 / 则 按策略维度过滤生效','g:## US-2','策略解析器 PolicyResolver（新增）','g:## US-3','规则冲突检测与告警（扩展）','g:## 追溯','IR-2026-0109 ↔ SR-0344/0347/0348 ↔ AR-0782 ↔ US-1~3 ✓'],
    assets:[['codehub 源码（codewiki 回流）','已分析','green'],['微服务列表 4+1（IF-16）','已加载','amber'],['DFX 基线（IF-09）','已比对','green']]},
   {key:'exp',ico:'6',title:'实验设计 / TR2',skill:'exp-design',who:'SE 审 · 人工 Gate',meta:'TR2-EXP-03 · 三档容量对照实验 · 验证分片并行方案割接窗口内可达',
    info:[['实验目的','验证分片并行 + 校验前置方案在 5000 条规模 ≤30s 可达'],['三档设计','0.5w / 1w / 2w 基数对照，每档 3 次取均值'],['结论','2w 档 26.8s ≤30s ✅ · 方案可达'],['TR2 出口','曾观音审定通过 → 进入交付件归档']],
    steps:[['实验方案设计','变量：分片数（8/16/32）× 校验时机（前置/后置）'],['基准环境','与割接同规格环境，排除缓存干扰'],['三档执行','0.5w → 1w → 2w 递进，失败即停'],['数据分析','线性度 + 校验开销占比报告'],['人工审定','曾观音 TR2 出口审定']],
    chat:[['ai','exp-design','三档实验完成：0.5w→4.1s；1w→13.6s；2w→26.8s（均 ≤30s ✅）。线性度 R²=0.996；校验前置开销占比 8.3%，可接受。结论：分片并行 + 校验前置方案在 5000 条规模下割接窗口内可达。'],
          ['human','SE · 曾观音','实验结论确认。TR2 通过，进入交付件归档。']],
    out:['g:# TR2-EXP-03 容量实验报告','g:## 结论','分片并行 + 校验前置 · 5000 条 26.8s ≤30s ✓','线性度 R²=0.996 · 校验前置开销 8.3%','g:## 建议','分片数 16（2w 档实测最优）','割接窗口 00:00-02:00 可容纳 2 次全量导入（含失败重跑）'],
    assets:[['基准环境','已锁定','green'],['历史容量实验数据','已对标','green']],
    more:{act:'open-evidence',ev:'EV-TR2',label:'实验报告 ↗'}},
   {key:'archive',ico:'7',title:'交付件归档',skill:'if-17',who:'AI · MR 自动归档',meta:'MR !2319 · 设计仓归档 → 自动触发开发段备料待办',
    info:[['归档件','jdc-req.md / ir-req-analysis.md / sr-arch.md / TR2-EXP-03 报告'],['提交方式','MR !2319 → 设计仓（IF-17 · 评审意见自动统计）'],['下游触发','开发段备料待办自动生成（秦岩确认后进入自主循环）'],['资产回刷','SR/AR 资产回刷行云（IF-10）']],
    steps:[['交付件清单核对','4 件齐套（jdc-req / ir-req-analysis / sr-arch / TR2-EXP-03）'],['MR 提交','!2319 → 设计仓（IF-17）'],['评审意见统计','自动汇总进文档评审记录'],['下游待办触发','开发段备料待办自动生成'],['交接确认','已交接至开发段 · 校验通过']],
    chat:[['sys','SYS','MR !2319 已合入设计仓（IF-17）。评审意见 3 条已自动统计进评审记录，均为提醒项。'],
          ['sys','SYS','开发段备料待办已生成并指派秦岩：AR-2026-0782 + US-1/2/3 + TR2-EXP-03 容量报告。确认后进入 TSDD 自主循环。'],
          ['human','SE · 曾观音','设计段收口。']],
    out:['g:# MR !2319 · 设计段交付件','jdc-req.md · ir-req-analysis.md','sr-arch.md · TR2-EXP-03 容量实验报告','g:## 评审记录','评审意见 3 条（自动统计）· 均为提醒项','g:## 下游','开发段备料待办已生成 → 秦岩'],
    assets:[['设计仓 MR !2319','已合入','green'],['行云设计资产','已回刷（IF-10）','green'],['开发段备料待办','已触发','green']]}
  ];
  /* ---- 开发段 11 节点详情（IA 对齐设计段 DSEG，素材蓝本：AgentSpace TSDD 任务记录真实截图） ---- */
  const DVSEG=[
   {key:'plan',ico:'1',title:'01 实现计划',skill:'plan',who:'TSDD Agent · 秦岩审',meta:'plan.md · AR-2026-0782 实现计划 · 检查项 API/自建路由决策',
    info:[['计划产物','plan.md：检查项总表（基线 19 项必做 + 8 项不做）'],['关键决策','10 项走平台 addprecheck API · 9 项走自建跨站脚本'],['决策依据','SE 评估基线（xlsx）↔ 平台 API 能力调研交叉比对'],['人工确认','秦岩逐条裁定（API 直用/候选映射/转自建/不做）']],
    steps:[['基线解析','27 行基线 → 必做 19 + 不做 8（秦岩裁定）'],['API 能力比对','10 项映射平台 addprecheck 类别'],['自建路由','9 项跨站脚本（虚机插件参考 7 项）'],['yaml 收敛','一份 drcheck-items.yaml，删除冗余副本'],['计划评审','plan.md 按逐条裁定修订完毕']],
    chat:[['ai','TSDD Agent','plan.md 已按您的逐条裁定修订完毕。检查项总表：基线 27 行 → 必做 19 项 + 不做 8 项。其中走平台 addprecheck API 10 项（改掉「压成 1 条」后按基线逐项呈现），走自建跨站/脚本 9 项。'],
          ['human','Dev Lead · 秦岩','02_/04_ 两条与平台「容灾版本/基础设施组件」的映射是候选判断，实测不符切自建，零框架改动——同意此口径。'],
          ['ai','TSDD Agent','已落账。注意：15_ 端口互通默认靠 Kafka + HOFS 间接覆盖，SE 评审不认可再补自建探测。']],
    out:['g:# plan.md · 检查项总表','g:## 一、平台 addprecheck API（10 项）','基础前置检查 7 项（时间/语言/版本/服务/OSMU/OS）','GaussDB 前置检查 3 项（实例/配置/状态）','Kafka+HOFS 间接覆盖 1 项（15_ 端口互通）','g:## 二、自建跨站/脚本（9 项）','SERVICE_JAVA 4 项 · PYTHON_ADAPTER 5 项','g:## 三、不做（8 项）','#9/#10/#13/#15/#16/#20/#22/#26（全部按裁定）'],
    assets:[['SE 检查项基线（xlsx）','已解析','green'],['平台 addprecheck API 清单','已比对','green'],['虚机插件代码仓','已参考','green']],
    more:{act:'open-evidence',ev:'EV-STRATEGY',label:'计划全文 ↗'}},
   {key:'tasks',ico:'2',title:'02 任务细化',skill:'tasks',who:'TSDD Agent · AI',meta:'tasks.md · 19 检查项 → 10 Task 拆分 · 双站角色约定',
    info:[['细化产物','tasks.md：10 个 Task（含候选映射实测判定专项）'],['站点约定','150.227 为发起端（旧 107/227 站点信息已废弃）'],['口径修正','终态三分支：FAILED=过程异常 / PARTIAL=有 FAIL 项 / SUCCEED=全 PASS'],['下载门禁','报告预生成成功即可下载（含全项失败正证）']],
    steps:[['检查项归并','19 项 → 10 Task（同源取数合并：18_/19_）'],['站点角色','双站对称替换 · 227 发起端'],['终态修正','PARTIAL 分支补齐（全项失败≠过程失败）'],['下载门禁','「成功但全项失败也能下载」修正'],['Task 派发','注入 step-05 自主循环队列']],
    chat:[['ai','TSDD Agent','tasks.md 拆分完成：10 个 Task。关键修正：终态三分支改为 FAILED=过程异常、PARTIAL=过程成功但有 FAIL 项、SUCCEED=全 PASS；downloadReport 门禁改为「报告已成功预生成即可下载」——检查成功但所有检查项失败也能下载（保留环境正证）。'],
          ['ai','TSDD Agent','站点信息按您更正：150.227/150.107 双站（旧 107/227 已废弃），以 227 为发起端约定站点角色。']],
    out:['g:# tasks.md · 10 Task 拆分','T-01 基础前置检查（API 直用 7 项）','T-02 GaussDB 实例检查（动态实例清单）','T-03 候选映射实测判定（02_/04_ 专项）','T-10 网卡用途一致性（与 T-09 同源取数）','g:## 站点角色','发起端：150.227 · 对端：150.107'],
    assets:[['plan.md','上游已读','green'],['平台 API 接口文档','已加载','green']]},
   {key:'tc',ico:'3',title:'03 用例确认',skill:'delta-testcases',who:'TSDD Agent · 李智勇注入',meta:'delta-testcases · 测新 12 条注入确认 · S1-1~S10-8 场景号挂接',
    info:[['测新注入','12 条文本用例（测试前移注入）'],['场景挂接','S1-1~S10-8 场景号逐条挂接 UT 覆盖'],['确认结果','11/12 确认，1 条口径待补（失败率）'],['门禁','确认未过不进入 step-05 开发实现']],
    steps:[['测新接收','测试前移包 12 条文本用例到位'],['场景号挂接','S1-1~S10-8 逐条对齐 Task'],['UT 映射','每条标注 UT 覆盖情况'],['缺口回传','失败率口径 1 条回传测试段'],['出口确认','11/12 过，1 条挂验收阶段补充']],
    chat:[['ai','TestAgent','测试策略前移包注入：12 条测新文本用例（批量导入性能/分片并行/失败率报告）。请挂接 step-03 用例确认。'],
          ['ai','TSDD Agent','已挂接 S1-1~S10-8 场景号，UT 覆盖标注完成。11/12 确认；失败率口径 1 条与验收阶段补充口径合并（SE 已确认 ≤1%）。'],
          ['human','测试架构师 · 李智勇','确认。测旧 30 条（冲突检测 12 + 历史兼容 18）注入 step-07 UT 校验。']],
    out:['g:# delta-testcases · 测新 12 条','S1-1 分片并行导入（0.5w）','S3-2 历史级别批量导入（TC-ALM-017 同源）','S5-1 校验失败率 ≤1% 逐条报告','S10-8 全项失败仍可下载（环境正证）','g:## 挂接','UT 覆盖 11/12 · 1 条验收阶段补充'],
    assets:[['测试前移包（12 条）','已注入','green'],['影响分析圈旧（30 条）','待 step-07','amber']],
    more:{act:'open-evidence',ev:'EV-STRATEGY',label:'注入详情 ↗'}},
   {key:'dbg-align',ico:'4',title:'04 调测项对齐',skill:'delta-debugcases',who:'TSDD Agent · 秦岩审',meta:'delta-debugcases.md · 21 条环境用例 + 5 条白盒 · 双站真实环境值',
    info:[['调测产物','delta-debugcases.md（19 项基线全量对齐）'],['环境值','150.227 站 OM 9.40.150.221 / 150.107 站 OM 9.40.150.101'],['用例规模','21 条环境用例 + 5 条本地白盒用例'],['凭据纪律','全部标注「运行时注入」，未写任何密码']],
    steps:[['对齐设计','19 项基线 → 21 条环境用例（关键专项 8 项）'],['环境值落账','双站真实地址 + 业务地址 227/107:31943'],['白盒补充','5 条本地用例（Python 5 项取数正确性实测）'],['编译指导','按裁定本阶段跳过编译，命令固化留调测用'],['出口评审','注意事项 11 条 · blocker=0']],
    chat:[['ai','TSDD Agent','delta-debugcases.md 已按 19 项基线阶段全量重写。关键信息：双站真实环境值（227 站 OM 9.40.150.221 / 107 站 OM 9.40.150.101），凭据全部标注「运行时注入」，未写任何密码。21 条环境用例 + 5 条白盒用例，每条标注 UT 覆盖情况。'],
          ['human','Dev Lead · 秦岩','反向构造类用例（4-2/6-5）采取「临时修改+重启复测+恢复回归」闭环，禁止构造配置留环境。同意。'],
          ['ai','TSDD Agent','blockers 无。遗留差异 7 项（02_/04_ 候选映射、DR-01 冻结字段等）已集中列入指导书 §8，执行时回写 debug-run-result.md。']],
    out:['g:# delta-debugcases.md（节选）','g:## 环境用例 21 条','用例 8-2：02_/04_ 候选映射实测判定','用例 4-2：全项失败仍可下载（构造可回滚）','用例 10-4：裸机容器形态中立差异确认','g:## 白盒用例 5 条','Python 5 项取数正确性实测','g:## 注意事项 11 条','双站对称替换 / ~180s 平台调用勿误判挂死 / 降级≠失败'],
    assets:[['delta-debugcases.md','已归档','green'],['TSDD全局信息.md · 编译指导','已增补','green'],['指导书执行 skill 建议','5 项已列','green']]},
   {key:'impl',ico:'5',title:'05 开发实现',skill:'impl',who:'TSDD Agent · 自主循环',meta:'US-1/2/3 实现 · fix-19a2c6d · 自主循环开始（阶段二入口）',
    info:[['实现范围','US-1 策略字段扩展 · US-2 PolicyResolver 新增 · US-3 冲突检测'],['关键实现','PolicyResolver.resolveLegacyLevel() 新增（缺口点）'],['循环状态','自主循环 5/11 → step-05 执行中'],['产物','impl diff + 单元级自测（归档自治 2 例低风险 US）']],
    steps:[['US-1 策略字段扩展','RuleTemplate 策略字段 + 分片键'],['US-2 PolicyResolver','级别映射（getOrDefault 兜底待修复补）'],['US-3 冲突检测告警','规则冲突检测 + 告警上报'],['自测','单元级自测全过'],['低风险归档','单元级自动归档 2 例（分级自治）']],
    chat:[['ai','TSDD Agent','US-1/2/3 实现完成。自主循环进入：代码生成 → 检视 → UT → 调测 → MR 连续执行。'],
          ['ai','TSDD Agent','自测发现：resolveLegacyLevel() 未命中 CRITICAL_LEGACY 走空值路径——该缺口由 step-08 环境调测 SELF-CHECK 暴露后打回。']],
    out:['g:# impl · 交付面','g:## US-1','RuleTemplate：策略字段 + 分片键','g:## US-2','PolicyResolver：resolveLegacyLevel + getOrDefault 兜底','g:## US-3','冲突检测：检测引擎 + 告警上报','g:## 归档','低风险 US 单元级自动归档 × 2'],
    assets:[['ar-skill US 分解（US-1/2/3）','上游已读','green'],['delta-testcases 场景号','已挂接','green']]},
   {key:'review',ico:'6',title:'06 代码检视',skill:'review',who:'LLM 门禁 · 自动',meta:'LLM hook 检视 · 失败打回责任步 · 同一门禁 3 次失败升级人工',
    info:[['门禁类型','LLM hook 自动检视（非人工）'],['打回机制','失败打回 step-05 责任位重入'],['升级机制','同一门禁 3 次失败 → 升级人工'],['本例结果','首轮通过（检视意见 2 条 · 均提醒项）']],
    steps:[['静态扫描','规范 + 安全扫描'],['逻辑检视','LLM 逐类检视（重点 PolicyResolver）'],['意见落账','检视意见 2 条（命名/注释提醒）'],['门禁判定','首轮通过 · 放行 step-07'],['升级记录','本轮无升级（3 次阈值未触发）']],
    chat:[['ai','review 门禁','静态扫描 0 违规。逻辑检视完成：PolicyResolver 空 null 路径标注「待调测验证」（预判正确——step-08 SELF-CHECK 暴露）。检视意见 2 条均为提醒项，放行。'],
          ['sys','SYS','门禁记录：review 首轮通过（本步骤无人工介入 · 阶段二设计）']],
    out:['g:# review 门禁记录','静态扫描：0 违规','逻辑检视：意见 2 条（提醒项）','门禁判定：通过 → 放行 step-07','升级记录：无（3 次阈值未触发）'],
    assets:[['LLM 检视基线','已挂载','green'],['CodeCheck 静态扫描','已通过','green']]},
   {key:'ut',ico:'7',title:'07 UT 校验',skill:'ut-check',who:'LLM 门禁 · 自动',meta:'ut-check · UT 一致性门禁 · 测旧 30 条注入位 · 失败打回 step-05',
    info:[['门禁类型','LLM hook UT 一致性校验'],['注入位','测旧 30 条（冲突检测 12 + 历史兼容 18）'],['打回机制','UT 一致性失败 → 打回 step-05 责任位'],['本例结果','LegacyLevel 2 条 UT 首过 · 其余回归通过']],
    steps:[['UT 跑批','单测全量跑批（含新增 2 条 LegacyLevel）'],['一致性校验','UT ↔ delta-testcases 场景号对照'],['回归校验','测旧 30 条注入位 UT 状态核对'],['门禁判定','首过（修复后补 2 条 UT 重过）'],['打回记录','修复循环 1 次（legacy 空值路径）']],
    chat:[['ai','ut-check 门禁','UT 跑批完成：新增 2 条（legacyLevelShouldMap、unknownLevelShouldReturnUnknown）全过。UT ↔ 场景号一致性 11/12（失败率口径 1 条验收阶段补充）。测旧 30 条注入位核对通过。放行 step-08。'],
          ['sys','SYS','打回记录：修复循环期间 LLM gate #7 曾打回 step-05 一次（legacy 空值路径）——已由 fix-19a2c6d 消解，重过。']],
    out:['g:# ut-check 门禁记录','UT 跑批：全过（含新增 2 条 LegacyLevel）','一致性：UT↔场景号 11/12','测旧注入位：30 条核对通过','门禁判定：通过 → 放行 step-08','打回记录：修复循环 1 次（已消解）'],
    assets:[['delta-testcases（12+30）','注入已核','green'],['LegacyLevel UT 2 条','新增全过','green']]},
   {key:'debug',ico:'8',title:'08 环境调测',skill:'debug',who:'TSDD Agent · 自主',meta:'step-08 环境调测 · SELF-CHECK 打回 → 工具链自愈 → 修复复测',
    info:[['调测环境','dev2 → 自愈切换 sandbox-dev3（探活失败 ×2）'],['打回事件','SELF-CHECK FAILED：legacy level=null → 打回 step-05'],['修复回执','fix-19a2c6d 部署 · 5000/5000 ok in 26.8s'],['工具链自愈','env dev2 探活失败 ×2 → 自动切换 sandbox-dev3']],
    steps:[['环境探活','dev2 探活失败 ×2 → 自愈切换 sandbox-dev3'],['批量导入','Importing 5000 templates (shard=8)'],['自我校验','Validation failed: 412 templates → level=null'],['打回','LLM gate #7 → 打回 step-05 责任位'],['修复复测','fix-19a2c6d · 5000/5000 ok in 26.8s']],
    chat:[['ai','tsdd-run','[10:12:03] Importing 5000 templates (shard=8)… → [10:12:24] Imported 4588 in 21.4s → Validation failed: 412 templates with legacy levels → Resolving… 412 → level=null'],
          ['err','SELF-CHECK','SELF-CHECK FAILED: legacy level resolution returned null。LLM gate #7（UT 一致性）→ 打回 step-05 责任位。'],
          ['ai','TSDD Agent','[10:13:48] env dev2 探活失败 ×2 → 工具链自愈：自动切换 sandbox-dev3 → 继续执行。[10:29:02] fix-19a2c6d deployed · re-run batch → 5000/5000 ok in 26.8s'],
          ['human','Dev Lead · 秦岩','SELF-CATCH 闭环确认：缺陷在设计段 SR 提炼已预标（SR-2026-0348 冲突检测），调测自我暴露自我修复，无人工介入。']],
    out:['g:$ tsdd run --ar AR-2026-0782 --env dev3 --batch threshold-5000.json','[10:12:03] Importing 5000 templates (shard=8)…','[10:12:24] Imported 4588 templates in 21.4s','[10:12:30] Resolving legacy levels… 412 templates → level=null','[10:12:31] SELF-CHECK FAILED → 打回 step-05','[10:13:48] env 自愈：dev2 → sandbox-dev3','[10:29:02] fix-19a2c6d → 5000/5000 ok in 26.8s'],
    assets:[['delta-debugcases（21+5）','执行中','amber'],['debug-run-result.md','回写中','amber']],
    more:{act:'open-evidence',ev:'EV-TC017',label:'缺陷证据包 ↗'}},
   {key:'mr',ico:'9',title:'09 提交 MR',skill:'mr',who:'TSDD Agent · 自动',meta:'MR !2342 · impl + fix-19a2c6d · 四道门禁前置全过',
    info:[['提交物','MR !2342：impl + fix-19a2c6d + UT 2 条'],['门禁前置','检视/UT/调测三道门禁已过（06/07/08）'],['关联','AR-2026-0782 · US-1/2/3 · 修复 TC-ALM-017'],['状态','已提交待审核（step-10）']],
    steps:[['diff 整备','impl + fix + UT 合并整备'],['门禁检查','前置三道门禁记录附上'],['MR 提交','!2342 → 规则引擎仓'],['关联挂接','AR/US/缺陷证据自动关联'],['审核派发','step-10 MR 审核门禁']],
    chat:[['ai','TSDD Agent','MR !2342 已提交：impl（US-1/2/3）+ fix-19a2c6d（getOrDefault 兜底）+ UT 2 条。四道门禁已过三道（检视/UT/调测），待 MR 审核（step-10）。'],
          ['sys','SYS','MR !2342 已挂接：AR-2026-0782 · US-1/2/3 · 缺陷证据 EV-TC017 · 修复 MR 关联 TC-ALM-017。']],
    out:['g:# MR !2342','impl：US-1 策略字段 / US-2 PolicyResolver / US-3 冲突检测','fix-19a2c6d：getOrDefault(legacyLevel, UNKNOWN) 兜底','UT：legacyLevelShouldMap + unknownLevelShouldReturnUnknown','g:## 门禁','检视 ✓ / UT ✓ / 调测 ✓ / MR 审核 → step-10'],
    assets:[['规则引擎代码仓','已提交','green'],['门禁记录 ×3','已附','green']]},
   {key:'mrcheck',ico:'10',title:'10 MR 审核',skill:'mr-check',who:'LLM 门禁 · 自动',meta:'mr-check · LLM 审核 MR !2342 · Charter §4.2 四道门禁末道',
    info:[['门禁类型','LLM hook MR 审核（四道门禁末道）'],['审核范围','diff 正确性 + 门禁记录 + 关联完整性'],['本例结果','通过 · MR !2341/!2342 合入'],['下游触发','MR 合入后续接：服务流水线自动拉起']],
    steps:[['diff 审核','LLM 逐文件审核（重点 PolicyResolver 兜底）'],['门禁复核','三道前置门禁记录复核'],['关联核验','AR/US/缺陷证据关联核验'],['门禁判定','通过 → 允许合入'],['下游触发','合入 → 服务流水线自动拉起']],
    chat:[['ai','mr-check 门禁','MR !2342 审核通过：diff 正确（兜底逻辑无空指针路径）、门禁记录齐、关联完整。允许合入。'],
          ['sys','SYS','MR !2341/!2342 合入。后续接自动触发：构建 → 部署 → 夜构建冒烟，出问题次日回传开发待办。']],
    out:['g:# mr-check 门禁记录','diff 审核：通过（兜底逻辑无空路径）','门禁复核：三道前置记录齐','关联核验：AR/US/EV 齐全','判定：允许合入','下游：服务流水线已拉起（MR 合入续接）'],
    assets:[['Charter §4.2 门禁定义','已挂载','green'],['夜构建冒烟','7 日全绿','green']]},
   {key:'archive2',ico:'11',title:'11 确认归档',skill:'archive',who:'人工双门 · 分级自治',meta:'归档双门 · 低风险自动归档 2 例 · 高风险（跨服务/接口变更）走人工双门',
    info:[['归档分级','低风险 US 单元级自动归档（本版本 2 例）/ 高风险走人工双门'],['高风险判定','US-2（PolicyResolver 新增 · 跨服务接口变更）'],['双门内容','人工确认 + 评审门（Charter 合规）'],['资产回刷','实现资产回刷行云 codehub（IF-10）']],
    steps:[['风险分级','US-1/US-3 低风险 · US-2 高风险'],['低风险归档','US-1/US-3 单元级自动归档 ✓'],['高风险双门','US-2 人工确认 + 评审门'],['资产回刷','impl 资产回刷 codehub'],['闭环','开发段收口 → 测试段回归接续']],
    chat:[['sys','SYS','归档分级自治：US-1（扩展）/US-3（扩展）判定低风险，单元级自动归档完成（本版本第 2 例）。'],
          ['human','Dev Lead · 秦岩','US-2 PolicyResolver 为新增微服务接口，高风险路径：人工确认合入 + 评审门通过，归档。'],
          ['sys','SYS','实现资产已回刷行云 codehub（IF-10）。开发段收口，测试段回归接续（TC-ALM-017 修复已入回归集）。']],
    out:['g:# archive · 归档记录','US-1：低风险 · 单元级自动归档 ✓','US-3：低风险 · 单元级自动归档 ✓','US-2：高风险 · 人工双门（确认+评审）✓','g:## 资产回刷','impl → codehub（IF-10）','g:## 闭环','开发段收口 → 测试段接续'],
    assets:[['归档分级规则','已挂载','green'],['行云 codehub 资产','已回刷','green'],['评审门记录','已归档','green']]}
  ];
  function dsegChatLine(m){
    const av=m[0]==='ai'?'AI':m[0]==='human'?'曾':'SYS';
    let body=m[2];
    const warnSplit=body.split('W待确认');
    const warn=warnSplit.length>1?`<span class="warnline">⚠ 待确认${warnSplit[1]}</span>`:body;
    return `<div class="msg ${m[0]}"><div class="m-av">${av}</div><div class="m-body">${warnSplit.length>1?warnSplit[0]:m[2]}</div></div>`;
  }
  function dsegDetail(d){
    const infoHTML=d.info.map(r=>`<div class="db-row"><small>${r[0]}</small><span>${r[1]}</span></div>`).join('');
    const stepsHTML=d.steps.map(s=>`<div class="event-item" style="padding:6px 0;border-bottom:1px dashed var(--line)"><div class="ev-dot green" style="font-size:9px;flex:0 0 auto">✓</div><div class="ev-body"><b style="font-size:11.8px">${s[0]}</b><small style="font-size:10.5px">${s[1]}</small></div></div>`).join('');
    const chatHTML=d.chat.map(dsegChatLine).join('');
    const outHTML=d.out.map(l=>l.startsWith('g:')?`<span class="dp-g">${l.slice(2)}</span>`:l).join('\n');
    const assetsHTML=d.assets.map(a=>`<div class="event-item" style="padding:5px 0;border-bottom:1px dashed var(--line)"><div class="ev-body"><b style="font-size:11.5px">${a[0]}</b></div>${tag(a[1],a[2])}</div>`).join('');
    return `<div class="dstep-head">
    <div class="dh-ico">${d.ico}</div>
    <div><div class="dh-tt">${d.title} <span class="tag-code" style="margin-left:6px">${d.skill}</span></div><div class="dh-no">${d.meta}</div></div>
    <span class="dstep-hint">执行主体：${d.who}</span>
  </div>
  <div class="dstep-grid">
    <div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px;margin-bottom:13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">作业信息</span></div>
        <div class="detail-box" style="padding:11px 13px">${infoHTML}</div>
      </div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">Skill 执行步骤</span></div>${stepsHTML}</div>
    </div>
    <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:9px"><span class="card-title" style="font-size:13px">交互分析</span>${d.more?`<span class="card-more" data-action="${d.more.act}"${d.more.ev?` data-ev="${d.more.ev}"`:''}>${d.more.label}</span>`:''}</div>
      <div class="chat" style="max-height:430px">${chatHTML}</div>
    </div>
    <div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px;margin-bottom:13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">生成物</span></div>
        <div class="docprev" style="min-height:150px">${outHTML}</div>
      </div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">资产引用 · 自动加载</span></div>${assetsHTML}</div>
    </div>
  </div>`
  }
  function taskDesign(tk){
    const steps=[['RR 需求整理','jdc-skill','done','ai','原始信息四要素拉取'],['5W2H 澄清','ir-5w2h','done','human','割接窗口口径确认'],['IR 需求分析','ir-skill','done','ai','15 子 Skill 8 步'],['SR 提炼','ir-create-sr','done','ai','统一编号+双向追溯'],['AR 软件设计','ar-skill','done','ai','复用/扩展/新增三表'],['实验设计 / TR2','exp-design','done','human','0.5w/1w/2w 三档'],['交付件归档','if-17','done','ai','MR !2319 设计仓']];
    return `<div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">设计段作业流 · RR→IR→SR→AR→TR2→交接</span><span class="pill green" style="margin-left:auto"><span class="dot"></span>已走完 · 待交接开发</span></div>
    <div class="af-pipeline">${steps.map((s,i)=>`<div class="af-step clickable ${s[2]==='done'?'done':''} ${s[3]==='human'?'gate':''} ${(S.dseg??0)===i?'cur':''}" data-action="dseg-pick" data-dseg="${i}"><div class="as-dot">${s[2]==='done'?'✓':i+1}</div><b>${s[0]}</b><small>${s[1]}</small><span class="as-who ${s[3]==='human'?'human':'ai'}">${s[3]==='human'?'SE 审':'AI'}</span></div>`).join('')}</div>
    <div class="af-phasebar"><div class="aph p1">阶段一 · 人-AI 协作备料（SE 逐项确认）</div><div class="aph p2">阶段二 · Harness 自动推进（交付件自动归档）</div></div>
    <p style="font-size:11.5px;color:var(--muted);margin-top:9px">* 点击上方节点查看该步骤作业详情（作业信息 / Skill 执行步骤 / 交互分析 / 生成物 / 资产引用）。af-phasebar 按步骤实际分布横跨两阶段：步骤 1-6 为备料段（含 2 个人工 Gate），步骤 7 起进入自动归档。评审左移：IR/SR 在生成过程即被逐段检（5W2H 中的“重新评审通过”即左移落点），非设计完成后集中评审。</p>
  </div>
  <div class="card card-pad" style="margin-bottom:16px">
    ${dsegDetail(DSEG[S.dseg??0])}
  </div>
  <div class="handoff-card">
    <div class="hc-head"><span style="font-size:16px">⇄</span><b>交付件交接（设计 → 开发）</b>${tag('已交接','green')}</div>
    <div class="handoff-flow"><span class="handoff-node"><span class="tag-code">AR-2026-0782</span>告警规则引擎微服务</span><span class="handoff-arrow">→</span><span class="handoff-node"><span class="tag-code">US-1/2/3</span>Given-When-Then 拆分</span><span class="handoff-arrow">→</span><span class="handoff-node"><span class="tag-code">TR2-EXP-03</span>容量实验报告</span><span class="handoff-arrow">→</span><span class="handoff-node">开发段备料（秦岩确认后进入自主循环）</span></div>
  </div>`
  }
  function chatFlow(){
    return `<div class="chat">
  <div class="msg ai"><div class="m-av">AI</div><div class="m-body">基于成都联通实验局反馈补全 5W2H：<b>Why</b> 割接窗口 00:00-02:00，导入 2000 条需 8 分钟占满窗口；<b>What</b> 5000 条 ≤30s；<b>How</b> 分片并行 + 校验前置。<span class="warnline">⚠ 待确认：5000 条是否为峰值上限？失败率口径？</span></div></div>
  <div class="msg human"><div class="m-av">曾</div><div class="m-body">峰值 5000 条确认；补充验收：校验失败率 ≤1%，失败项逐条给原因报告。</div></div>
  <div class="msg sys"><div class="m-av">SYS</div><div class="m-body">已更新 ir-req-analysis.md §2.1 验收口径（≤30s + ≤1% + 逐条报告），重新评审通过</div></div>
  <div class="msg human"><div class="m-av">曾</div><div class="m-body">AR 采用三表决策：复用 RuleEngine / 扩展 RuleTemplate / 新增 PolicyResolver，US 按此拆三条。</div></div>
  <div class="msg ai"><div class="m-av">AI</div><div class="m-body">US 分解完成：<code>US-1 规则模板策略字段扩展</code> · <code>US-2 PolicyResolver 新增</code> · <code>US-3 规则冲突检测与告警</code>，14 项门控全部通过（IR↔SR↔AR↔DS 双向追溯 100%）。</div></div>
  </div>`
  }

  /* ---- 开发段流 ---- */
  function dvsegChatLine(m){
    const av=m[0]==='ai'?'AI':m[0]==='human'?'秦':m[0]==='err'?'!':'SYS';
    return `<div class="msg ${m[0]==='err'?'ai err':m[0]}"><div class="m-av">${av}</div><div class="m-body">${m[2]}</div></div>`;
  }
  function dvsegDetail(d){
    const infoHTML=d.info.map(r=>`<div class="db-row"><small>${r[0]}</small><span>${r[1]}</span></div>`).join('');
    const stepsHTML=d.steps.map(s=>`<div class="event-item" style="padding:6px 0;border-bottom:1px dashed var(--line)"><div class="ev-dot green" style="font-size:9px;flex:0 0 auto">✓</div><div class="ev-body"><b style="font-size:11.8px">${s[0]}</b><small style="font-size:10.5px">${s[1]}</small></div></div>`).join('');
    const chatHTML=d.chat.map(dvsegChatLine).join('');
    const outHTML=d.out.map(l=>l.startsWith('g:')?`<span class="dp-g">${l.slice(2)}</span>`:l).join('\n');
    const assetsHTML=d.assets.map(a=>`<div class="event-item" style="padding:5px 0;border-bottom:1px dashed var(--line)"><div class="ev-body"><b style="font-size:11.5px">${a[0]}</b></div>${tag(a[1],a[2])}</div>`).join('');
    return `<div class="dstep-head">
    <div class="dh-ico">${d.ico}</div>
    <div><div class="dh-tt">${d.title} <span class="tag-code" style="margin-left:6px">${d.skill}</span></div><div class="dh-no">${d.meta}</div></div>
    <span class="dstep-hint">执行主体：${d.who}</span>
  </div>
  <div class="dstep-grid">
    <div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px;margin-bottom:13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">作业信息</span></div>
        <div class="detail-box" style="padding:11px 13px">${infoHTML}</div>
      </div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">Skill 执行步骤</span></div>${stepsHTML}</div>
    </div>
    <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:9px"><span class="card-title" style="font-size:13px">交互分析</span>${d.more?`<span class="card-more" data-action="${d.more.act}"${d.more.ev?` data-ev="${d.more.ev}"`:''}>${d.more.label}</span>`:''}</div>
      <div class="chat" style="max-height:430px">${chatHTML}</div>
    </div>
    <div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px;margin-bottom:13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">生成物</span></div>
        <div class="docprev" style="min-height:150px">${outHTML}</div>
      </div>
      <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:8px"><span class="card-title" style="font-size:13px">资产引用 · 自动加载</span></div>${assetsHTML}</div>
    </div>
  </div>`
  }
  function taskDev(tk){
    const steps=[['01 实现计划','plan.md','done','human','TSDD 计划确认'],['02 任务细化','tasks.md','done','human','11 步拆分确认'],['03 用例确认','delta-testcases','done','human','测新 12 条注入'],['04 调测项对齐','delta-debugcases','done','human','2 号环境锁定'],['05 开发实现','impl','run','ai','自主循环开始'],['06 代码检视','review','todo','ai','LLM 门禁'],['07 UT 校验','ut-check','todo','ai','LLM 门禁'],['08 环境调测','debug','todo','ai','浏览器验证'],['09 提交 MR','mr','todo','ai','MR !2342'],['10 MR 审核','mr-check','todo','ai','LLM 门禁'],['11 确认归档','archive','todo','human','人工双门']];
    const gateIdx=[5,6,7,9];
    const stepsHTML=steps.map((s,i)=>{const st=s[2];const gate=gateIdx.includes(i)?'gate':'';
      let cls=st==='done'?'done':st==='run'?'run':st==='todo'?'':'';
      if(i>=5&&i<=9&&S.fixDeployed)cls=S.retestPassed?'done':'run';
      if(i===10)cls=S.regressionApproved?'done':S.retestPassed?'run':'';
      return `<div class="af-step clickable ${cls} ${gate} ${(S.dseg??4)===i?'cur':''}" data-action="dvseg-pick" data-dseg="${i}"><div class="as-dot">${cls==='done'?'✓':(i+1<10?'0':'')+(i+1)}</div><b>${s[0]}</b><small>${s[1]}</small><span class="as-who ${s[3]==='human'?'human':'ai'}">${s[3]==='human'?'秦岩 确':'AI'}</span></div>`}).join('');
    return `<div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">TSDD 两阶段作业流 · GDD-Light</span>${pill(S.diagnosisConfirmed?'修复循环中':'自主循环 5/11','blue')}</div>
    <div class="af-pipeline">${stepsHTML}</div>
    <div class="af-phasebar"><div class="aph p1">阶段一 · 人-AI 协作备料（04 前逐项确认）</div><div class="aph p2">阶段二 · 完全自主循环（05-10）</div><div class="aph p3">归档 · 人工与评审双门（11）</div></div>
    <p style="font-size:11.5px;color:var(--muted);margin-top:9px">* 点击上方节点查看该步骤作业详情（作业信息 / Skill 执行步骤 / 交互分析 / 生成物 / 资产引用）。阶段一含步骤 01-04（4 个人工确认点），阶段二含 05-10（其中 06/07/10 为 LLM hook 门禁，失败打回责任步），11 为归档双门。归档分级自治：低风险 US 单元级自动归档（本版本已走 2 例），高风险 US（跨服务/接口变更）走人工双门。</p>
  </div>
  <div class="card card-pad" style="margin-bottom:16px">
    ${dvsegDetail(DVSEG[S.dseg??4])}
  </div>
  <div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">自主循环 · 运行动态</span>${pill(S.diagnosisConfirmed?'1 项待你裁定':'无需你介入','green')}</div>
    <p style="font-size:12px;color:var(--muted);margin-bottom:4px">阶段二 05-10 自昨晚 10:12 起无人值守连续执行，期间发生 3 件事，系统均已自行处置：</p>
    <div class="event-item"><div class="ev-dot amber">${ICO.clock}</div><div class="ev-body"><b>step-08 自检拦截 · 已自处置</b><small>10:12 UT 一致性门禁拦截：412 条 legacy level 解析为 null → 打回 step-05 重实现 → fix-19a2c6d 重跑通过（5000/5000 · 26.8s）</small></div></div>
    <div class="event-item"><div class="ev-dot green">${ICO.check}</div><div class="ev-body"><b>环境抖动自愈 · 未影响作业</b><small>10:13 env dev2 探活失败 ×2 → 自动切换 sandbox-dev3 续跑，无需报障</small></div></div>
    <div class="event-item"><div class="ev-dot blue">${ICO.flow}</div><div class="ev-body"><b>循环推进至 step-08 环境调测</b><small>当前 5/11 · 下一步 09 提交 MR（预计 14:30 前）· MR 合入后自动接服务流水线</small></div></div>
    <p style="font-size:11.5px;color:var(--muted);margin-top:8px;border-top:1px dashed #e6eaf2;padding-top:8px">处置口径：同一门禁 3 次失败自动升级人工裁定，升级记录同步你的待办（本版本未触顶）。</p>
  </div>
  <div class="handoff-card">
    <div class="hc-head"><span style="font-size:16px">⇄</span><b>用例前移（测试 → 开发自验证）</b>${tag('已注入','green')}</div>
    <div class="handoff-flow"><span class="handoff-node">测试策略早出</span><span class="handoff-arrow">→</span><span class="handoff-node"><span class="tag-code">12 条</span>测新文本用例</span><span class="handoff-arrow">+</span><span class="handoff-node"><span class="tag-code">30 条</span>影响分析回归用例</span><span class="handoff-arrow">→</span><span class="handoff-node">注入 step-03 用例确认 / step-07 UT 校验</span></div>
  </div>
  <div class="grid two" style="grid-template-columns:1.4fr 1fr">
    <div class="card card-pad"><div class="card-head"><span class="card-title">开发自验证 · 批量导入跑批</span><span class="card-more" data-action="open-evidence" data-ev="EV-TC017">缺陷证据包 ↗</span></div>
    <div class="terminal"><div class="term-head">tsdd-run · svc-a · step-08 环境调测</div><div class="term-body"><span class="dim">$ tsdd run --ar AR-2026-0782 --env dev2 --batch threshold-5000.json</span>
<span class="dim">[10:12:03]</span> Importing 5000 templates (shard=8)…
<span class="dim">[10:12:24]</span> Imported <span class="ok">4588</span> templates in <span class="ok">21.4s</span>
<span class="dim">[10:12:25]</span> Validation failed: 412 templates with legacy levels
<span class="dim">[10:12:30]</span> Resolving legacy levels… <span class="err">412 templates → level=null</span>
<span class="err">[10:12:31]</span> SELF-CHECK FAILED: legacy level resolution returned null
<span class="dim">[10:12:31]</span> LLM gate #7 (UT 一致性) → 打回 step-05 责任位
<span class="dim">[10:13:48]</span> env dev2 探活失败 ×2 → 工具链自愈：自动切换 sandbox-dev3 → 继续执行
<span class="ok">[10:29:02]</span> fix-19a2c6d deployed · re-run batch → 5000/5000 <span class="ok">ok</span> in 26.8s</div></div>
    </div>
    <div class="right-stack">
      <div class="card card-pad"><div class="card-head"><span class="card-title">MR 合入后 · 接续流水线</span></div>
        <p style="font-size:12.5px;color:#4c5d7c;line-height:1.7">MR 合入后自动拉起<b>服务流水线</b>：构建 → 部署 → 夜构建冒烟。出问题次日回传开发待办——开发调测不再是孤立闭环。</p>
        <div class="handoff-flow" style="margin-top:11px"><span class="handoff-node">MR !2342 合入</span><span class="handoff-arrow">→</span><span class="handoff-node">服务流水线</span><span class="handoff-arrow">→</span><span class="handoff-node">夜构建/冒烟</span></div>
        <div class="bubble-note" style="margin-top:11px">夜构建冒烟近 7 日全绿 ✅（与持续集成线已串）<br>CIE 集成哨兵：构建异常自动归因——最近一次「依赖锁漂移」已定位到依赖提交 MR !2301，转 CIE 待办。</div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">自验证输入（测试前移包）</span><span class="card-more" data-action="open-evidence" data-ev="EV-STRATEGY">详情 ↗</span></div>
        <div class="detail-box"><div class="db-row"><small>测新</small><span>12 条文本用例（step-03 已确认 11/12）</span></div><div class="db-row"><small>测旧</small><span>30 条回归（冲突检测 12 + 历史兼容 18）</span></div><div class="db-row"><small>UT 同步</small><span>LegacyLevel 测试 2 条新增</span></div></div>
      </div>
    </div>
  </div>`
  }

  /* ---- 测试段流 ---- */
  function taskTest(tk){
    const fixed=S.diagnosisConfirmed;
    return `<div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">测试段作业流 · 策略→设计→执行→评估</span>${pill(fixed?'修复回测中':'回归失败 · 待归因',fixed?'blue':'red')}</div>
  <div class="af-pipeline">
    <div class="af-step done"><div class="as-dot">✓</div><b>测试策略</b><small>strategy-v2</small><span class="as-who human">李智勇 审</span></div>
    <div class="af-step done"><div class="as-dot">✓</div><b>测新用例设计</b><small>12 条文本用例</small><span class="as-who ai">AI</span></div>
    <div class="af-step done"><div class="as-dot">✓</div><b>影响分析圈旧</b><small>30 条回归</small><span class="as-who ai">AI</span></div>
    <div class="af-step done"><div class="as-dot">✓</div><b>回归执行</b><small>42 用例</small><span class="as-who ai">AI</span></div>
    <div class="af-step ${fixed?'done':'fail'}"><div class="as-dot">${fixed?'✓':'!'}</div><b>缺陷归因</b><small>TC-ALM-017</small><span class="as-who human">秦岩 确</span></div>
    <div class="af-step ${S.retestPassed?'done':fixed?'run':''}"><div class="as-dot">${S.retestPassed?'✓':fixed?'⏳':'6'}</div><b>回归评估</b><small>7/7 复测</small><span class="as-who human">李智勇 审</span></div>
  </div></div>
  <div class="handoff-card">
    <div class="hc-head"><span style="font-size:16px">⇄</span><b>前移衔接 · 测试策略早出注入开发</b>${tag('用例前移','blue')}</div>
    <div class="handoff-flow"><span class="handoff-node">本段测试策略</span><span class="handoff-arrow">→</span><span class="handoff-node">测新 12 + 圈旧 30</span><span class="handoff-arrow">→</span><span class="handoff-node">开发自验证输入（step-03/07）</span><span class="handoff-arrow">→</span><span class="handoff-node">MR 合入更早可信</span></div>
  </div>
  <div class="grid two" style="grid-template-columns:1.4fr 1fr">
    <div class="card card-pad"><div class="card-head"><span class="card-title">回归执行详情 · TC-ALM-017</span><span class="card-more" data-action="open-evidence" data-ev="EV-TC017">证据包 ↗</span></div>
    <div class="bubble-note" style="margin-bottom:11px">42 条回归用例由<b>风险模型圈选</b>（变更面 × 历史缺陷密度加权），AI 按风险等级排序执行——高风险用例优先暴露阻断问题，非全量盲跑。</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>用例</th><th>设计策略</th><th>结果</th></tr></thead><tbody>
      <tr><td class="mono">TC-ALM-001 分片并行导入（0.5w）</td><td>${tag('全组合→pairwise','purple')}</td><td>${tag('通过','green')}</td></tr>
      <tr><td class="mono">TC-ALM-002 分片并行导入（1w）</td><td>${tag('pairwise','purple')}</td><td>${tag('通过','green')}</td></tr>
      <tr><td class="mono">TC-ALM-017 历史级别批量导入</td><td>${tag('边界+条件','purple')}</td><td>${S.retestPassed?tag('通过（修复后回测）','green'):tag('失败 · level=null','red')}</td></tr>
      <tr><td class="mono">TC-ALM-042 失败率口径报告</td><td>${tag('条件','purple')}</td><td>${tag('通过','green')}</td></tr>
    </tbody></table></div>
    <p style="font-size:12px;color:var(--muted);margin-top:11px">* 设计策略来自测试策略引擎（按输入频度/缺陷概率/故障影响面评估验证深度），AI 用例设计遵从策略——补上「设计策略未接入」断点。</p>
    </div>
    <div class="right-stack">
      <div class="card card-pad"><div class="card-head"><span class="card-title">归因建议（AI，非最终根因）</span></div>
        <div class="decision-card red" style="margin-bottom:0"><div class="decision-ic">!</div><div class="dec-body">
          <div class="pill red"><span class="dot"></span>${S.diagnosisConfirmed?'已确认 · H10':'待人工确认 · H10'}</div>
          <h4>PolicyResolver 空值路径</h4>
          <p>resolveLegacyLevel() 未命中 CRITICAL_LEGACY 走 null；建议 getOrDefault + UNKNOWN 兜底 + UT 增补。</p>
          <div class="dec-actions"><button class="btn primary small" data-action="open-evidence" data-ev="EV-DIFF-FIX">查看修复 Diff</button>${S.diagnosisConfirmed?'':`<button class="btn danger small" data-action="approve-h10">确认归因</button>`}</div>
        </div></div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">测新/测旧构成</span></div>
        <div class="detail-box"><div class="db-row"><small>测新</small><span>批量导入 12 条（性能/分片/报告）</span></div><div class="db-row"><small>测旧</small><span>影响分析圈出 30 条（冲突 12 + 兼容 18）</span></div><div class="db-row"><small>转测粒度</small><span>SR 粒度整包（非 AR 粒度）</span></div></div>
      </div>
    </div>
  </div>`
  }

  /* ---- 维护段流 ---- */
  function taskMaint(tk){
    return `<div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">维护段作业流 · 网上问题主线（七步）</span>${pill('定位与萃取中','blue')}</div>
  <div class="af-pipeline">
    <div class="af-step done"><div class="as-dot">✓</div><b>问题受理</b><small>ITAUQ 正式渠道</small><span class="as-who ai">RMT</span></div>
    <div class="af-step done"><div class="as-dot">✓</div><b>已知推荐</b><small>知识库命中</small><span class="as-who ai">AI</span></div>
    <div class="af-step done"><div class="as-dot">✓</div><b>未知定位</b><small>代码+环境+日志</small><span class="as-who ai">AI</span></div>
    <div class="af-step run"><div class="as-dot">⏳</div><b>人工确认</b><small>张慷 补信息</small><span class="as-who human">张慷 确</span></div>
    <div class="af-step"><div class="as-dot">5</div><b>萃取入库</b><small>语料沉淀</small><span class="as-who ai">AI</span></div>
    <div class="af-step"><div class="as-dot">6</div><b>挂载地图</b><small>局点/版本</small><span class="as-who ai">AI</span></div>
    <div class="af-step"><div class="as-dot">7</div><b>报告生成</b><small>自动</small><span class="as-who ai">AI</span></div>
  </div></div>
  <div class="grid two" style="grid-template-columns:1.4fr 1fr">
    <div class="card card-pad"><div class="card-head"><span class="card-title">定位过程 · INC-2063 阈值下发失败</span></div>
      <div class="chat">
      <div class="msg sys"><div class="m-av">SYS</div><div class="m-body">工单来源：存量版本 V100R027C00 · 某局点 · ITAUQ 正式渠道 + WeLink 咨询（双源受理）</div></div>
      <div class="msg ai"><div class="m-av">AI</div><div class="m-body">已知问题推荐：命中知识库案例 <b>KNOW-CAND-001</b>（性能类必配容量回归模板）相似度 84%——<span class="warnline">⚠ 但下发失败与容量无关，判定为未知问题，进入定位</span></div></div>
      <div class="msg ai"><div class="m-av">AI</div><div class="m-body">定位综合：代码（PolicyResolver 变更历史）+ 环境（局点版本 V100R027C00 未含 fix-19a2c6d）+ 日志（下发超时 6 例）。建议：局点升级方案走补丁通道。</div></div>
      <div class="msg human"><div class="m-av">张</div><div class="m-body">确认走补丁通道；补充局点联系人信息，萃取消缺原因（未随版本走）入维护知识库。</div></div>
      </div>
    </div>
    <div class="right-stack">
      <div class="card card-pad"><div class="card-head"><span class="card-title">知识命中 · 与主线呼应</span></div>
        <div class="bubble-note">主线沉淀的 KNOW-CAND-001 在维护定位中被命中——<b>端到端知识回流闭环</b>的真实走通：需求 → 实验 → 缺陷 → 知识 → 维护复用。</div>
        <div style="margin-top:11px"><button class="btn soft small" data-action="open-evidence" data-ev="EV-KNOW">查看知识候选</button></div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">局点地图</span></div>
        <div class="detail-box"><div class="db-row"><small>局点</small><span>成都联通实验局（存量 V100R027C00）</span></div><div class="db-row"><small>影响面</small><span>阈值下发 · 6 例超时</span></div><div class="db-row"><small>补丁</small><span>${S.releaseReceipt?'走版本包 SP02':'cherry-pick fix-19a2c6d'}</span></div></div>
      </div>
    </div>
  </div>`
  }

  /* ---- 上下文与交接 tab ---- */
  function taskCtx(tk){
    return `<div class="grid two">
  <div class="card card-pad"><div class="card-head"><span class="card-title">上游交接（进入本段）</span></div>
    <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>${tk.type==='design'?'客户原始需求（成都联通反馈）':'设计段交付件包'}</b><small>${tk.type==='design'?'RR-2026052706021 · ON Toolkit · 高优':'AR-2026-0782 + US-1/2/3 + TR2-EXP-03 · MR !2319'}</small></div></div>
    ${tk.type==='dev'?`<div class="event-item"><div class="ev-dot amber">${ICO.flow}</div><div class="ev-body"><b>测试前移包（用例前移注入）</b><small>测新 12 + 圈旧 30 · 注入 step-03/07</small></div></div>`:''}
    ${tk.type==='test'?`<div class="event-item"><div class="ev-dot green">${ICO.check}</div><div class="ev-body"><b>开发自验证通过报告（MR 合入）</b><small>5000 条 26.8s · MR !2342 · 夜构建 7 日绿</small></div></div>`:''}
    ${tk.type==='maint'?`<div class="event-item"><div class="ev-dot blue">${ICO.maint}</div><div class="ev-body"><b>版本发布记录</b><small>${VERSION.code} SPC02</small></div></div>`:''}
  </div>
  <div class="card card-pad"><div class="card-head"><span class="card-title">下游交付（离开本段）</span></div>
    <div class="event-item"><div class="ev-dot blue">${ICO.doc}</div><div class="ev-body"><b>${tk.type==='design'?'交付件交接 → 开发段':tk.type==='dev'?'MR !2342 → 服务流水线续接':tk.type==='test'?'回归结论（H07）→ TR 整包':'知识萃取 → 局点/版本地图挂载'}</b><small>点击各段作业流面板查看衔接详情</small></div></div>
  </div>
  <div class="card card-pad" style="grid-column:1/-1"><div class="card-head"><span class="card-title">作业上下文快照</span><span class="card-note">Context/Revision 固定 · 随证据归档</span></div>
    <div class="detail-box" style="grid-template-columns:repeat(4,1fr);display:grid;gap:13px">
      <div><small style="color:var(--muted);font-size:11px">需求锚点</small><div class="mono" style="margin-top:4px">IR-2026-0109</div></div>
      <div><small style="color:var(--muted);font-size:11px">版本锚点</small><div class="mono" style="margin-top:4px">${VERSION.code}</div></div>
      <div><small style="color:var(--muted);font-size:11px">交付基线</small><div class="mono" style="margin-top:4px">DESIGN-REV-1.3.0</div></div>
      <div><small style="color:var(--muted);font-size:11px">沙箱</small><div class="mono" style="margin-top:4px">sandbox-dev2 · JDK21</div></div>
    </div>
  </div></div>`
  }
  /* ---- 证据 tab ---- */
  function taskEv(tk){
    const evs=tk.type==='design'?['EV-CHAT-5W2H','EV-TR2']:tk.type==='dev'?['EV-DIFF-FIX','EV-TC017','EV-STRATEGY']:tk.type==='test'?['EV-TC017','EV-STRATEGY','EV-DIFF-FIX']:['EV-KNOW'];
    return `<div class="evidence-strip">${evs.map(id=>{const e=EVIDENCE[id];return `<div class="evidence-card" data-action="open-evidence" data-ev="${id}"><span class="ev-kind">${e.kind}</span><b>${e.title}</b><small>${e.src} · ${e.ver}</small><span class="ev-link">查看原始内容 ↗</span></div>`}).join('')}</div>
  <div class="card card-pad" style="margin-top:16px"><div class="card-head"><span class="card-title">作业过程留痕</span></div>
  <div class="event-item"><div class="ev-dot blue">${ICO.spark}</div><div class="ev-body"><b>每一步 Agent 活动均留痕可审计</b><small>含输入快照 / 模型版本 / 工具调用 / 门禁判定 / 人工确认记录</small></div></div>
  <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>证据绑定决策</b><small>本任务产生的所有 H 决策均可在「我的工作台 → 待我决策」回溯对应证据</small></div></div>
  </div>`
  }

/* ---- IR 需求分析工作台（复用【设计段】原型三栏 IA） ---- */
  function irWorkbenchModal(){
    const irSteps=[
      ['ir-5w2h 结构化','七要素分解 · 阈值导入 5W2H 落账','done'],
      ['ir-group 分类决策','标准需求 · 全分析链路','done'],
      ['ir-scenario 场景分析','命中「告警阈值配置」存量场景，无新增（直通）','done'],
      ['ir-usecase 用例分析','UC-模板批量导入（11 字段），异常分支 3a/5a 覆盖','done'],
      ['ir-security / fmea / dfs','STRIDE · 割接窗口失效模式（IF-09/11 基线比对）','done'],
      ['ir-dfx 汇总','五维汇总 · 性能维（≤30s）置顶 + 冲突消解','done'],
      ['checker-ir 检查','三维检查 P0=0 ✓ · 放行','done'],
      ['ir-create-sr SR 提炼','3 条 SR 统一编号 · IR↔SR 追溯 100%','done']];
    const irAssets=[
      ['告警阈值配置场景树','命中存量场景','green'],
      ['割接窗口失效模式库','已比对','green'],
      ['北向性能基线 v2.1','已加载','green'],
      ['DFX 五维模板','已套用','green']];
    const srOut=[
      {id:'SR-2026-0344',name:'阈值模板分片并行导入',note:'核心 SR · 性能主路径（≤30s），AR-2026-0782 挂载',st:'green',lbl:'交付中'},
      {id:'SR-2026-0347',name:'导入模板格式校验与错误报告',note:'校验前置 · 失败率 ≤1% + 逐条原因报告',st:'green',lbl:'已完成'},
      {id:'SR-2026-0348',name:'阈值规则冲突检测',note:'安全维 STRIDE 消解产物 · 冲突检测与告警',st:'amber',lbl:'交付中'}];
    openModal(`
  <div class="modal-head" style="padding:15px 24px 11px"><div><small>设计段 · IR 需求分析工作台 · DesignHarness / ir-skill 15 子 Skill</small><h3>IR-2026-0109 告警阈值模板批量导入 · 需求分析与分解</h3></div>
  <span class="pill purple" style="margin-top:8px"><span class="dot"></span>分析完成 · SR 已提炼</span>
  <button class="modal-x" data-action="close-modal">✕</button></div>
  <div class="modal-body" style="padding:13px 24px">
    <div class="grid two" style="grid-template-columns:200px 1.05fr 1fr;gap:12px;align-items:start">
      <div>
        <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:7px"><span class="card-title" style="font-size:13px">执行步骤 · 8/8</span></div>
          <div class="progbar-thin"><i style="width:100%;background:var(--green)"></i></div>
          ${irSteps.map(s=>`<div class="event-item" style="padding:5px 0;border-bottom:1px dashed var(--line)"><div class="ev-dot ${s[2]==='done'?'green':'amber'}" style="font-size:10px;flex:0 0 auto">${s[2]==='done'?'✓':''}</div><div class="ev-body"><b style="font-size:11.5px">${s[0]}</b><small style="font-size:10.5px;line-height:1.45">${s[1]}</small></div></div>`).join('')}
        </div>
      </div>
      <div>
        <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:7px"><span class="card-title" style="font-size:13px">交互分析</span><span class="card-more" data-action="open-evidence" data-ev="EV-CHAT-5W2H">5W2H 全文 ↗</span></div>
          ${chatFlow()}
          <div class="bubble-note" style="margin-top:8px">关键决策点（架构前提 / 峰值口径）已强制确认后才放行 checker-ir——评审左移落点。</div>
        </div>
      </div>
      <div class="right-stack" style="gap:12px">
        <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:7px"><span class="card-title" style="font-size:13px">需求分析说明书 <span class="tag-code" style="margin-left:4px">ir-req-analysis.md</span></span></div>
          <div class="detail-box">
            <div class="db-row"><small>场景分析</small><span>命中存量「告警阈值配置」，无新增</span></div>
            <div class="db-row"><small>用例分析</small><span>UC-模板批量导入（11 字段 · 异常 3a/5a）</span></div>
            <div class="db-row"><small>DFX 分析</small><span>性能：5000 条 ≤30s（割接窗口）置顶</span></div>
            <div class="db-row"><small>安全</small><span>STRIDE 2 项 → 校验前置化解</span></div>
            <div class="db-row"><small>功能影响</small><span>新增 1 / 修改 2</span></div>
            <div class="db-row"><small>SR 分解</small><span>3 条（统一编号 · 追溯 100%）</span></div>
          </div>
        </div>
        <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:7px"><span class="card-title" style="font-size:13px">SR 分解结果 · ir-create-sr</span></div>
          ${srOut.map(sr=>`<div class="event-item" style="padding:5px 0;border-bottom:1px dashed var(--line)"><span class="tag-code" style="flex:0 0 auto">${sr.id}</span><div class="ev-body"><b style="font-size:12px">${sr.name}</b><small style="font-size:10.5px;line-height:1.45">${sr.note}</small></div>${tag(sr.lbl,sr.st)}</div>`).join('')}
          <div class="bubble-note" style="margin-top:7px">SR 已挂入版本空间分解树（需求全景可下钻），AR 拆分由后续 ar-skill 承接。</div>
        </div>
        <div class="card card-pad" style="box-shadow:none;padding:12px 13px"><div class="card-head" style="margin-bottom:7px"><span class="card-title" style="font-size:13px">分析资产引用 · 自动加载</span></div>
          ${irAssets.map(a=>`<div class="event-item" style="padding:4px 0;border-bottom:1px dashed var(--line)"><div class="ev-body"><b style="font-size:11.5px">${a[0]}</b></div>${tag(a[1],a[2])}</div>`).join('')}
        </div>
      </div>
    </div>
  </div>
  <div class="modal-foot"><span class="mf-note">评审通过后资产回刷行云 · 交付件经 MR !2319 归档设计仓（if-17）</span><button class="btn" data-action="close-modal">关闭</button><button class="btn primary" data-action="close-modal-ok">已阅并确认</button></div>`,'xwide')
  }

  return { TASKS, openTask, renderTask, irWorkbenchModal }
}
