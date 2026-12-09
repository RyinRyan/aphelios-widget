/* 工程面（Harness 工程师视角）：七个模块，由页内页签切换 */
import { ICO } from './icons.js'
import { pill, tag, demoStrip } from './common.js'

const MODULES = [['model', '运行总览'], ['workflow', '工作流编排'], ['events', '事件与触发器'], ['agents', 'Agent 能力配置'],
  ['runs', '运行与调度'], ['policies', '策略与质量门禁'], ['resources', '资源与环境']]

export function createHarness({ S, toast, evidenceModal }) {
  function hnModel(){
    return `<div class="harness-kpi-grid">
    <div class="harness-kpi"><b>17</b><small>在编工作流定义</small></div>
    <div class="harness-kpi"><b>42</b><small>今日 Agent 活动数</small></div>
    <div class="harness-kpi"><b style="color:var(--red)">1</b><small>Run 异常待处理</small></div>
    <div class="harness-kpi"><b>98.2%</b><small>门禁自动化率</small></div>
  </div>
  <div class="harness-kpi-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:18px">
    <div class="harness-kpi"><b>68%</b><small>自主循环占比（组织级提效）</small></div>
    <div class="harness-kpi"><b>3.2</b><small>人均并行任务（原 1.4）</small></div>
    <div class="harness-kpi"><b>2.4h</b><small>问题平均定位时长（原 8h）</small></div>
  </div>
  <div class="harness-grid">
    <div class="card card-pad">
      <div class="card-head"><span class="card-title">作业模型总览 · 四段</span><span class="card-note">六段定义（含首尾）与 Gate 完整可查</span></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>段</th><th>工作流</th><th>阶段</th><th>Gate</th><th>自动化</th></tr></thead><tbody>
        <tr class="clickable" data-action="wf-open" data-def="WF-01"><td><b>设计段</b></td><td class="mono">jdc-skill → if-17</td><td>RR→IR→SR→AR→TR2</td><td><span class="tag amber">SE 审 ×3</span></td><td><span class="tag green">高</span></td></tr>
        <tr class="clickable" data-action="wf-open" data-def="WF-02"><td><b>开发段</b></td><td class="mono">TSDD-GDD-Light</td><td>备料 4 步 + 自主 6 步 + 归档</td><td><span class="tag amber">人 4 · LLM 3</span></td><td><span class="tag green">极高</span></td></tr>
        <tr class="clickable" data-action="wf-open" data-def="WF-03"><td><b>测试段</b></td><td class="mono">cida-regression</td><td>策略→设计→影响→执行→归因→评估</td><td><span class="tag amber">H07 人工</span></td><td><span class="tag green">高</span></td></tr>
        <tr class="clickable" data-action="wf-open" data-def="WF-04"><td><b>维护段</b></td><td class="mono">rmt-online-main</td><td>受理→推荐→定位→确认→萃取→挂载→报告</td><td><span class="tag amber">H09 人工</span></td><td><span class="tag green">中</span></td></tr>
      </tbody></table></div>
      <div class="harness-note">✎ 洞察：设计段「TR2 实验环节」与测试段「影响分析圈旧」是本版本新接入的两类活动——对应流程约束 PDMC+ REQ-TH-114 与 OBP 质量红线。</div>
    </div>
    <div class="inspector">
      <div class="inspector-card purpose-card"><h5>本视图定位</h5><p>运行总览回答「今天 Agent 作业面整体健康吗」。深入编排、门禁与事件请切换上方的模块页签。数据口径：近 24h。</p></div>
      <div class="inspector-card"><h5>实时状态</h5>
        <div class="ss-row" style="padding:5px 0">事件总线<span class="pill green" style="margin-left:auto"><span class="dot"></span>消费正常</span></div>
        <div class="ss-row" style="padding:5px 0">调度器<span class="pill green" style="margin-left:auto"><span class="dot"></span>无积压</span></div>
        <div class="ss-row" style="padding:5px 0">沙箱池<span class="pill amber" style="margin-left:auto"><span class="dot"></span>2/8 占用</span></div>
      </div>
      <div class="inspector-card"><h5>今日焦点</h5><div class="inspector-alert"><div class="ia-ic">!</div><div><b>THRESHOLD-RUN-017-A1 · 1 用例失败</b><small>LLM 门禁已自动打回 step-05，等待归因闭环后重入。证据：EV-TC017（缺陷包）。</small></div></div></div>
    </div>
  </div>`
  }
  /* ===== 工作流定义数据（六段：受理 + 四段 + 出口） ===== */
  const WF_DEFS=[
   {id:'WF-00',seg:'受理',name:'intake-router',color:'#5b6b88',ver:'1.8.0',owner:'许翔宇',desc:'外部事件受理 · 分类路由 · 幂等去重',
    lanes:[
     {label:'主线',kind:'main',nodes:[
       {id:'n1',type:'event',title:'开始 · 外部事件到达',sub:'IR / RR / DTS / INC',who:'事件总线',
        ioIn:['IR_SUBMITTED','RR_SUBMITTED','DTS_OPENED','INC_REPORTED'],ioOut:['EventEnvelope'],
        rule:'事件签名校验通过且租户白名单命中',fail:'直接丢弃并记审计日志',timeout:'5s',retry:'0 次（幂等入口不重试）'},
       {id:'n2',type:'agent',title:'分类与路由',sub:'RouterAgent · 意图识别',who:'RouterAgent',
        ioIn:['EventEnvelope'],ioOut:['RouteDecision'],rule:'置信度 ≥ 0.85 自动路由，否则转人工分诊',fail:'低置信度 → 人工分诊队列',timeout:'30s',retry:'2 次'},
       {id:'n3',type:'cond',title:'幂等校验',sub:'event_id 去重',who:'规则引擎',
        ioIn:['RouteDecision'],ioOut:['DedupedEvent'],rule:'event_id 在 24h 窗口内未出现',fail:'重复事件 → 静默丢弃',timeout:'1s',retry:'0 次'},
       {id:'n4',type:'end',title:'分发到段',sub:'触发段工作流',who:'调度器',
        ioIn:['DedupedEvent'],ioOut:['AR_APPROVED','TR_PACKAGE'],rule:'目标段工作流已发布且非冻结版本',fail:'段工作流冻结 → 排队并告警',timeout:'—',retry:'—'}
     ]},
     {label:'异常',kind:'branch',chip:'低置信 ↩',chipKind:'amber',nodes:[
       {id:'n5',type:'gate',title:'人工分诊',sub:'SE 值班 · 15min SLA',who:'许翔宇',
        ioIn:['EventEnvelope'],ioOut:['RouteDecision'],rule:'人工指定目标段与优先级',fail:'超时 → 升级 HE',timeout:'15min',retry:'—'}
     ]}
    ]},
   {id:'WF-01',seg:'设计',name:'jdc-skill',color:'#7b61d1',ver:'2.1.0',owner:'曾观音',desc:'RR→5W2H→IR→SR→AR→TR2→if-17 归档',
    lanes:[
     {label:'主线',kind:'main',nodes:[
       {id:'n1',type:'event',title:'开始 · RR 受理',sub:'事件：RR_SUBMITTED',who:'事件总线',
        ioIn:['RR_SUBMITTED'],ioOut:['RR-Doc'],rule:'RR 字段完整度 ≥ 80%',fail:'字段缺失 → 退回提交人',timeout:'5s',retry:'0 次'},
       {id:'n2',type:'agent',title:'RR → 5W2H 澄清',sub:'DesignAgent · 15 子 Skill',who:'DesignAgent',
        ioIn:['RR-Doc'],ioOut:['5W2H'],rule:'5W2H 六要素无空缺',fail:'空缺项 → 生成澄清问题清单',timeout:'2h',retry:'2 次'},
       {id:'n3',type:'gate',title:'H01 IR 评审',sub:'人工 · SE 必签',who:'曾观音',
        ioIn:['5W2H','IR-Draft'],ioOut:['IR-Approved'],rule:'SE 显式签署 + 影响面已列全',fail:'不通过 → 打回 5W2H 澄清',timeout:'1 工作日',retry:'—'},
       {id:'n4',type:'agent',title:'IR → SR 拆解',sub:'按特性拆分',who:'DesignAgent',
        ioIn:['IR-Approved'],ioOut:['SR-List'],rule:'每个 SR 可独立验收',fail:'不可验收 → 退回重拆',timeout:'3h',retry:'2 次'},
       {id:'n5',type:'agent',title:'SR → AR 拆解',sub:'按可交付单元',who:'DesignAgent',
        ioIn:['SR-List'],ioOut:['AR-List'],rule:'每个 AR 有明确 owner 与验收口径',fail:'退回 SR 层重拆',timeout:'3h',retry:'2 次'},
       {id:'n6',type:'gate',title:'H02 AR 确认',sub:'人工 · SE 必签',who:'曾观音',
        ioIn:['AR-List'],ioOut:['AR_APPROVED'],rule:'AR 粒度与排期确认',fail:'不通过 → 打回 SR→AR 拆解',timeout:'1 工作日',retry:'—'},
       {id:'n7',type:'agent',title:'TR2 实验设计',sub:'容量/性能基线',who:'DesignAgent',
        ioIn:['AR_APPROVED'],ioOut:['TR2-EXP'],rule:'三档基线（0.5w/1w/2w）齐备',fail:'基线缺失 → 打回实验设计',timeout:'4h',retry:'2 次'},
       {id:'n8',type:'end',title:'if-17 归档',sub:'交付件包',who:'归档服务',
        ioIn:['TR2-EXP','IR','SR','AR'],ioOut:['MR !2319'],rule:'交付件版本与 AR 一一对应',fail:'版本错配 → 阻断归档',timeout:'—',retry:'—'}
     ]},
     {label:'打回',kind:'branch',chip:'评审不通过 ↩',chipKind:'red',nodes:[
       {id:'n9',type:'cond',title:'打回责任步',sub:'携带评审意见',who:'编排引擎',
        ioIn:['ReviewReject'],ioOut:['RetryContext'],rule:'定位到产生该交付件的步骤',fail:'无法定位 → 整段重跑',timeout:'—',retry:'—'},
       {id:'n10',type:'agent',title:'重入澄清',sub:'不回退已签步骤',who:'DesignAgent',
        ioIn:['RetryContext'],ioOut:['5W2H'],rule:'已通过 Gate 的交付件不重做',fail:'—',timeout:'2h',retry:'2 次'}
     ]}
    ]},
   {id:'WF-02',seg:'开发',name:'TSDD-GDD-Light',color:'#16a36a',ver:'2.4.1',owner:'秦岩',desc:'备料 4 步 + 自主 6 步 + 归档 · 四道门禁',
    lanes:[
     {label:'主线',kind:'main',nodes:[
       {id:'n1',type:'event',title:'开始 · AR 就绪',sub:'事件：AR_APPROVED',who:'事件总线',
        ioIn:['AR_APPROVED'],ioOut:['AR-Context'],rule:'AR 已签署且依赖 AR 全部就绪',fail:'依赖未就绪 → 排队等待',timeout:'5s',retry:'0 次'},
       {id:'n2',type:'agent',title:'阶段一 · 备料',sub:'plan/tasks/调测项 · 4 步',who:'TSDD Agent',
        ioIn:['AR-Context','TSD'],ioOut:['Plan','TaskList','EnvSpec'],rule:'调测环境探活通过',fail:'环境不可用 → 自动切换 sandbox',timeout:'1h',retry:'3 次'},
       {id:'n3',type:'gate',title:'G1 实现计划确认',sub:'人工 · 秦岩 必签',who:'秦岩',
        ioIn:['Plan','TaskList'],ioOut:['Plan-Approved'],rule:'任务拆分与工时估算确认',fail:'不通过 → 打回备料',timeout:'4h',retry:'—'},
       {id:'n4',type:'agent',title:'阶段二 · 自主循环',sub:'step-05~10 六步',who:'TSDD Agent',
        ioIn:['Plan-Approved'],ioOut:['Code-Diff','UT-Report'],rule:'step-03 用例确认 + step-07 UT 校验通过',fail:'LLM 门禁打回 step-05 责任位',timeout:'6h',retry:'3 次（Watchdog）'},
       {id:'n5',type:'gate',title:'G-MR MR 审核',sub:'LLM 门禁 · 检视意见',who:'ReviewLLM',
        ioIn:['Code-Diff'],ioOut:['MR-Approved'],rule:'检视意见 0 条未回复 + 覆盖率达标',fail:'打回 step-05 责任位',timeout:'30min',retry:'3 次（Watchdog）'},
       {id:'n6',type:'agent',title:'服务流水线接续',sub:'构建 / 部署 / 冒烟',who:'PipelineAgent',
        ioIn:['MR-Approved'],ioOut:['Candidate-Build'],rule:'冒烟用例全通过',fail:'回滚构建，保留现场',timeout:'40min',retry:'2 次'},
       {id:'n7',type:'gate',title:'G4 归档确认',sub:'人工 · 秦岩',who:'秦岩',
        ioIn:['Candidate-Build'],ioOut:['TR_PACKAGE'],rule:'交付件与 AR 一致',fail:'不通过 → 打回流水线',timeout:'2h',retry:'—'},
       {id:'n8',type:'end',title:'完成 · 转测就绪',sub:'触发测试段',who:'调度器',
        ioIn:['TR_PACKAGE'],ioOut:['TR_PACKAGE'],rule:'测试段工作流就绪',fail:'—',timeout:'—',retry:'—'}
     ]},
     {label:'失败',kind:'branch',chip:'门禁失败 ↩',chipKind:'red',nodes:[
       {id:'n9',type:'cond',title:'打回责任步',sub:'携带失败上下文',who:'编排引擎',
        ioIn:['GateFail'],ioOut:['RetryContext'],rule:'最小打回：只回退责任步骤',fail:'—',timeout:'—',retry:'—'},
       {id:'n10',type:'agent',title:'重入自主循环',sub:'不回退已完成步',who:'TSDD Agent',
        ioIn:['RetryContext'],ioOut:['Code-Diff'],rule:'已通过步骤投资受保护',fail:'—',timeout:'6h',retry:'3 次'}
     ]},
     {label:'兜底',kind:'branch',chip:'3 次失败 ↩',chipKind:'amber',nodes:[
       {id:'n11',type:'gate',title:'升级人工',sub:'推送秦岩 · 防死循环',who:'秦岩',
        ioIn:['WatchdogAlert'],ioOut:['Manual-Takeover'],rule:'同一门禁连续 3 次失败',fail:'—',timeout:'—',retry:'—'}
     ]}
    ]},
   {id:'WF-03',seg:'测试',name:'cida-regression',color:'#d98a20',ver:'1.6.2',owner:'李智勇',desc:'策略→设计→影响→执行→归因→评估',
    lanes:[
     {label:'主线',kind:'main',nodes:[
       {id:'n1',type:'event',title:'开始 · 转测包到达',sub:'事件：TR_PACKAGE',who:'事件总线',
        ioIn:['TR_PACKAGE'],ioOut:['Build-Ref'],rule:'构建可部署且版本号匹配',fail:'版本错配 → 退回开发段',timeout:'5s',retry:'0 次'},
       {id:'n2',type:'agent',title:'测试策略生成',sub:'测新 + 测旧口径',who:'TestAgent',
        ioIn:['Build-Ref','AR-List'],ioOut:['TestStrategy'],rule:'覆盖 AR 全部验收点',fail:'覆盖缺口 → 补策略',timeout:'1h',retry:'2 次'},
       {id:'n3',type:'agent',title:'用例设计',sub:'12 条文本用例',who:'TestAgent',
        ioIn:['TestStrategy'],ioOut:['TestCases'],rule:'用例可执行且断言明确',fail:'不可执行 → 重写',timeout:'2h',retry:'2 次'},
       {id:'n4',type:'agent',title:'影响分析圈旧',sub:'回归 30 条',who:'TestAgent',
        ioIn:['Code-Diff'],ioOut:['RegressionSet'],rule:'改动面 → 用例映射完整',fail:'映射缺失 → 全量回归兜底',timeout:'1h',retry:'2 次'},
       {id:'n5',type:'agent',title:'执行与归因',sub:'Run + 失败归因建议',who:'TestAgent',
        ioIn:['TestCases','RegressionSet'],ioOut:['RunReport','AttributionDraft'],rule:'失败用例均带归因建议',fail:'无法归因 → 转 H10',timeout:'3h',retry:'2 次'},
       {id:'n6',type:'gate',title:'H10 缺陷归因确认',sub:'人工 · 必签',who:'秦岩',
        ioIn:['AttributionDraft'],ioOut:['Fix-Task'],rule:'人确认根因方向（AI 仅建议）',fail:'不认可 → 打回重新归因',timeout:'4h',retry:'—'},
       {id:'n7',type:'gate',title:'H07 回归结论审定',sub:'人工 · 李智勇',who:'李智勇',
        ioIn:['RunReport'],ioOut:['Regression-Passed'],rule:'42 用例全通过 + 质量红线无豁免',fail:'不通过 → 打回执行',timeout:'1 工作日',retry:'—'},
       {id:'n8',type:'end',title:'结论输出',sub:'回归报告 · 容量结论',who:'归档服务',
        ioIn:['Regression-Passed'],ioOut:['TR-Decision-Input'],rule:'报告含证据链引用',fail:'—',timeout:'—',retry:'—'}
     ]},
     {label:'打回',kind:'branch',chip:'不通过 ↩',chipKind:'red',nodes:[
       {id:'n9',type:'cond',title:'打回执行',sub:'保留已通过用例',who:'编排引擎',
        ioIn:['Reject'],ioOut:['RetryContext'],rule:'只重跑受影响用例',fail:'—',timeout:'—',retry:'—'}
     ]}
    ]},
   {id:'WF-04',seg:'维护',name:'rmt-online-main',color:'#3478f6',ver:'3.0.4',owner:'张慷',desc:'受理→推荐→定位→确认→萃取→挂载→报告',
    lanes:[
     {label:'主线',kind:'main',nodes:[
       {id:'n1',type:'event',title:'开始 · 网上问题受理',sub:'事件：INC_REPORTED',who:'事件总线',
        ioIn:['INC_REPORTED'],ioOut:['INC-Doc'],rule:'局点 / 版本 / 现象三要素齐备',fail:'要素缺失 → 退回',timeout:'5s',retry:'0 次'},
       {id:'n2',type:'agent',title:'检索与推荐',sub:'DTS + 知识库相似案例',who:'MaintAgent',
        ioIn:['INC-Doc'],ioOut:['SimilarCases'],rule:'相似度 Top3 已给出',fail:'无相似 → 走全量定位',timeout:'20min',retry:'2 次'},
       {id:'n3',type:'agent',title:'定位与验证',sub:'抓包 / 日志 / 复现',who:'MaintAgent',
        ioIn:['SimilarCases','Logs'],ioOut:['RootCauseDraft'],rule:'根因可复现',fail:'不可复现 → 转人工',timeout:'4h',retry:'2 次'},
       {id:'n4',type:'gate',title:'H09 分析结论确认',sub:'人工 · 张慷',who:'张慷',
        ioIn:['RootCauseDraft'],ioOut:['RootCause-Approved'],rule:'人确认根因与影响面',fail:'不认可 → 打回定位',timeout:'1 工作日',retry:'—'},
       {id:'n5',type:'agent',title:'知识萃取',sub:'形成知识候选',who:'KnowledgeAgent',
        ioIn:['RootCause-Approved'],ioOut:['KB-Candidate'],rule:'可复用且不泄露局点信息',fail:'不可复用 → 仅归档',timeout:'1h',retry:'2 次'},
       {id:'n6',type:'agent',title:'挂载与报告',sub:'版本 / 组件 / 特性',who:'AssetMapAgent',
        ioIn:['KB-Candidate'],ioOut:['KB-2026-01125','INC-Report'],rule:'挂载点存在且唯一',fail:'挂载失败 → 告警',timeout:'30min',retry:'2 次'},
       {id:'n7',type:'end',title:'闭环 · 反哺设计段',sub:'模板规范回流',who:'调度器',
        ioIn:['INC-Report'],ioOut:['DesignTemplate'],rule:'48h 内补丁闭环',fail:'超时 → 触发版本回退评估',timeout:'—',retry:'—'}
     ]},
     {label:'打回',kind:'branch',chip:'结论不认可 ↩',chipKind:'red',nodes:[
       {id:'n8',type:'cond',title:'打回定位',sub:'携带质疑点',who:'编排引擎',
        ioIn:['Reject'],ioOut:['RetryContext'],rule:'只重跑定位步骤',fail:'—',timeout:'—',retry:'—'}
     ]}
    ]},
   {id:'WF-05',seg:'出口',name:'release-gate',color:'#d94d5c',ver:'1.2.0',owner:'许翔宇',desc:'TR 整包 → 出口决策 → 发布 → 回执校验',
    lanes:[
     {label:'主线',kind:'main',nodes:[
       {id:'n1',type:'event',title:'开始 · TR 整包汇聚',sub:'事件：TR_DECISION_INPUT',who:'事件总线',
        ioIn:['TR_DECISION_INPUT'],ioOut:['TR-Package'],rule:'四段证据链完整',fail:'证据缺失 → 阻断',timeout:'5s',retry:'0 次'},
       {id:'n2',type:'gate',title:'H08 TR 出口决策',sub:'人工 · 许翔宇',who:'许翔宇',
        ioIn:['TR-Package'],ioOut:['Release-Request'],rule:'风险已列全且发布范围明确',fail:'不通过 → 退回测试段',timeout:'1 工作日',retry:'—'},
       {id:'n3',type:'agent',title:'发布流水线',sub:'构建 / 签名 / 灰度',who:'ReleaseAgent',
        ioIn:['Release-Request'],ioOut:['Release-Job'],rule:'签名校验通过',fail:'失败 → 自动回滚',timeout:'2h',retry:'2 次'},
       {id:'n4',type:'gate',title:'回执校验',sub:'自动 · 比对发布单',who:'规则引擎',
        ioIn:['Release-Job'],ioOut:['Release-Receipt'],rule:'回执 SUCCEEDED 且版本号一致',fail:'不一致 → 告警并冻结',timeout:'10min',retry:'1 次'},
       {id:'n5',type:'end',title:'完成 · 进入版本包',sub:'版本快照固化',who:'归档服务',
        ioIn:['Release-Receipt'],ioOut:['Version-Snapshot'],rule:'快照可回滚',fail:'—',timeout:'—',retry:'—'}
     ]},
     {label:'退回',kind:'branch',chip:'决策不通过 ↩',chipKind:'red',nodes:[
       {id:'n6',type:'cond',title:'退回测试段',sub:'附决策意见',who:'编排引擎',
        ioIn:['Reject'],ioOut:['RetryContext'],rule:'退回至 H07 前',fail:'—',timeout:'—',retry:'—'}
     ]}
    ]}
  ];
  const WF_TYPE_LABEL={event:'事件',agent:'Agent',gate:'门禁',cond:'条件',end:'出口'};
  function wfDef(){return WF_DEFS.find(d=>d.id===S.wfDef)||WF_DEFS[1]}
  function wfNodeList(def){return def.lanes.reduce((a,l)=>a.concat(l.nodes),[])}
  function wfCurNode(){
    const def=wfDef();const list=wfNodeList(def);
    return list.find(n=>n.id===S.wfNode)||list[0];
  }
  function wfLiveNode(def){
    if(def.id==='WF-02') return !S.diagnosisConfirmed?'n4':!S.retestPassed?'n5':'n6';
    if(def.id==='WF-03') return !S.diagnosisConfirmed?'n5':!S.regressionApproved?'n7':'n8';
    if(def.id==='WF-05') return S.regressionApproved?(S.trApproved?'n3':'n2'):null;
    if(def.id==='WF-04') return S.knowledgeApproved?'n6':'n4';
    if(def.id==='WF-01') return S.diagnosisConfirmed?'n8':'n6';
    return null;
  }
  function wfNodeHTML(n){
    const sel=wfCurNode().id===n.id;
    const live=wfLiveNode(wfDef())===n.id;
    return `<div class="wf-node t-${n.type} ${sel?'sel':''} ${live?'live-node':''}" data-action="wf-node" data-node="${n.id}" title="${n.title}">
    ${live?'<span class="wf-live">运行中</span>':''}
    <div class="wn-top"><span class="wn-type">${WF_TYPE_LABEL[n.type]}</span><span class="wn-id">${n.id}</span></div>
    <b>${n.title}</b><small>${n.sub}</small>
  </div>`;
  }
  function wfLaneHTML(lane){
    const body=lane.nodes.map(wfNodeHTML).join('<div class="wf-link"></div>');
    return `<div class="wf-lane">
    <div class="wf-lane-head"><span>${lane.kind==='main'?'MAIN':'BRANCH'}</span><b>${lane.label}</b></div>
    <div class="wf-lane-track ${lane.kind==='branch'?'branch':''}">
      ${lane.chip?`<span class="wf-branch-chip ${lane.chipKind||'red'}">${lane.chip}</span><div class="wf-link"></div>`:''}${body}
    </div>
  </div>`;
  }
  function wfInspectorHTML(){
    const n=wfCurNode();const def=wfDef();
    const isGate=n.type==='gate';
    return `<div class="wf-panel">
    <div class="wf-insp-head"><b>节点配置 · ${n.id}</b><small>${def.name} · ${WF_TYPE_LABEL[n.type]}节点</small></div>
    <div class="wf-insp-body">
      <div class="wf-field"><label>节点名称</label><input value="${n.title}" data-action="wf-noop"></div>
      <div class="wf-field"><label>节点类型</label>
        <select data-action="wf-noop">${Object.keys(WF_TYPE_LABEL).map(k=>`<option ${k===n.type?'selected':''}>${WF_TYPE_LABEL[k]}</option>`).join('')}</select></div>
      <div class="wf-field"><label>执行者</label>
        <select data-action="wf-noop">${['事件总线','调度器','编排引擎','TSDD Agent','DesignAgent','TestAgent','MaintAgent','ReviewLLM','PipelineAgent','ReleaseAgent','KnowledgeAgent','AssetMapAgent','规则引擎','归档服务','秦岩','曾观音','李智勇','张慷','许翔宇'].map(w=>`<option ${w===n.who?'selected':''}>${w}</option>`).join('')}</select></div>
      <div class="wf-field"><label>输入制品</label><div class="wf-io">${n.ioIn.map(x=>`<span>${x}</span>`).join('')}</div></div>
      <div class="wf-field"><label>输出制品</label><div class="wf-io">${n.ioOut.map(x=>`<span>${x}</span>`).join('')}</div></div>
      <div class="wf-field"><label>${isGate?'通过条件':'完成判据'}</label><div class="wf-val">${n.rule}</div></div>
      <div class="wf-field"><label>失败策略</label><div class="wf-val" style="border-color:${n.fail.includes('打回')?'#f6d3d8':'#e9eef7'};color:${n.fail.includes('打回')?'#c0394a':'#2b3a55'}">${n.fail}</div></div>
      <div class="wf-field"><label>超时 / 重试</label><div class="wf-val mono">${n.timeout} · ${n.retry}</div></div>
      ${isGate?`<div class="wf-field"><label>Watchdog 规则</label><div class="wf-val">同一门禁连续 3 次失败 → 升级人工接管（防死循环兜底）</div></div>`:''}
      <div style="display:flex;gap:7px;margin-top:4px">
        <button class="btn primary" style="flex:1;padding:7px;font-size:12px" data-action="wf-save">保存节点</button>
        <button class="btn" style="padding:7px 10px;font-size:12px" data-action="wf-noop">复制</button>
      </div>
    </div>
  </div>`;
  }
  function hnWorkflow(){
    const def=wfDef();
    return `<div class="wf-segbar">
    <span class="ws-cap">六段定义</span>
    ${WF_DEFS.map(d=>`<div class="wf-seg ${d.id===def.id?'active':''}" data-action="wf-pick" data-def="${d.id}">
      <i style="background:${d.color}"></i><b>${d.seg}</b><small>${d.name}@${d.ver}</small>
    </div>`).join('')}
  </div>
  <div class="wf-studio wf-studio-2">
    <div class="wf-panel">
      <div class="wf-toolbar">
        <div class="wf-title"><b>${def.name} · ${def.seg}段</b><small>${def.desc} · Owner ${def.owner} · ${def.lanes.reduce((a,l)=>a+l.nodes.length,0)} 节点 / ${def.lanes.filter(l=>l.kind==='branch').length} 分支</small></div>
        <button class="btn" data-action="wf-noop">+ 节点</button>
        <button class="btn" data-action="wf-noop">校验</button>
        <button class="btn primary" data-action="wf-publish">发布 ${def.ver}</button>
      </div>
      <div class="wf-canvas"><div class="wf-graph">${def.lanes.map(wfLaneHTML).join('')}</div></div>
      <div class="wf-legend">
        <span><i style="background:#e3eefe;border-color:#c9dcf8"></i>事件触发</span>
        <span><i style="background:#d9f3e7;border-color:#bfe8d5"></i>Agent 执行</span>
        <span><i style="background:#fbeed2;border-color:#ecd9ae"></i>门禁（人工/LLM）</span>
        <span><i style="background:#eae3fb;border-color:#ddd2f5"></i>条件分支</span>
        <span><i style="background:#e8edf5;border-color:#cfd8e6"></i>出口</span>
        <span style="margin-left:auto">当前版本 ${def.name}@${def.ver} · 异常一键回上一版</span>
      </div>
    </div>
    ${wfInspectorHTML()}
  </div>
  <div class="harness-note">✎ 门禁失败不整链回退，只打回责任步骤重入——这是「最小打回」原则，保护已通过步骤的投资。Watchdog 看门狗规则：同一门禁 3 次失败即升级人工（防死循环兜底）。点击任意节点可查看/编辑其执行者、输入输出制品、通过条件与失败策略；绿框「运行中」节点对应当前在跑实例的位置。</div>`;
  }

  function hnEvents(){
    return `<div class="harness-grid">
  <div class="card card-pad">
    <div class="card-head"><span class="card-title">事件与触发器</span><span class="card-note">事件驱动 × 轮询兜底</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>事件</th><th>触发器</th><th>目标</th><th>幂等</th></tr></thead><tbody>
      <tr><td class="mono">AR_APPROVED</td><td>设计段 if-17 归档完成</td><td>启动开发段备料</td><td><span class="tag green">去重键 arId+rev</span></td></tr>
      <tr><td class="mono">MR_MERGED</td><td>codehub webhook</td><td>拉起服务流水线（MR 合入续接）</td><td><span class="tag green">commit SHA</span></td></tr>
      <tr><td class="mono">REGRESSION_FAILED</td><td>CIDA 回归执行器</td><td>生成缺陷证据包 → H10 决策卡</td><td><span class="tag green">runId+caseId</span></td></tr>
      <tr><td class="mono">KNOW_CANDIDATE</td><td>萃取完成</td><td>H09 审核卡 → 知识库写入</td><td><span class="tag green">候选 ID</span></td></tr>
      <tr><td class="mono">RELEASE_PENDING</td><td>TR 审定 H08</td><td>发布流水线 + 回执监听</td><td><span class="tag green">trId</span></td></tr>
    </tbody></table></div>
    <div class="harness-note">✎ 全部触发器带幂等键——事件重放不会造成重复动作；轮询兜底（5min）覆盖 webhook 丢失场景。</div>
  </div>
  <div class="inspector">
    <div class="inspector-card purpose-card"><h5>本视图定位</h5><p>回答「什么事件会启动什么作业」。事件的接收/消费/重放是 Harness 的基础能力。</p></div>
    <div class="inspector-card"><h5>今日事件量</h5>
      <div class="detail-box"><div class="db-row"><small>接收</small><span>1,842</span></div><div class="db-row"><small>消费</small><span>1,842（零积压）</span></div><div class="db-row"><small>重放</small><span>3（webhook 丢失补收）</span></div></div>
    </div>
  </div></div>`
  }
  function hnAgents(){
    return `<div class="harness-grid">
  <div class="card card-pad">
    <div class="card-head"><span class="card-title">Agent 能力配置</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Agent</th><th>职责</th><th>工具授权</th><th>护栏</th></tr></thead><tbody>
      <tr><td><b>TSDD Agent</b></td><td>开发段自主循环执行</td><td><span class="tag blue">读代码仓</span> <span class="tag blue">沙箱执行</span> <span class="tag blue">提 MR（不合并）</span></td><td><span class="tag amber">MR 必经人审 · 不碰主干</span></td></tr>
      <tr><td><b>TestAgent</b></td><td>回归执行与证据包</td><td><span class="tag blue">CIDA 触发</span> <span class="tag blue">证据写入</span></td><td><span class="tag amber">归因不落最终根因</span></td></tr>
      <tr><td><b>DesignHarness</b></td><td>设计段 15 子 Skill</td><td><span class="tag blue">知识检索</span> <span class="tag blue">文档仓写</span></td><td><span class="tag amber">交付件必经 SE 审</span></td></tr>
      <tr><td><b>RMT Agent</b></td><td>维护定位与萃取</td><td><span class="tag blue">日志检索</span> <span class="tag blue">环境巡检</span></td><td><span class="tag amber">知识写入必经 H09</span></td></tr>
      <tr><td><b>KnowledgeAgent</b></td><td>知识萃取候选生成</td><td><span class="tag blue">语料读取</span></td><td><span class="tag amber">只写候选区</span></td></tr>
    </tbody></table></div>
  </div>
  <div class="inspector">
    <div class="inspector-card purpose-card"><h5>本视图定位</h5><p>回答「AI 被授权做什么、被禁止做什么」。每个 Agent 的工具授权面与护栏在此集中管理。</p></div>
    <div class="inspector-card"><h5>护栏统计</h5>
      <div class="detail-box"><div class="db-row"><small>硬护栏</small><span>4 条（不碰主干 / 不落根因…）</span></div><div class="db-row"><small>软护栏</small><span>9 条（门禁 / 审计留痕…）</span></div></div>
    </div>
    <div class="inspector-card"><h5>并发架构 · 高效</h5>
      <div class="detail-box"><div class="db-row"><small>调度</small><span>Router 常驻调度 × Worker 池</span></div><div class="db-row"><small>今日峰值</small><span>12 并发 Run（无排队）</span></div><div class="db-row"><small>托管平台</small><span>并发托管 · 任务排队可观测</span></div></div>
    </div>
  </div></div>`
  }
  function hnRuns(){
    return `<div class="harness-kpi-grid">
    <div class="harness-kpi"><b>17</b><small>运行中 Run</small></div>
    <div class="harness-kpi"><b>23</b><small>今日完成</small></div>
    <div class="harness-kpi alert"><b>1</b><small>异常 Run 待处理</small></div>
    <div class="harness-kpi"><b>41m</b><small>平均 Run 时长</small></div>
  </div>
  <div class="harness-grid">
    <div class="card card-pad">
      <div class="card-head"><span class="card-title">Run 追踪</span></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Run</th><th>工作流</th><th>步骤</th><th>状态</th></tr></thead><tbody>
        <tr style="background:#fff8f8"><td class="mono">THRESHOLD-RUN-017-A1</td><td>cida-regression</td><td>${S.retestPassed?'A2 · 7/7':'A1 · 6/7'}</td><td><span class="tag red">失败用例 EV-TC017</span></td></tr>
        <tr><td class="mono">tsdd-run-svc-a</td><td>TSDD-GDD-Light</td><td>step-05 自主循环</td><td><span class="tag blue">运行中</span></td></tr>
        <tr><td class="mono">svc-pipeline-2342</td><td>服务流水线</td><td>部署完成 · 冒烟绿</td><td><span class="tag green">完成</span></td></tr>
        <tr><td class="mono">rmt-locate-2063</td><td>rmt-online-main</td><td>04 人工确认</td><td><span class="tag amber">等人工</span></td></tr>
      </tbody></table></div>
      <div style="margin-top:13px;display:flex;gap:9px"><button class="btn soft small" data-action="open-evidence" data-ev="EV-TC017">查看异常 Run 证据</button><button class="btn small" data-action="noop">重放事件</button></div>
    </div>
    <div class="inspector">
      <div class="inspector-card purpose-card"><h5>本视图定位</h5><p>回答「哪个 Run 卡住了、为什么」。异常 Run 自动归档上下文证据，处理动作可追溯。</p></div>
      <div class="inspector-card"><h5>异常处置 SOP</h5>
        <div class="ctrl-list">
          <div class="ctrl-row"><span class="ctrl-dot auto"></span><span>LLM 门禁自动打回（已执行）</span></div>
          <div class="ctrl-row"><span class="ctrl-dot human"></span><span>H10 归因确认（今日待办）</span></div>
          <div class="ctrl-row"><span class="ctrl-dot auto"></span><span>修复 Run A2 自动接管（待归因后）</span></div>
        </div>
      </div>
    </div>
  </div>`
  }
  function hnPolicies(){
    return `<div class="grid two">
  <div class="card card-pad"><div class="card-head"><span class="card-title">策略与质量门禁 · 六道人工门</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>门</th><th>点</th><th>类型</th><th>状态</th></tr></thead><tbody>
      <tr><td class="mono">H07</td><td>回归结论审定</td><td><span class="tag amber">人工</span></td><td>${S.regressionApproved?tag('已通过','green'):S.retestPassed?tag('待审定','amber'):tag('未到达','gray')}</td></tr>
      <tr><td class="mono">H08</td><td>TR 整包出口决策</td><td><span class="tag amber">人工</span></td><td>${S.trApproved?tag('已通过','green'):tag('未到达','gray')}</td></tr>
      <tr><td class="mono">H09</td><td>知识候选审核</td><td><span class="tag amber">人工</span></td><td>${S.knowledgeApproved?tag('已通过','green'):tag('未到达','gray')}</td></tr>
      <tr><td class="mono">H10</td><td>缺陷归因确认</td><td><span class="tag amber">人工</span></td><td>${S.diagnosisConfirmed?tag('已通过','green'):tag('待确认','red')}</td></tr>
      <tr><td class="mono">G1-G4</td><td>TSDD 四道确认（计划/用例/调测/归档）</td><td><span class="tag amber">人工</span></td><td>${tag('已通过','green')}</td></tr>
      <tr><td class="mono">LLM×3</td><td>检视/UT/MR 审核门禁</td><td><span class="tag blue">自动</span></td><td>${tag('运行中','blue')}</td></tr>
    </tbody></table></div>
    <div class="bubble-note" style="margin-top:11px">* 演示建议顺序：H10 归因确认 → H07 回归审定 → H08 TR 出口 → 发布回执 → H09 知识入库（与七步状态机节奏一致）。</div>
  </div>
  <div class="right-stack">
    <div class="card card-pad"><div class="card-head"><span class="card-title">为什么这六道必须是人</span></div>
      <div class="ctrl-list">
        <div class="ctrl-row"><span class="ctrl-dot human"></span><span><b>归因（H10）</b>：AI 归因是建议非根因——错误归因会造成修复方向错误。</span></div>
        <div class="ctrl-row"><span class="ctrl-dot human"></span><span><b>回归（H07）</b>：回归通过与否直接决定转测，质量红线不委托。</span></div>
        <div class="ctrl-row"><span class="ctrl-dot human"></span><span><b>出口（H08）</b>：TR 是版本出口承诺，责任不可转移。</span></div>
        <div class="ctrl-row"><span class="ctrl-dot human"></span><span><b>知识（H09）</b>：错误知识会污染后续所有定位，写入权收到人。</span></div>
        <div class="ctrl-row"><span class="ctrl-dot human"></span><span><b>备料（G1-G4）</b>：信息齐备是自主循环安全的前提。</span></div>
      </div>
    </div>
  </div></div>`
  }
  function hnResources(){
    return `<div class="grid two">
  <div class="card card-pad"><div class="card-head"><span class="card-title">沙箱池</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>沙箱</th><th>规格</th><th>占用</th><th>状态</th></tr></thead><tbody>
      <tr><td class="mono">sandbox-dev2</td><td>8C16G · JDK21</td><td>tsdd-run-svc-a</td><td><span class="tag blue">运行中</span></td></tr>
      <tr><td class="mono">sandbox-cida-1</td><td>16C32G</td><td>THRESHOLD-RUN-017-A1</td><td><span class="tag red">异常待处理</span></td></tr>
      <tr><td class="mono">sandbox-dev3</td><td>8C16G · JDK21</td><td>—</td><td><span class="tag green">空闲</span></td></tr>
      <tr><td class="mono">sandbox-rmt</td><td>4C8G</td><td>rmt-locate-2063</td><td><span class="tag amber">等人工</span></td></tr>
    </tbody></table></div>
  </div>
  <div class="right-stack">
    <div class="card card-pad"><div class="card-head"><span class="card-title">镜像与依赖</span></div>
      <div class="detail-box"><div class="db-row"><small>基础镜像</small><span class="mono">on-toolkit:jdk21-2.2</span></div><div class="db-row"><small>模型服务</small><span>GLM-5.3 · 代码路径已灰度</span></div><div class="db-row"><small>依赖锁</small><span>pnpm-lock / pom 均锁定</span></div><div class="db-row"><small>BYOM</small><span>本地执行机已注册 2 台（工位 CLI ×2 · 云端协同）</span></div></div>
    </div>
    <div class="card card-pad"><div class="card-head"><span class="card-title">成本（今日）</span></div>
      <div class="detail-box"><div class="db-row"><small>沙箱机时</small><span>17.2 h</span></div><div class="db-row"><small>模型 tokens</small><span>4.2M（代码路径 61%）</span></div></div>
    </div>
  </div></div>`
  }

  function renderHarness() {
    const t = S.harnessTab
    let body = ''
    if (t === 'model') body = hnModel()
    else if (t === 'workflow') body = hnWorkflow()
    else if (t === 'events') body = hnEvents()
    else if (t === 'agents') body = hnAgents()
    else if (t === 'runs') body = hnRuns()
    else if (t === 'policies') body = hnPolicies()
    else body = hnResources()
    return `
    ${demoStrip()}
    <div class="hero-eyebrow" style="margin-bottom:4px">工程面 · Harness 工程工作区</div>
    <div class="tabbar harness-tabs">${MODULES.map(m => `<div class="tab ${t === m[0] ? 'active' : ''}" data-action="harness-tab" data-tab="${m[0]}">${m[1]}${m[0] === 'runs' ? '<span class="tab-badge">1</span>' : ''}</div>`).join('')}</div>
    ${body}`
  }

  return { renderHarness, currentDef: wfDef }
}
