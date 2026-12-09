import { ICO, NAV_IC } from './icons.js'
import { createState, createMockData } from './mockData.js'

// All mutable demo data and actions belong to one card instance.
export function createWorkbench(view) {
const S = createState()
const { PEOPLE, TONE, VERSION, REQS } = createMockData()
/* AR 状态冒泡上卷：SR 与需求状态派生 */
function arStatus(s){return{testing:'回归测试',dev:'开发中',design:'设计中',done:'已交付'}[s]||s}
function srBubble(sr){
  const st=sr.ars.map(a=>a.status);
  if(st.every(s=>s==='done'))return{label:'已交付',kind:'green'};
  if(st.some(s=>s==='testing'))return{label:'回归测试',kind:'blue'};
  if(st.some(s=>s==='dev'))return{label:'开发中',kind:'amber'};
  if(st.some(s=>s==='design'))return{label:'设计中',kind:'purple'};
  return{label:'未启动',kind:'gray'}
}
function reqBubble(r){
  const b=r.srs.map(srBubble);
  if(b.every(x=>x.kind==='green'))return{label:'已交付',kind:'green'};
  if(b.some(x=>x.kind==='blue'||x.label==='回归测试'))return{label:'回归测试',kind:'blue'};
  if(b.some(x=>x.kind==='amber'))return{label:'开发中',kind:'amber'};
  if(b.some(x=>x.kind==='purple'))return{label:'设计中',kind:'purple'};
  return{label:'未启动',kind:'gray'}
}
function verProgress(){
  const all=[];REQS.forEach(r=>r.srs.forEach(s=>s.ars.forEach(a=>all.push(a.status))));
  const w={done:1,testing:.8,dev:.55,design:.35};
  return Math.round(all.reduce((s,x)=>s+(w[x]||.2),0)/all.length*100)
}

/* ============ 任务体系（按段四种形态） ============ */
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
const RECENT=[
 {act:'open-task',arg:'T-DES-0109',tone:'purple',ic:'doc',t:'IR-2026-0109 需求分析与设计',s:'设计段 · 交付件已归档'},
 {act:'open-task',arg:'T-DEV-SVC',tone:'green',ic:'flow',t:'AR-2026-0782 规则引擎改造',s:'开发段 · 自主循环中'},
 {act:'open-task',arg:'T-TST-REG',tone:'amber',ic:'check',t:'批量导入性能回归',s:'测试段 · TC-ALM-017 待归因'},
 {act:'mnt-start-wf',arg:'INC-2063',tone:'blue2',ic:'maint',t:'阈值下发失败 · 网上问题',s:'维护空间 · SRE 定位中'}
];

/* 决策链（七步状态机） */
const CHAIN=[
 {cond:()=>!S.diagnosisConfirmed,id:'H10',title:'TC-ALM-017 回归失败归因确认',body:'批量导入 5000 条用例中 1 条失败：历史告警级别映射返回空。AI 归因建议：PolicyResolver.resolveLegacyLevel() 未命中旧级别枚举（CRITICAL_LEGACY）时走空值路径。需秦岩确认归因并创建修复任务。',kind:'red',owner:'秦岩 · 李智勇',btn:'确认归因并创建修复',act:'approve-h10',wait:'TC-ALM-017 归因建议已就绪：PolicyResolver 空值路径（证据包 EV-TC017），阻塞 12-05 转测出口'},
 {cond:()=>!S.fixDeployed,id:'FIX',title:'修复 Run 执行 · 替换空值路径',body:'修复已提交：getOrDefault(legacyLevel, Level.UNKNOWN) + 新增 2 条 UT（legacyLevelShouldMap、unknownLevelShouldReturnUnknown）。修复 Run 复用原失败输入回测。',kind:'blue',owner:'TSDD Agent',btn:'部署修复并回测',act:'deploy-fix',wait:'修复已提交 MR !2342（getOrDefault 兜底 + 新增 2 条 UT），待部署回测'},
 {cond:()=>!S.retestPassed,id:'RUN',title:'回测执行 · Run THRESHOLD-FIX-017-A2',body:'修复代码已部署到调测环境，自动回测执行中。回测复用原失败输入（5000 条含历史级别模板）。',kind:'blue',owner:'TestAgent',btn:'回测通过 · 7/7',act:'pass-retest',wait:'回测 THRESHOLD-FIX-017-A2 执行中，复用原失败输入（5000 条含 legacy 模板 412 条）'},
 {cond:()=>!S.regressionApproved,id:'H07',title:'回归结论审定',body:'TC-ALM-017 回归通过（7/7），本轮回归共执行 42 用例，通过率 100%，性能达标（5000 条 26.8s）。请李智勇审定回归结论。',kind:'amber',owner:'李智勇',btn:'审定回归结论',act:'approve-h07',wait:'回测 7/7 通过，42 用例回归完成（5000 条 26.8s，基线 30s）'},
 {cond:()=>!S.trApproved,id:'H08',title:'TR 整包与风险决策',body:'REQ-TH 三个 SR 全部达标。TR 整包已就绪（含容量实验报告 TR2-EXP-03、质量防护证据 11 项）。请许翔宇决策 TR 出口。',kind:'blue',owner:'许翔宇',btn:'审定 TR 出口',act:'approve-h08',wait:'TR 整包就绪：TR2-EXP-03 容量报告 + 质量防护证据 11 项'},
 {cond:()=>!S.releaseReceipt,id:'REL',title:'发布请求已发出 · 等待系统回执',body:'TR 已审定，发布请求已推送发布流水线，等待发布系统回执。',kind:'amber',owner:'ReleaseAgent',btn:'模拟收到回执',act:'publish-success',wait:'发布请求已推送发布流水线，等待系统回执'},
 {cond:()=>!S.knowledgeApproved,id:'H09',title:'知识候选专家审核',body:'KNOW-CAND-001：性能类需求必配容量回归用例模板（0.5w/1w/2w 三档基线）。已被维护空间「阈值下发失败」定位命中 1 次。请许翔宇审核入库。',kind:'purple',owner:'知识专家',btn:'审核入库',act:'approve-knowledge',wait:'KNOW-CAND-001 待审：已被维护空间「阈值下发失败」定位命中 1 次'}
];
function currentDecision(){return CHAIN.find(c=>c.cond())||null}

/* 关键事件 */
const EVENTS=[
 {t:'TestAgent 执行批量导入回归，TC-ALM-017 期望 CRITICAL 实际 null',who:'TestAgent',time:'09:42',kind:'red',ic:'check'},
 {t:'THRESHOLD-RUN-017-A1 结束：6/7 通过，失败用例已生成缺陷证据包',who:'TestAgent',time:'09:44',kind:'red',ic:'check'},
 {t:'AI 归因建议就绪：PolicyResolver 空值路径，等待秦岩确认',who:'TestAgent',time:'09:47',kind:'amber',ic:'spark'},
 {t:'设计段交付件已归档：ir-req-analysis.md → 设计仓 MR !2319 合入',who:'曾观音',time:'昨天 17:20',kind:'purple',ic:'doc'},
 {t:'实验设计 TR2-EXP-03 通过：2w 条容量 26.8s（基线 30s）',who:'曾观音',time:'昨天 15:05',kind:'green',ic:'check'},
 {t:'测试策略前移：测新用例 12 条 + 影响分析圈出回归用例 30 条注入开发自验证',who:'李智勇',time:'昨天 11:30',kind:'blue',ic:'flow'}
];

/* 证据目录 */
const EVIDENCE={
 'EV-TC017':{title:'TC-ALM-017 缺陷证据包',kind:'缺陷包',src:'CIDA 回归',ver:'Run THRESHOLD-RUN-017-A1',time:'09:44',
  body:`<div class="detail-box"><div class="db-row"><small>失败用例</small><span class="mono">TC-ALM-017 历史级别批量导入</span></div><div class="db-row"><small>复现输入</small><span class="mono">threshold-batch-5000.json（含 legacy 级别模板 412 条）</span></div><div class="db-row"><small>预期</small><span>level = CRITICAL</span></div><div class="db-row"><small>实际</small><span style="color:var(--red)">level = null</span></div><div class="db-row"><small>归因建议</small><span>PolicyResolver.resolveLegacyLevel() 未命中 CRITICAL_LEGACY 走空值路径</span></div></div><div class="terminal" style="margin-top:14px"><div class="term-head">threshold-run-017-a1.log</div><div class="term-body"><span class="dim">[09:42:11]</span> Importing batch: 5000 templates
<span class="dim">[09:42:18]</span> Template #2613: legacy level <span class="err">CRITICAL_LEGACY</span> → resolved null
<span class="err">[09:42:18]</span> Assertion failed: expected [CRITICAL] but found [null]
<span class="dim">[09:42:19]</span> Result: <span class="err">6/7 passed · 1 failed</span>
<span class="dim">[09:42:20]</span> Evidence package exported: EV-TC017</div></div>`},
 'EV-DIFF-FIX':{title:'修复 Diff · PolicyResolver.java',kind:'代码 Diff',src:'codehub MR !2342',ver:'fix-legacy-level',time:'10:05',
  body:`<div class="code-window"><div class="code-head"><span class="cdot" style="background:#5b9df4"></span>PolicyResolver.java · MR !2342</div><div class="code-lines"><span class="code-line">  public Level resolveLegacyLevel(AlertTemplate t) {</span>
<span class="code-line del">-    return LEGACY_LEVEL_MAP.get(t.getLegacyLevel());</span>
<span class="code-line add">+    return LEGACY_LEVEL_MAP.getOrDefault(t.getLegacyLevel(), Level.UNKNOWN);</span>
<span class="code-line">  }</span>
<span class="code-line"> </span>
<span class="code-line add">+  @Test void legacyLevelShouldMap() {</span>
<span class="code-line add">+    assertEquals(Level.CRITICAL, resolver.resolveLegacyLevel(of("CRITICAL_LEGACY"))); }</span>
<span class="code-line add">+  @Test void unknownLevelShouldReturnUnknown() {</span>
<span class="code-line add">+    assertEquals(Level.UNKNOWN, resolver.resolveLegacyLevel(of("NOT_EXIST"))); }</span></div></div>`},
 'EV-CHAT-5W2H':{title:'5W2H 澄清对话 · 割接窗口约束',kind:'对话记录',src:'DesignHarness 会话',ver:'ir-req-analysis.md',time:'11-22 14:30',
  body:`<div class="chat"><div class="msg ai"><div class="m-av">AI</div><div class="m-body">基于成都联通实验局反馈，补全 5W2H：<br><b>Who</b> 运维集中操作岗；<b>When</b> 割接窗口 00:00-02:00；<b>Why</b> 批量导入 2000 条需 8 分钟，占满窗口；<b>Where</b> ON Toolkit 网管北向；<b>What</b> 5000 条导入 ≤30s；<b>How</b> 分片并行 + 模板校验前置。<span class="warnline">⚠ 待确认：5000 条是否为割接期峰值上限？</span></div></div><div class="msg human"><div class="m-av">曾</div><div class="m-body">按割接方案峰值 5000 条确认，同时补充：模板校验失败率不得超过 1%，失败项需逐条给出原因报告。</div></div><div class="msg ai"><div class="m-av">AI</div><div class="m-body">已更新 ir-req-analysis.md 第 2.1 节验收口径（≤30s + 失败率 ≤1% + 逐条原因报告），并重新通过需求评审。</div></div></div>`},
 'EV-TR2':{title:'容量实验报告 TR2-EXP-03',kind:'实验报告',src:'设计段 TR2 评审',ver:'exp-03',time:'昨天 15:05',
  body:`<div class="detail-box"><div class="db-row"><small>实验设计</small><span>三档容量对照：0.5w / 1w / 2w 条阈值模板</span></div><div class="db-row"><small>0.5w</small><span>4.1s（基线 8s）✅</span></div><div class="db-row"><small>1w</small><span>13.6s ≤15s ✅</span></div><div class="db-row"><small>2w</small><span>26.8s ≤30s ✅</span></div><div class="db-row"><small>结论</small><span>分片并行方案达标，TR2 评审通过，随 AR 交付开发</span></div></div>`},
 'EV-STRATEGY':{title:'测试前移包 · 测新+测旧',kind:'测试策略',src:'TestAgent 策略引擎',ver:'strategy-v2',time:'昨天 11:30',
  body:`<div class="detail-box"><div class="db-row"><small>测新（12 条）</small><span>批量导入性能/分片并行/失败率报告——文本用例已注入开发自验证</span></div><div class="db-row"><small>测旧（30 条）</small><span>影响分析圈出：规则冲突检测 12 + 历史模板兼容 18</span></div><div class="db-row"><small>注入点</small><span class="mono">TSDD step-03 用例确认 / step-07 UT 校验</span></div></div>`},
 'EV-TR':{title:'TR 整包 · REQ-TH',kind:'TR 整包',src:'交付流水线',ver:'tr-th-v1',time:'今天 11:20',
  body:`<div class="detail-box"><div class="db-row"><small>整包内容</small><span>3 SR 全量交付 + 容量实验报告 TR2-EXP-03 + 质量防护证据 11 项</span></div><div class="db-row"><small>遗留风险</small><span>无阻塞项；TC-ALM-017 闭环证据已并入</span></div><div class="db-row"><small>决策人</small><span>许翔宇</span></div></div>`},
 'EV-REL':{title:'发布回执',kind:'发布回执',src:'发布系统',ver:'rel-th',time:'—',
  body:()=>`<div class="detail-box"><div class="db-row"><small>状态</small><span style="color:${S.releaseReceipt?'var(--green)':'var(--amber)'}">${S.releaseReceipt?'SUCCEEDED · 已进入版本包':'PENDING · 等待发布系统回执'}</span></div><div class="db-row"><small>包版本</small><span class="mono">${VERSION.code}_SPC02_req-th</span></div></div>`},
 'EV-KNOW':{title:'知识候选 KNOW-CAND-001',kind:'知识萃取',src:'KnowledgeAgent',ver:'kn-001',time:'—',
  body:()=>`<div class="detail-box"><div class="db-row"><small>候选</small><span>性能类需求必配容量回归用例模板（0.5w/1w/2w 三档基线）</span></div><div class="db-row"><small>来源</small><span>TC-ALM-017 闭环 + TR2-EXP-03 实验</span></div><div class="db-row"><small>命中</small><span>${S.knowledgeApproved?'已入库 · 维护空间定位命中 1 次':'已命中维护空间定位 1 次（预入库验证）'}</span></div></div>`}
};

/* ============ 工具函数 ============ */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function pill(text,kind){return `<span class="pill ${kind}"><span class="dot"></span>${text}</span>`}
function tag(text,kind){return `<span class="tag ${kind}">${text}</span>`}
function avatar(pKey,size){
  const p=PEOPLE[pKey]||PEOPLE.xu;const tone=TONE[p.tone]||TONE.gray;
  return `<div class="avatar" style="width:${size||36}px;height:${size||36}px;background:${tone};font-size:${size?Math.round(size*.38):14}px">${p.name[0]}</div>`
}
function personTag(pKey){const p=PEOPLE[pKey];return `${p.name}`+(p.role?' · '+p.role.split(' · ')[0]:'')}
let toastTimer
function toast(msg) {
  view.toast = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { view.toast = '' }, 2300)
}
function timeNow(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}

/* ============ 侧栏 ============ */
function userSidebarHTML(){
  const nav=[['home','我的工作台','home',3],['team','团队空间','team',null],['ver','版本空间','ver',null],['maint','维护空间','maint',1]];
  const navHTML=nav.map(n=>`<div class="nav-item ${S.page===n[0]&&S.role==='研发用户'?'active':''}" data-action="${n[0]==='maint'?'nav-maint':'nav'}" data-page="${n[0]}">${ICO[n[2]]}<span>${n[1]}</span>${n[3]?`<span class="nav-count ${n[3]>2?'':'alert'}">${n[3]}</span>`:''}</div>`).join('');
  const recents=RECENT.map(r=>`<div class="nav-item" data-action="${r.act}" ${r.arg?`data-task="${r.arg}" data-issue="${r.arg}"`:''}>${ICO[r.ic]}<span>${r.t.split(' · ')[0]}</span>${r.act==='open-task'&&r.arg==='T-TST-REG'&&!S.regressionApproved?'<span class="nav-count alert">!</span>':''}</div>`).join('');
  return `
  <div class="brand-row"><div class="brand-mark">${ICO.logo}</div><div><div class="brand-name">行云Next</div><div class="brand-sub">AI Native Workbench</div></div></div>
  <div class="ws-switch" data-action="noop"><div class="ws-dot"></div><div><div class="ws-name">公共开发部·MAE-CN产品部</div><div class="ws-sub">V100R027C10 · 交付中</div></div><div class="ws-caret">▾</div></div>
  <div class="nav-caption">三空间</div>
  ${navHTML}
  <div class="nav-caption">最近作业</div>
  ${recents}
  <div class="side-spacer"></div>
  <div class="side-status"><div class="ss-head"><span class="ss-live"></span>运行环境</div>
    <div class="ss-row">沙箱集群<span class="pill green"><span class="dot"></span>健康</span></div>
    <div class="ss-row">模型服务<span class="pill green"><span class="dot"></span>GLM-5.3</span></div>
  </div>
  <div class="user-mini">${avatar('xu')}<div><b>许翔宇</b><small>SE · 端到端 Owner</small></div></div>`
}
function harnessSidebarHTML(){
  const items=[['model','◈','运行总览','作业模型与KPI'],['workflow','⌘','工作流编排','六段定义与Gate'],['events','⚡','事件与触发器','规则与幂等'],['agents','✧','Agent 能力配置','职责与权限'],['runs','◷','运行与调度','Run 异常追踪'],['policies','⛨','策略与质量门禁','六道人工门'],['resources','▦','资源与环境','沙箱与镜像']];
  return `
  <div class="brand-row"><div class="brand-mark">${ICO.logo}</div><div><div class="brand-name">Harness 工程</div><div class="brand-sub">Engineering Plane</div></div></div>
  <div class="nav-caption">Harness Engineering</div>
  ${items.map(i=>`<div class="hnav-item ${S.harnessTab===i[0]?'active':''}" data-action="harness-tab" data-tab="${i[0]}"><div class="hnav-ic">${i[1]}</div><div><b>${i[2]}</b><small>${i[3]}</small></div>${i[0]==='runs'?'<span class="hnav-badge">1</span>':`<span class="hnav-arrow">›</span>`}</div>`).join('')}
  <div class="side-spacer"></div>
  <div class="side-status"><div class="ss-head"><span class="ss-live"></span>控制面状态</div>
    <div class="ss-row">执行沙箱<span class="pill green"><span class="dot"></span>健康</span></div>
    <div class="ss-row">事件总线<span class="pill green"><span class="dot"></span>已接通</span></div>
  </div>
  <div class="user-mini">${avatar('xu')}<div><b>许翔宇</b><small>HE · Harness Owner</small></div></div>`
}

/* ============ 顶栏 ============ */
const CRUMBS={home:['三空间','我的工作台'],team:['三空间','团队空间'],ver:['三空间','版本空间'],maint:['维护空间','维护工作台'],task:['任务作业现场',''],harness:['工程面','Harness 工程工作区']};
function topbarHTML(){
  const c=CRUMBS[S.page]||CRUMBS.home;
  let t='';
  if(S.page==='task'&&S.task){const tk=TASKS[S.task];t=` · ${tk.name}`}
  if(S.page==='harness'){t=' · '+({model:'运行总览',workflow:'工作流编排',events:'事件与触发器',agents:'Agent 能力配置',runs:'运行与调度',policies:'策略与质量门禁',resources:'资源与环境'})[S.harnessTab]}
  return `
  <div><div class="crumb-eyebrow">${c[0]}</div><div class="crumb-title">${c[1]}${t}</div></div>
  <div class="top-spacer"></div>
  <div class="search">${ICO.search}<input placeholder="搜索任务 / 证据 / 需求…" readonly><span class="kbd">⌘K</span></div>
  <div class="role-switch"><button class="${S.role==='研发用户'?'on':''}" data-action="role" data-role="研发用户">研发用户</button><button class="${S.role==='Harness工程师'?'on':''}" data-action="role" data-role="Harness工程师">Harness工程师</button></div>
  <button class="icon-btn" data-action="notice">${ICO.bell}<span class="badge-dot"></span></button>
  ${avatar('xu',38)}`
}

/* ============ 我的工作台 ============ */
/* 排序理由 + 次级队列：让 hero 自证"为什么它置顶" */
function heroRankTag(d){
  if(!d)return '';
  const reasons={
    H10:'唯一阻断主线的决策项 · 阻塞 12-05 转测出口 · AI 证据已就绪',
    FIX:'阻断项已处理 · Agent 执行中',
    RUN:'阻断项修复回测中 · Agent 执行中',
    H07:'回归通过待审定 · 审定后解除转测出口阻塞',
    H08:'整包就绪等 TR 出口决策 · 影响版本出口',
    REL:'发布流水线执行中 · Agent 执行中',
    H09:'知识候选待审 · 不阻塞主线，空闲时段处理'
  };
  return `<span class="hero-rank">置顶理由 · ${reasons[d.id]||'AI 按影响面排序的当前队首'}</span>`;
}
function heroSubQueue(){
  const d=currentDecision();if(!d)return '';
  /* 全量待办中除队首外仍需"我"决策/处理的项（静态叙事队列） */
  const all=[
    {show:!S.diagnosisConfirmed,txt:'实验设计 TR2-EXP-03 待归档确认',act:'open-task',task:'T-DES-0109'},
    {show:!S.diagnosisConfirmed||(S.diagnosisConfirmed&&!S.regressionApproved),txt:'INC-2063 阈值下发失败 · RMT 定位中',act:'open-task',task:'T-MNT-ONL'},
    {show:true,txt:'TR 审定材料预review（H08 前置）',act:'nav-ver',task:''}
  ].filter(x=>x.show);
  const rest=all.filter(x=>x.txt).slice(0,3);
  if(!rest.length)return '';
  return `<div class="hero-sub"><span class="hs-lab">决策队列 #2↓</span>${rest.map(r=>`<span class="hs-item" ${r.act?`data-action="${r.act}"${r.task?` data-task="${r.task}"`:''}`:''}>${r.txt}</span>`).join('')}</div>`;
}
function renderHome(){
  const d=currentDecision();
  const heroBody=d?`<h2>${d.title}${heroRankTag(d)}</h2><p>${d.body}</p>`:`<h2>REQ-TH 全链路闭环完成 🎉</h2><p>从客户痛点到知识入库，本次旅程所有环节已走通。可点击「重置演示」再看一遍端到端流转。</p>`;
  const heroBtn=d?`<button class="btn solid" data-action="${d.act}">${ICO.check}${d.btn}</button><button class="btn" data-action="open-evidence" data-ev="EV-TC017">查看缺陷证据包</button>`
    :`<button class="btn solid" data-action="reset">↺ 重置演示</button>`;
  const heroNext=d?`<div class="hero-next">${pill(d.kind==='red'?'阻断':d.kind==='amber'?'等待':'进行中',d.kind==='red'?'red':d.kind==='amber'||d.kind==='purple'?'amber':'blue')}<span>责任人：<b style="color:#fff">${d.owner}</b> · ${d.wait}</span></div>${heroSubQueue()}`
    :`<div class="hero-next">${pill('完成','green')}<span>全链路 7 步状态机已走完，知识候选已入库并被维护空间命中</span></div>`;
  return `
  ${demoStrip()}
  <div class="hero"><div class="hero-eyebrow">我的工作台 · ${new Date().toLocaleDateString('zh-CN')} ${new Date().toLocaleDateString('zh-CN',{weekday:'long'})}</div>${heroBody}
    <div class="hero-actions">${heroBtn}</div>${heroNext}</div>
  <div class="kpi-strip">
    <div class="kpi"><b>${d?3:4}</b><small>Agent 自主执行中的事项</small></div>
    <div class="kpi"><b style="color:var(--${d?'red':'green'})">${d?1:0}</b><small>${d?'等我决策的阻断项':'等我决策的阻断项 · 当前无'}</small></div>
    <div class="kpi"><b style="color:var(--amber)">0</b><small>托管任务异常（24h 内）</small></div>
  </div>
  <div class="grid two">
    <div>
      <div class="section"><div class="section-head"><h3>我的待办 · 按段分组</h3><span class="sec-note">点入直接进入该段已定义的作业流</span></div>${todoGroups()}</div>
      <div class="section"><div class="section-head"><h3>最近关键事件</h3><span class="sec-act"><span class="card-more" data-action="notice">全部 ›</span></span></div>
        <div class="card card-pad">${EVENTS.map(e=>`<div class="event-item"><div class="ev-dot ${e.kind}">${ICO[e.ic]||ICO.spark}</div><div class="ev-body"><b>${e.t}</b><small>${e.who}</small></div><span class="ev-time">${e.time}</span></div>`).join('')}</div></div>
    </div>
    <div class="right-stack">
      <div class="card card-pad"><div class="card-head"><span class="card-title">团队 Agent 动态</span></div>
        <div class="event-item"><div class="ev-dot blue">${ICO.spark}</div><div class="ev-body"><b>TSDD Agent 进入自主循环 step-05</b><small>秦岩 · AR-2026-0782 开发实现</small></div></div>
        <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>DesignHarness 已归档交付件 MR !2319</b><small>曾观音 · 设计段出口</small></div></div>
        <div class="event-item"><div class="ev-dot amber">${ICO.check}</div><div class="ev-body"><b>TestAgent 完成影响分析：圈出回归用例 30 条</b><small>李智勇 · 测旧</small></div></div>
        <div class="event-item"><div class="ev-dot green">${ICO.maint}</div><div class="ev-body"><b>RMT Agent 命中知识库案例，进入定位</b><small>张慷 · 维护空间</small></div></div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">最近作业</span></div>
        ${RECENT.map(r=>{let s=r.s;if(r.act==='open-task'&&r.arg==='T-TST-REG'){s=!S.diagnosisConfirmed?'测试段 · TC-ALM-017 待归因':!S.retestPassed?'测试段 · 修复回测中':!S.regressionApproved?'测试段 · 待审定回归结论':S.knowledgeApproved?'测试段 · 回归结论已审定':'测试段 · 回归结论已审定'}return `<div class="recent-item" data-action="${r.act}" ${r.arg?`data-task="${r.arg}"`:''}><div class="recent-ic" style="background:var(--${r.tone==='blue2'?'blue':r.tone}-soft);color:var(--${r.tone==='blue2'?'blue':r.tone})">${ICO[r.ic]}</div><div><b style="font-size:13px">${r.t}</b><small style="display:block;color:var(--muted);font-size:11px">${s}</small></div></div>`}).join('')}
      </div>
    </div>
  </div>`
}
function demoStrip(){return `<div class="demo-strip"><i>i</i><span>演示数据基于 V100R027C10 真实交付语境构造：<b>IR-2026-0109 告警阈值批量导入（成都联通实验局）</b> 端到端主线，段间衔接（设计交付件交接 / 测试用例前移 / MR 合入续接）全部实景演示。右上角可切换工程面。</span></div>`}
function todoGroups(){
  const tstRow=!S.diagnosisConfirmed?['T-TST-REG','TC-ALM-017','历史级别映射返回空 · 待归因','red','李智勇']
    :!S.retestPassed?['T-TST-REG','TC-ALM-017','修复回测执行中 · 复用原失败输入','blue','TestAgent']
    :!S.regressionApproved?['T-TST-REG','TC-ALM-017','回归通过 7/7 · 待李智勇审定','amber','李智勇']
    :['T-TST-REG','TC-ALM-017','回归结论已审定 · 42 用例全通过','green','李智勇'];
  const groups={'设计段':[['T-DES-0109','IR-2026-0109','实验设计 TR2-EXP-03 待归档确认','green','曾观音']],
   '开发段':[['T-DEV-SVC','AR-2026-0782','规则引擎微服务 · 自主循环 5/11','blue','秦岩']],
   '测试段':[tstRow],
   '维护段':[['T-MNT-ONL','INC-2063','存量局点阈值下发失败 · 定位中','amber','张慷']]};
  return Object.entries(groups).map(([g,rows])=>`
  <div class="todo-group ${S.teamGroupOpen[g]?'open':''}" data-group="${g}">
    <div class="todo-group-head" data-action="toggle-group" data-group="${g}"><b>${g}</b><span class="cnt">${rows.length}</span><span class="caret">›</span></div>
    <div class="todo-body">${rows.map(r=>`<div class="todo-row" data-action="open-task" data-task="${r[0]}"><span class="tag-code">${r[1]}</span><b>${r[2]}</b>${pillByStatus(r[3])}<small>${r[4]}</small></div>`).join('')}</div>
  </div>`).join('')
}
function pillByStatus(k){return{green:tag('已完成','green'),blue:tag('进行中','blue'),red:tag('阻断','red'),amber:tag('待确认','amber'),purple:tag('评审中','purple')}[k]||''}

/* ============ 团队空间 ============ */
/* ============ 团队空间：团队交付地图（v1.2 · 四段阶段列 × Task/人/状态 同列绑定） ============ */
/* 任务卡（列内）：编号 / 状态 / 标题 / 描述 / 责任人 / 证据预览 */
function dmTCard(t){
  return `<div class="dm-tcard" data-action="open-task" data-task="${t.task}">
    <div class="dm-tcard-top"><span class="tag-code">${t.id}</span>${pill(t.status,t.kind)}</div>
    <b>${t.title}</b><small>${t.desc}</small>
    <div class="dm-tcard-foot"><span class="dm-tcard-owner">${PEOPLE[t.owner]?avatar(t.owner,19)+PEOPLE[t.owner].name:t.owner}</span>
    <button class="dm-ev-mini" data-action="open-evidence" data-ev="${t.ev}">证据预览 ↗</button></div>
  </div>`;
}
/* 段列（v0.6 样式）：阶段头 + 任务卡堆 + 完成度/进度条/阶段产物 */
function dmCol(def){
  const done=def.cards.filter(c=>c.kind==='green').length;
  const total=def.cards.length;
  const pct=Math.round(done/total*100);
  const barColor=def.state==='wait'?'linear-gradient(90deg,#b8c4d6,#d4dce9)':def.state==='current'?'linear-gradient(90deg,#3478f6,#6aa5f8)':'linear-gradient(90deg,#16a36a,#3cc287)';
  return `<div class="dm-col ${def.state}">
    ${def.blocked?`<div class="dm-blockflag ${def.blocked==='red'?'red':''}">${def.blocked==='red'?'⏸ 阻断':'等待交接'}</div>`:''}
    <div class="dm-col-head">
      <div class="dm-col-top"><span class="dm-col-no">${def.no} / 04</span>${pill(def.label,def.state==='done'?'green':def.state==='current'?'blue':'gray')}</div>
      <h4>${def.name}</h4><div class="dm-sub">${def.sub}</div>
    </div>
    <div class="dm-tasks">${def.cards.map(dmTCard).join('')}</div>
    <div class="dm-col-foot">
      <div class="dm-foot-row"><span>${done} / ${total} 项完成</span><span>›</span></div>
      <div class="dm-track"><i style="width:${pct}%;background:${barColor}"></i></div>
      <div class="dm-out">阶段产物：<b>${def.output}</b></div>
    </div>
  </div>`;
}
/* 四段在版交付地图：状态与七步状态机联动 */
function dmStages(){
  const designCards=[
    {task:'T-DES-0109',id:'T-DES-0109',title:'IR-2026-0109 需求分析与设计',desc:'需求澄清 → IR/SR/AR 分解 → 实验设计 TR2 → 交付件归档（MR !2319）',owner:'zeng',status:S.diagnosisConfirmed?'已交付':'设计完成·待交接',kind:S.diagnosisConfirmed?'green':'purple',ev:'EV-TR2'},
    {task:'T-DES-0109',id:'TR2-EXP-03',title:'容量实验设计与执行',desc:'0.5w/1w/2w 三档基线设计；实测 2w 条 26.8s（基线 30s）通过，报告已归档',owner:'zeng',status:'实验通过',kind:'green',ev:'EV-TR2'},
    {task:'T-DES-0109',id:'IR-2026-0113',title:'北向防 DoS 基线适配 · 需求分析',desc:'中国移动 OMC 企标解析；限流基线口径与 SR-2026-0351 拆解，设计评审排队中',owner:'shen',status:'分析中',kind:'blue',ev:'EV-TR'}
  ];
  const devCards=[
    {task:'T-DEV-SVC',id:'T-DEV-SVC · AR-2026-0782',title:'规则引擎微服务改造 · TSDD 自主循环',desc:'11 步作业流推进至 step-05 开发实现；TC-ALM-017 修复 MR !2342 已提交待回测',owner:'qin',status:S.retestPassed?'回测通过':'自主循环中',kind:S.retestPassed?'green':'blue',ev:'EV-DIFF-FIX'},
    {task:'T-DEV-SVC',id:'AR-2026-0783',title:'导入模板校验器与报告生成',desc:'SR-2026-0347 全量交付：格式校验、错误报告生成，已随上轮 MR !2317 合入',owner:'devB',status:'已交付',kind:'green',ev:'EV-TR'},
    {task:'T-DEV-SVC',id:'AR-2026-0782b',title:'PolicyResolver 冲突策略开发',desc:'SR-2026-0348 冲突检测：周立恒编码中；MR !2317 检视意见 2 条待回复',owner:'devA',status:'开发中',kind:'amber',ev:'EV-DIFF-FIX'},
    {task:'T-DEV-SVC',id:'AR-2026-0790',title:'北向网关限流改造',desc:'SR-2026-0351 防DoS限流：设计方案评审通过，开发排期下周启动',owner:'devB',status:'设计中',kind:'purple',ev:'EV-TR'}
  ];
  const testCards=[
    {task:'T-TST-REG',id:'EV-STRATEGY',title:'测试策略前移包注入',desc:'测新用例 12 条 + 影响分析圈出回归用例 30 条，已注入开发自验证',owner:'li',status:'已注入',kind:'green',ev:'EV-STRATEGY'},
    {task:'T-TST-REG',id:'T-TST-REG · TC-ALM-017',title:'批量导入回归与归因闭环',desc:!S.diagnosisConfirmed?'5000 条含历史级别模板，1 条失败待归因；42 用例回归无法收口':!S.retestPassed?'修复回测执行中：复用原失败输入（legacy 模板 412 条）':'回归 7/7 · 42 用例全通过',owner:'li',status:!S.diagnosisConfirmed?'阻断 · 待归因':!S.retestPassed?'修复回测中':!S.regressionApproved?'回测通过·待审定':'已审定',kind:!S.diagnosisConfirmed?'red':!S.retestPassed?'blue':!S.regressionApproved?'amber':'green',ev:'EV-TC017'},
    {task:'T-TST-REG',id:'THRESHOLD-RUN-017',title:'容量回归基线测试',desc:'5000 条批量导入 26.8s 达标（基线 30s）；性能回归结论随 H07 一并审定',owner:'tstA',status:'性能达标',kind:'green',ev:'EV-TR2'}
  ];
  const maintCards=[
    {task:'T-MNT-ONL',id:'T-MNT-ONL · INC-2063',title:'存量局点阈值下发失败 · 网上问题',desc:'并行主线：网络下发链路抓包定位；萃取结果将反哺设计段模板规范',owner:'zhang',status:'定位与萃取中',kind:'amber',ev:'EV-KNOW'},
    {task:'T-MNT-ONL',id:'KNOW-CAND-001',title:'知识候选评测与入库',desc:S.knowledgeApproved?'性能类需求必配容量回归模板已入库 · 维护空间定位命中 1 次':'缺陷修复经验形成候选待专家审核：性能类需求必配容量回归模板',owner:'zhang',status:S.knowledgeApproved?'已入库':'待审核',kind:S.knowledgeApproved?'green':'purple',ev:'EV-KNOW'}
  ];
  const cols=[
    {no:'01',name:'设计段',sub:'需求澄清 → IR/SR/AR → 实验设计 → 交付件归档',label:S.diagnosisConfirmed?'已交付':'待交接',state:S.diagnosisConfirmed?'done':'current',blocked:S.diagnosisConfirmed?false:'amber',cards:designCards,output:'IR / SR / AR · TR2-EXP-03 报告'},
    {no:'02',name:'开发段',sub:'TSDD 自主循环 → 四道门禁 → MR 合入 → 转测出口',label:'自主循环中',state:'current',blocked:!S.retestPassed&&!S.diagnosisConfirmed?'red':false,cards:devCards,output:'代码 Diff · UT · MR · 候选构建'},
    {no:'03',name:'测试段',sub:'测试策略前移 → 回归执行 → 缺陷归因 → 结论审定',label:!S.regressionApproved?'当前作业':'收口中',state:'current',blocked:!S.diagnosisConfirmed?'red':!S.regressionApproved?'amber':false,cards:testCards,output:'回归报告 · TC-ALM-017 · H07'},
    {no:'04',name:'维护段（并行）',sub:'网上问题受理 → 定位萃取 → 知识入库 → 反哺主线',label:'并行推进',state:'current',blocked:false,cards:maintCards,output:'定位报告 · 知识候选'}
  ];
  return `<div class="dm-map"><div class="dm-stage">${cols.map(dmCol).join('')}</div></div>`;
}
/* 段间移交：谁把什么事交给谁，卡在谁手里 */
function dmHandoff(h){
  const cls=h.blocked?'blocked':h.attention?'attention':'';
  return `<div class="dm-handoff ${cls}" data-action="${h.act}" ${h.arg?`data-task="${h.arg}"`:''}>
    <div class="dm-ho-top"><span class="tag-code">${h.code}</span><span class="dm-ho-title">${h.title}</span></div>
    <div class="dm-ho-line">${h.fromWho.map(w=>`<span class="who">${PEOPLE[w]?avatar(w,20)+PEOPLE[w].name:w}</span>`).join('')}<span class="dm-ho-arrow">→</span>${h.toWho.map(w=>`<span class="who">${PEOPLE[w]?avatar(w,20)+PEOPLE[w].name:w}</span>`).join('')}<small class="dm-ho-via">${h.via}</small></div>
    ${h.stuck?`<div class="dm-ho-stuck ${h.stuckKind}"><b>${h.stuckKind==='red'?'⏸ 卡在':'⏳ 等在'} ${h.stuckWho}</b><span>${h.stuckWhy}</span>${pill(h.stuckLabel,h.stuckKind)}</div>`:''}
  </div>`;
}
function dmHandoffs(){
  const hs=[
    {code:'HANDOFF-1',title:'需求分析与设计基线交接',act:'open-task',arg:'T-DES-0109',via:'交付件包 · MR !2319',
     fromWho:['zeng'],toWho:['qin','li'],stuck:false},
    !S.diagnosisConfirmed
     ?{code:'HANDOFF-2',title:'TC-ALM-017 缺陷归因确认',act:'open-task',arg:'T-TST-REG',via:'证据包 EV-TC017',
       fromWho:['li'],toWho:['qin'],blocked:true,
       stuck:true,stuckKind:'red',stuckWho:'秦岩',stuckWhy:'AI 归因建议已就绪，确认前整段转测出口冻结',stuckLabel:'阻塞 46min'}
     :!S.retestPassed
     ?{code:'HANDOFF-2',title:'修复部署与自动回测',act:'open-task',arg:'T-TST-REG',via:'Run THRESHOLD-FIX-017-A2',
       fromWho:['qin'],toWho:['li'],
       stuck:true,stuckKind:'amber',stuckWho:'回测执行',stuckWhy:'TestAgent 复用原失败输入自动回测中，无需人工介入',stuckLabel:'执行中'}
     :!S.regressionApproved
     ?{code:'HANDOFF-2',title:'回归结论审定（H07）',act:'open-task',arg:'T-TST-REG',via:'42 用例 · 7/7 回测通过',
       fromWho:['li'],toWho:['li'],attention:true,
       stuck:true,stuckKind:'amber',stuckWho:'李智勇',stuckWhy:'回测已通过，等待测试负责人对回归结论作最终审定',stuckLabel:'待审定'}
     :{code:'HANDOFF-2',title:'TR 整包与风险决策（H08）',act:'open-task',arg:'T-TST-REG',via:'回归报告 · 容量实验 · 决策链',
       fromWho:['li'],toWho:['xu'],attention:true,
       stuck:true,stuckKind:'amber',stuckWho:'许翔宇',stuckWhy:'质量证据已汇聚，等待 SE 对 TR 整包与发布范围作决策',stuckLabel:'待决策'},
    {code:'HANDOFF-3',title:'MR !2317 检视意见回复',act:'open-task',arg:'T-DEV-SVC',via:'codehub · US-3 规则冲突检测',
     fromWho:['zeng'],toWho:['devA'],attention:true,
     stuck:true,stuckKind:'amber',stuckWho:'周立恒',stuckWhy:'检视意见 2 条待回复修改，阻塞 US-3 合入（不阻塞主转测出口）',stuckLabel:'等待 3h20m'}
  ];
  return hs.map(dmHandoff).join('');
}
/* 阻塞落人：按人聚合，一眼看出阻塞落在哪个人手里 */
function dmWaitingOn(){
  const rows=[
    {who:'qin',wait:!S.diagnosisConfirmed?'李智勇在等你的归因确认（阻塞 46min）':null},
    {who:'devA',wait:'2 号调测环境释放（12min）'}
  ];
  return rows.filter(r=>r.wait).map(r=>`
    <div class="dm-p ${r.wait.includes('阻塞')?'blocked':'waiting'}" data-action="open-task" data-task="T-DEV-SVC" title="卡住的事：${r.wait}">
      ${avatar(r.who,22)}${PEOPLE[r.who].name}<small>${PEOPLE[r.who].role.split(' · ')[0]}</small>
      <small style="color:var(--muted-2)">在等：${r.wait}</small>
    </div>`).join('')||'<span style="font-size:12px;color:var(--muted)">当前无人被卡 · 全链路自动推进中</span>';
}
function dmTeamEvents(){
  return EVENTS.map(e=>`<div class="event-item"><div class="ev-dot ${e.kind}">${ICO[e.ic]||ICO.spark}</div><div class="ev-body"><b>${e.t}</b><small>${e.who}</small></div><span class="ev-time">${e.time}</span></div>`).join('');
}
function renderTeam(){
  const blockedCount=!S.diagnosisConfirmed?1:0;
  const waitingCount=(!S.retestPassed||!S.regressionApproved?1:0)+1;
  return `
  ${demoStrip()}
  <div class="page-head"><div><div class="eyebrow">团队空间</div><h1>团队交付地图</h1>
    <p class="page-sub">四段在版交付主线一屏可见：每段直接承载所属 Task、责任人、执行 Agent 和关键证据；<b>红角标标出阻塞落在谁手里</b>——聚焦事的进展，而不是人的列表。</p></div>
    <div class="head-actions"><button class="btn" data-action="noop">导出日报</button></div></div>
  <div class="dm-head-band">
    <div class="dm-band-item"><small>在版主线</small><b>PROJECT / XINGYUN-NEXT · 迭代 2026.11</b></div>
    <div class="dm-band-sep"></div>
    <div class="dm-band-item"><small>当前交付目标</small><b>IR-2026-0109 告警阈值批量导入（成都联通实验局）</b></div>
    <div class="dm-band-sep"></div>
    <div class="dm-band-item"><small>当前推进</small><b>${S.regressionApproved?'测试段收口 · 待 TR 决策':S.diagnosisConfirmed?'修复回测 · 自动推进中':'TC-ALM-017 归因（阻断主线）'}</b></div>
    <div class="dm-band-sep"></div>
    <div class="dm-band-item"><small>团队规模</small><b>${Object.keys(PEOPLE).length-1} 人 + 4 专业 Agent · 四段并行</b></div>
  </div>
  <div class="kpi-strip" style="grid-template-columns:repeat(4,1fr)">
    <div class="kpi"><b>4</b><small>在版交付段（设计→开发→测试→TR）</small></div>
    <div class="kpi"><b style="color:var(--red)">${blockedCount}</b><small>阻断主线的交接</small></div>
    <div class="kpi"><b style="color:var(--amber)">${waitingCount}</b><small>等待中的段间移交</small></div>
    <div class="kpi"><b>${S.retestPassed?3:4}</b><small>Agent 自主托管中</small></div>
  </div>
  <div class="section">
    <div class="section-head"><h3>四段交付作业地图</h3><span class="sec-note">每个阶段直接承载所属 Task、责任人、执行 Agent 和关键证据 · 点击任务卡进入作业流</span></div>
    ${dmStages()}
  </div>
  <div class="dm-workbench">
    <div class="dm-wb-head">
      <div><h3>段间移交 · 谁在等谁</h3><p>交接按"事"组织；红=阻断主线的移交，黄=等待人处理的移交。点击进入对应作业流。</p></div>
      <div class="dm-wb-count">${blockedCount+waitingCount}<small>进行中的移交</small></div>
    </div>
    <div class="dm-handoff-flow">${dmHandoffs()}</div>
  </div>
  <div class="dm-workbench">
    <div class="dm-wb-head">
      <div><h3>阻塞落人 · 现在谁手里压着事</h3><p>只列当前被卡的人与其等待对象——升级会议从这里开始。</p></div>
    </div>
    <div class="dm-person-flow">${dmWaitingOn()}</div>
  </div>
  <div class="grid two" style="grid-template-columns:1.35fr 1fr">
    <div class="section">
      <div class="section-head"><h3>团队动态 · 与地图同源</h3><span class="sec-note">来自任务作业流的事件，非独立信息流</span></div>
      <div class="card card-pad">${dmTeamEvents()}</div>
    </div>
    <div class="right-stack">
      <div class="card card-pad"><div class="card-head"><span class="card-title">最近作业</span></div>
        ${RECENT.map(r=>{let s=r.s;if(r.act==='open-task'&&r.arg==='T-TST-REG'){s=!S.diagnosisConfirmed?'测试段 · TC-ALM-017 待归因':!S.retestPassed?'测试段 · 修复回测中':!S.regressionApproved?'测试段 · 待审定回归结论':'测试段 · 回归结论已审定'}return `<div class="recent-item" data-action="${r.act}" ${r.arg?`data-task="${r.arg}"`:''}><div class="recent-ic" style="background:var(--${r.tone==='blue2'?'blue':r.tone}-soft);color:var(--${r.tone==='blue2'?'blue':r.tone})">${ICO[r.ic]}</div><div><b style="font-size:13px">${r.t}</b><small style="display:block;color:var(--muted);font-size:11px">${s}</small></div></div>`}).join('')}
      </div>
    </div>
  </div>`
}

/* ============ 版本空间 ============ */
function renderVer(){
  const tabs=[['cockpit','版本驾驶舱'],['reqs','需求全景'],['deliver','里程碑与交付'],['quality','质量与知识']];
  let main='';
  if(S.verTab==='cockpit')main=verCockpit();
  else if(S.verTab==='reqs')main=verReqs();
  else if(S.verTab==='deliver')main=verDeliver();
  else main=verQuality();
  return `
  ${demoStrip()}
  <div class="ver-hero">
    <div><div class="vh-code">${VERSION.code}</div><div class="vh-sub">网管产品 · 交付版本 · 冻结日 ${VERSION.freeze}</div></div>
    <div class="ver-prog"><small>版本整体进度（AR 加权）</small><div class="vp-track"><div class="vp-fill" style="width:${verProgress()}%"></div></div><small>${verProgress()}% · 8 AR · ${S.diagnosisConfirmed?'0':'1'} 阻塞</small></div>
    <div class="ver-stats"><div class="ver-stat"><b>3</b><small>需求</small></div><div class="ver-stat"><b>5</b><small>SR</small></div><div class="ver-stat"><b>${S.diagnosisConfirmed?'0':'1'}</b><small>阻塞</small></div><div class="ver-stat"><b>18</b><small>天冻结</small></div></div>
  </div>
  <div class="plan-strip">
    <div class="ps-head"><span style="font-size:14px">📅</span><b>版本计划 · 作业回填式进度（MR 合入 → 迭代进度 +1 · 测试报告发布 → TR 就绪度 +1）</b><span class="tag blue" style="margin-left:auto">当前 · 迭代 4</span></div>
    <div class="plan-track">
      ${PLAN.iters.map((it,i)=>`<div class="plan-seg ${i===PLAN.nowIter?'now':i<PLAN.nowIter?'past':''}"><div class="psg-name">${it.name}${it.pi?'<span class="tag-code" style="font-size:9px;margin-left:auto">'+it.pi+'</span>':''}</div><div class="psg-dates">${it.dates}</div><div class="psg-fill"><i style="width:${it.prog}%"></i></div></div>`).join('')}
    </div>
    <div class="milestone-track">
      ${PLAN.milestones.map(m=>`<div class="mstone ${PLAN.nowMs===m.name?'now':m.done?'past':''}"><b>${m.name}</b>${m.date}</div>`).join('')}
    </div>
  </div>
  <div class="tabbar" style="margin-bottom:16px">${tabs.map(t=>`<div class="tab ${S.verTab===t[0]?'active':''}" data-action="ver-tab" data-tab="${t[0]}">${t[1]}</div>`).join('')}</div>
  ${main}`
}
/* ============ 版本计划与阶段就绪度（PM 宏观视野） ============ */
const PLAN={
  iters:[
    {name:'迭代 1 · 设计与开发',dates:'10-13 ~ 10-30',pi:'PI4',prog:100},
    {name:'迭代 2 · 开发与自验证',dates:'10-31 ~ 11-20',pi:'PI4',prog:100},
    {name:'迭代 3 · 集成与转测',dates:'11-21 ~ 12-04',pi:'PI4',prog:78},
    {name:'迭代 4 · 回归与发布',dates:'12-05 ~ 12-18',pi:'PI4',prog:12}
  ],
  nowIter:2,
  milestones:[
    {name:'TR3',date:'11-07',done:true},
    {name:'TR4/4A',date:'11-21',done:true},
    {name:'转测单',date:'12-05',done:false},
    {name:'TR5',date:'12-10',done:false},
    {name:'TR6',date:'12-16',done:false},
    {name:'GA',date:'12-18',done:false}
  ],
  nowMs:'转测单'
};
const STAGES=[
  {no:'1',title:'Charter/立项段',range:'TR1 ~ CDCP',state:'done',pct:100,ar:0,pctLabel:'双基线化',roles:[['PM','ok','计划基线'],['QA','ok','质量目标基线']],
   owner:'PM Agent · 许翔宇',track:[0,22],marks:[
     {t:'human',at:8,label:'Charter 评审 · 许翔宇',below:false},
     {t:'pulse',at:20,label:'流程约束编译',below:true}],
   note:'Charter 评审通过 · 版本计划与质量目标双基线化',items:[]},
  {no:'2',title:'需求与设计段',range:'TR2 ~ TR3',state:'done',pct:100,ar:92,pctLabel:'交付件已归档',roles:[['SE','ok','设计归档'],['QA','ok','TR3 评估']],
   owner:'SE Agent · 沈亦然/曾观音',track:[16,44],marks:[
     {t:'pulse',at:24,label:'3 需求分解完成',below:true},
     {t:'human',at:38,label:'设计评审 · 沈/曾',below:false},
     {t:'auto',at:44,label:'MR !2319 归档',below:true}],
   note:'IR-2026-0109 等 3 需求完成分析分解，交付件归档',items:[
     {act:'open-task',task:'T-DES-0109',ico:'doc',t:'REQ-TH 需求分析与设计',s:'设计段 · 已走完 7/7 · 交付件 MR !2319 已归档',pill:['已交付','green']}
   ]},
  {no:'3',title:'开发段',range:'TR4 ~ TR4A',state:'doing',pct:64,ar:81,pctLabel:'14/16 AR 合入',roles:[['DE','run','自主循环 5/11'],['TSE','ok','测试设计并行'],['QA','run','过程监控']],
   owner:'TSDD Agent · 秦岩组',track:[40,66],marks:[
     {t:'human',at:41,label:'备料 01-04 · 秦岩',below:false},
     {t:'auto',at:50,label:'自主循环 5/11',below:true},
     {t:'pulse',at:58,label:'MR !2341 合入',below:false},
     {t:'arrow',at:66,label:'',below:true}],
   note:'TSDD 两阶段：01-04 人工备料，05 起 Agent 承接；测试前移包已注入（12 新 + 30 旧）',items:[
     {act:'open-task',task:'T-DEV-SVC',ico:'flow',t:'AR-2026-0782 告警规则引擎微服务改造',s:'秦岩组 · TSDD 自主循环 5/11 · 3 道 LLM 门禁待过',pill:[S.retestPassed?'回测通过':'自主循环中','blue']},
     {act:'noop',ico:'check',t:'AR-2026-0781 分组配置北向接口',s:'开发乙 · 11/11 走完 · MR !2341 已合入',pill:['已交付','green']}
   ]},
  {no:'4',title:'集成段',range:'开发→测试关口',state:'doing',pct:88,ar:96,pctLabel:'B03 可转测',roles:[['CIE','ok','日构建 7/7'],['DE','ok','打回修复 0']],
   owner:'CIE Agent · 日构建',track:[48,78],marks:[
     {t:'auto',at:56,label:'夜构建 7/7 绿',below:true},
     {t:'pulse',at:76,label:'B03 出包',below:false}],
   note:'冻结基线 → 版本构建出包 → 转测单；夜构建冒烟近 7 日全绿',items:[
     {act:'noop',ico:'layer',t:'版本构建 V100R027C10-B03',s:'iMaster NAIE-P 25.0.0 · 闭环率 100% · 冒烟通过',pill:['可转测','green']}
   ]},
  {no:'5',title:'测试段',range:'TR5',state:S.diagnosisConfirmed?'doing':'blocked',pct:S.retestPassed?100:S.diagnosisConfirmed?70:62,ar:84,pctLabel:S.retestPassed?'42/42 通过':'41/42 · TC-ALM-017 '+(S.diagnosisConfirmed?'回测中':'待归因'),roles:[['TSE','ok','策略前移'],['TE','risk','1 阻塞'],['TM','idle','待汇总']],
   owner:'TestAgent · 李智勇/王思远',track:[60,88],marks:[
     {t:'human',at:61,label:'策略前移 · 李智勇',below:false},
     {t:'block',at:S.retestPassed?78:70,label:S.retestPassed?'回测通过':'TC-ALM-017 阻断',below:S.retestPassed?true:false,cls:S.retestPassed?'pulse':''},
     {t:'human',at:86,label:'TR5 审定 · 李智勇',below:true}],
   note:'SR 粮度整包转测；测试策略已前移开发自验证（第二跳）',items:[
     {act:'open-task',task:'T-TST-REG',ico:'check',t:'批量导入性能回归',s:'42 用例 · TC-ALM-017 '+(S.diagnosisConfirmed?'回测中':'待归因（阻塞 12-05 转测）'),pill:[S.retestPassed?'回归通过':S.diagnosisConfirmed?'回测中':'阻断',S.retestPassed?'green':'red']}
   ]},
  {no:'6',title:'发布段',range:'EDCP ~ GA',state:'todo',pct:0,ar:0,pctLabel:'待 TR 审定',roles:[['PM','idle','发布节奏'],['CIE','idle','源码提存']],
   owner:'发布流水线 · PM 审定',track:[88,100],marks:[
     {t:'human',at:90,label:'TR 整包 · 许翔宇',below:false},
     {t:'human',at:100,label:'GA 回执',below:true}],
   note:'TR 审定通过后进入：发布流水线 → 回执 → GA 就绪基线',items:[]},
  {no:'7',title:'维护段',range:'GA 后持续',state:'todo',pct:0,ar:0,pctLabel:'预演 1 案例',roles:[['维护','run','网上问题'],['QA','idle','质量回溯']],
   owner:'RMT Agent · 张慷',track:[93,100],marks:[
     {t:'pulse',at:97,label:'阈值案例命中知识候选',below:true}],
   note:'网上问题闭环 → 知识萃取回流（阈值下发失败案例已命中知识候选 1 次）',items:[
     {act:'nav-maint',ico:'maint',t:'存量局点阈值下发失败 · 网上问题',s:'RMT Agent · 定位与萃取中',pill:['进行中','amber']}
   ]}
];
function verCockpit(){
  const stateTxt={done:'已完成',doing:'执行中',blocked:'有阻断',todo:'未开始'};
  const stateDot={done:'var(--green)',doing:'var(--blue)',blocked:'var(--red)',todo:'#cdd6e4'};
  return `
  <div class="status-rail">
    ${STAGES.map(st=>`<div class="st-card ${st.state}" ${st.items.length?`data-action="${st.items[0].act}"${st.items[0].task?` data-task="${st.items[0].task}"`:''}`:''}>
      <span class="st-ar">自主率 ${st.ar}%</span>
      <span class="st-state" style="color:${stateDot[st.state]}"><span style="width:7px;height:7px;border-radius:50%;background:${stateDot[st.state]};display:inline-block"></span>${stateTxt[st.state]} / ${st.pct}%</span>
      <div class="st-pct">${st.no} ${st.title.replace('段','')}</div>
      <div class="st-sub">${st.pctLabel}<br>${st.owner}</div>
    </div>`).join('')}
  </div>
  <div class="journey-wrap">
    <div class="jw-head">
      <span class="jw-title">旅程时间轴 · 动静分带</span>
      <div class="jw-legend">
        <span class="jw-lg"><span class="lg-auto"></span>AI 自主区间</span>
        <span class="jw-lg"><span class="lg-human"></span>人工介入点</span>
        <span class="jw-lg"><span class="lg-pulse"></span>事件脉冲</span>
        <span class="jw-lg"><span class="lg-block"></span>阻断事件</span>
        <span class="jw-lg"><span class="lg-ms"></span>里程碑</span>
        <span class="jw-lg"><span class="lg-today"></span>今日 11-26</span>
      </div>
    </div>
    <div class="j-grid-head"><div></div><div class="j-axis">
      ${PLAN.milestones.map(m=>{const off=(new Date(m.date+'T00:00:00')-new Date('2026-10-13T00:00:00'))/86400000/66*100;return `<div class="j-msline ${m.done?'past':''}" style="left:${off}%" data-label="${m.name}"></div>`}).join('')}
    </div></div>
    ${STAGES.map((st,si)=>{
      const mkCls={human:'jm-human',pulse:'jm-pulse',block:'jm-block',arrow:'jm-arrow',auto:'jm-auto'};
      const mkTxt={human:'✓',block:'!',arrow:'›'};
      return `<div class="j-row">
      <div class="j-label"><b>${st.no} ${st.title}</b><small>${st.owner}</small><span class="jr">${st.range}</span></div>
      <div class="j-band">
        <div class="j-track ${st.state==='done'?'done':st.state==='todo'?'todo':''}" style="left:${st.track[0]}%;width:${st.track[1]-st.track[0]}%"></div>
        ${st.marks.map(mk=>{const cls=mk.cls||mk.t;return `<div class="j-mark" style="left:${mk.at}%"><div class="${mkCls[cls]}" title="${mk.label}">${mkTxt[cls]||''}</div>${mk.label?`<div class="j-cap ${mk.below?'below':''} ${mk.t==='block'?'red':''} ${mk.t==='pulse'?'purple':''}" style="left:${mk.at>85?-(mk.at-85):0}px">${mk.label}</div>`:''}</div>`}).join('')}
        ${si===STAGES.length-1?'<div class="j-today" style="left:66.7%" data-label="今日 11-26"></div>':'<div class="j-today" style="left:66.7%"></div>'}
      </div>
    </div>`}).join('')}
    <div class="j-foot">* 自主区间内 Agent 连续执行（MR 合入、构建、回测自动回填进度）；人工介入点为流程规定的必经确认（设计评审、门禁升级、TR 审定）；事件脉冲为跨段交接事件。今日线 66.7% = 11-26，距 12-05 转测单 9 天。</div>
  </div>
  <div class="grid two" style="grid-template-columns:1.5fr 1fr">
  <div>
    <div class="morning-card">
      <div class="mc-head"><span style="font-size:14px">☀</span><b>版本晨报 · PM Agent 汇报</b><span class="mc-time">今日 08:30 生成 · 下次站会 09:30</span></div>
      <div class="event-item"><div class="ev-dot blue">${ICO.spark}</div><div class="ev-body"><b>迭代 3 进度 78%（14/18 AR 已合入），按当前速率 12-02 可达转测就绪</b><small>来自 AgentSpace 任务板实时数据回填</small></div></div>
      <div class="event-item"><div class="ev-dot ${S.diagnosisConfirmed?'green':'red'}">${ICO.check}</div><div class="ev-body"><b>${S.diagnosisConfirmed?'TC-ALM-017 归因已确认，修复回测中':'1 个阻塞：TC-ALM-017 待秦岩归因确认，已停 47 分钟'}</b><small>${S.diagnosisConfirmed?'回测复用原失败输入（5000 条含 legacy 412）':'建议催办对象：秦岩（附归因建议与证据包 EV-TC017）'}</small></div></div>
      <div class="event-item"><div class="ev-dot amber">${ICO.maint}</div><div class="ev-body"><b>风险预警：转测就绪度 71%，未达 90% 阈值——若 12-03 前未闭环将顺延转测单</b><small>结合 QA 过程质量风险：回归阻塞 1 项未清零</small></div></div>
    </div>
    <div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">阶段作业明细（点入即达作业现场）</span><span class="sec-note">状态由各段作业实时回填</span></div>
      ${STAGES.map(st=>`<div class="stage-lane ${st.state==='doing'||st.state==='blocked'?'active':''}">
        <div class="sl-head">
          <div class="sl-no">${st.no}</div>
          <div class="sl-title"><b>${st.title} <span style="color:var(--muted);font-weight:600;font-size:11px">· ${st.range}</span></b><small>${st.note}</small></div>
          <div class="sl-roles">${st.roles?st.roles.map(r=>`<span class="sl-chip ${r[1]}">${r[0]} ${r[2]}</span>`).join(''):''}</div>
        </div>
        ${st.items.length?`<div class="sl-body">${st.items.map(it=>`<div class="sl-item" ${it.act!=='noop'?`data-action="${it.act}"${it.task?` data-task="${it.task}"`:''}`:''}><div class="si-ic">${ICO[it.ico]||ICO.flow}</div><div><b>${it.t}</b><small>${it.s}</small></div>${pill(it.pill[0],it.pill[1])}</div>`).join('')}</div>`:''}
      </div>`).join('')}
    </div>
  </div>
  <div class="right-stack">
    <div class="card card-pad"><div class="card-head"><span class="card-title">TR/里程碑就绪度</span><span class="card-note">就绪度一屏化</span></div>
      <div style="display:flex;align-items:baseline;gap:9px;margin-bottom:8px"><b style="font-size:26px;color:${S.retestPassed?'var(--green)':'var(--amber)'}">${S.retestPassed?92:71}%</b><small style="color:var(--muted)">下一节点：转测单 12-05</small></div>
      <div class="vp-track" style="height:8px;margin-bottom:12px"><div class="vp-fill" style="width:${S.retestPassed?92:71}%"></div></div>
      <div class="detail-box"><div class="db-row"><small>SE 设计</small><span>3/3 已归档 ✅</span></div><div class="db-row"><small>DE 代码</small><span>14/16 已合入（2 个走 LLM 门禁）</span></div><div class="db-row"><small>CIE 构建</small><span>B03 可转测 · 冒烟 7/7 绿</span></div><div class="db-row"><small>TE 回归</small><span>${S.retestPassed?'42/42 通过':'41/42 · TC-ALM-017 '+(S.diagnosisConfirmed?'回测中':'阻塞')}</span></div><div class="db-row"><small>QA 评估</small><span>TR5 评估初稿已生成 · 1 项风险待闭环</span></div></div>
      <button class="btn primary small" style="margin-top:11px" data-action="open-evidence" data-ev="EV-TR">${ICO.doc}TR 预检（自动盘点跨角色交付物）</button>
    </div>
    <div class="card card-pad"><div class="card-head"><span class="card-title">阻塞与风险清单</span><span class="card-note">Agent 盯闭环</span></div>
      <div class="event-item"><div class="ev-dot ${S.diagnosisConfirmed?'green':'red'}">${ICO.check}</div><div class="ev-body"><b>TC-ALM-017 缺陷归因${S.diagnosisConfirmed?'已确认':'待确认'}</b><small>秦岩 · ${S.diagnosisConfirmed?'修复回测中':'停 47 分钟 · 阻塞 12-05 转测'}</small></div></div>
      <div class="event-item"><div class="ev-dot amber">${ICO.flow}</div><div class="ev-body"><b>2 个 AR 卡在 LLM 门禁</b><small>TSDD Agent 自动修复中 · 同一门禁 3 次失败升级人工</small></div></div>
      <div class="event-item"><div class="ev-dot blue">${ICO.maint}</div><div class="ev-body"><b>网上问题反向输入 1 条</b><small>阈值下发失败 · 已关联至本版本知识候选</small></div></div>
    </div>
    <div class="card card-pad"><div class="card-head"><span class="card-title">本版本流程约束 · 编译态</span><span class="card-note"><span class="card-more" data-action="view-harness-workflow">工程面 ›</span></span></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>PDMC+ / REQ-TH-114</b><small>性能类需求须容量实验归档（TR2 挂接）→ jdc-skill 已编译</small></div></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>Charter §4.2</b><small>MR 合入须过四道门禁（检视/UT/调测/MR 审核）→ TSDD-GDD-Light 已挂载</small></div></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>OBP · 质量红线</b><small>SR 粒度整包转测 · 归因人工确认 → cida-regression 已挂载</small></div></div>
    </div>
  </div></div>`
}
function verReqs(){
  const hasTree=S.verTree;
  return `<div class="grid" style="grid-template-columns:${hasTree?'340px 1fr':'1fr'}">
  ${hasTree?`<div class="card card-pad"><div class="card-head"><span class="card-title">需求分解树</span><span class="card-note">IR → SR → AR</span></div>
    ${REQS.map(x=>`<div style="margin-bottom:10px"><span class="tag-code">${x.ir}</span> <b style="font-size:12.5px">${x.name}</b></div>
      ${x.srs.map(sr=>{const sb=srBubble(sr);return `<div class="tree-node lvl1 ${S.req===x.id?'sel':''}" data-action="pick-node" data-req="${x.id}"><div class="t-ic">S</div><div class="t-main"><b>${sr.id}</b><small>${sr.name}</small></div>${tag(sb.label,sb.kind)}</div>
      ${sr.ars.map(a=>`<div class="tree-node lvl1" style="margin-left:22px" data-action="pick-node" data-req="${x.id}"><div class="t-ic" style="width:22px;height:22px;font-size:10px">A</div><div class="t-main"><b style="font-size:12px">${a.id}</b><small>${a.name}</small></div>${tag(arStatus(a.status),a.status==='done'?'green':a.status==='testing'?'blue':a.status==='dev'?'amber':'purple')}</div>`).join('')}`}).join('')}`).join('')}
    <div class="bubble-note" style="margin-top:11px">SR/AR 状态由最下游作业实时回填（MR 合入、回测结果），树即口径。</div>
  </div>`:''}
  <div>
  ${REQS.map(r=>{const b=reqBubble(r);
    if(hasTree&&S.req&&r.id!==S.req)return '';
    return `<div class="req-card" data-action="open-req" data-req="${r.id}">
    <div class="req-top"><span class="tag-code">${r.ir}</span><h4>${r.name}</h4>${r.priority==='main'?tag('主线','blue'):''}${pill(b.label,b.kind)}</div>
    <p style="font-size:12.5px;color:#66748e;line-height:1.65;margin-bottom:10px">${r.story}</p>
    <div class="req-arc">${r.srs.map(sr=>{const sb=srBubble(sr);return `<span class="node ${sb.kind==='green'?'done':sb.kind==='blue'?'cur':''}">${sr.id} ${sb.label}</span>`}).join('<span class="arr">→</span>')}</div>
    <div class="bubble-note">状态由下游 AR 逐层冒泡上卷：${r.srs.length} SR · ${r.srs.reduce((s,x)=>s+x.ars.length,0)} AR${b.kind==='green'?' · 全部交付':''}${b.kind==='blue'?' · 测试中':''}</div>
  </div>`}).join('')}
  ${hasTree?`<div class="card card-pad"><div class="card-head"><span class="card-title">选中需求 · 全链路记录</span></div>
    ${(()=>{const r=REQS.find(x=>x.id===S.req)||REQS[0];return `
      <div class="detail-box"><div class="db-row"><small>SR 数</small><span>${r.srs.length}</span></div><div class="db-row"><small>AR 数</small><span>${r.srs.reduce((s,x)=>s+x.ars.length,0)}</span></div><div class="db-row"><small>质量证据</small><span>11 项可点开</span></div><div class="db-row"><small>测试记录</small><span>回归 42 用例</span></div></div>
      <div style="margin-top:11px;display:flex;gap:9px;flex-wrap:wrap"><button class="btn soft small" data-action="open-evidence" data-ev="EV-TR2">${ICO.doc}容量实验报告</button><button class="btn soft small" data-action="open-evidence" data-ev="EV-STRATEGY">${ICO.doc}测试前移包</button><button class="btn soft small" data-action="open-evidence" data-ev="EV-TR">${ICO.doc}TR 整包</button></div>
      ${r.srs.map(sr=>`<div style="margin-top:11px"><b style="font-size:12px;color:#2e3d58">${sr.id} · ${sr.name}</b>${sr.ars.map(a=>`<div class="tree-node" style="margin-top:7px" data-action="${a.id==='AR-2026-0782'?'open-task':'noop'}" ${a.id==='AR-2026-0782'?'data-task="T-DEV-SVC"':''}><div class="t-ic">A</div><div class="t-main"><b>${a.id} · ${a.name}</b><small>责任组：${a.own||'—'} · ${arsRecord(a)}</small></div>${tag(arStatus(a.status),a.status==='done'?'green':a.status==='testing'?'blue':a.status==='dev'?'amber':'purple')}</div>`).join('')}</div>`).join('')}`})()}
  </div>`:''}
  <div style="display:flex;justify-content:center;margin-top:2px"><span class="btn soft small" data-action="toggle-ver-tree">${hasTree?'收起分解树 ▲':'展开分解树（IR→SR→AR 下钻）▼'}</span></div>
  </div></div>`
}
function arsRecord(a){
  if(a.status==='done')return '历史记录 / 开发记录 / 测试记录 / 质量证据 4 项齐全';
  if(a.status==='testing')return S.diagnosisConfirmed?'修复回测中 · 证据 3 项':'TC-ALM-017 待归因（阻塞）';
  if(a.status==='dev')return '开发记录 2 项 · UT 85%';
  return '实验设计 TR2-EXP-03 已过'
}
function verDeliver(){
  return `<div class="grid two">
  <div class="section">
    <div class="card card-pad"><div class="card-head"><span class="card-title">交付流水</span></div>
    <div class="event-item"><div class="ev-dot green">${ICO.check}</div><div class="ev-body"><b>设计段出口 · 交付件归档 MR !2319</b><small>ir-req-analysis.md / sr-arch.md / exp-03 报告 → 设计仓</small></div><span class="ev-time">昨天</span></div>
    <div class="event-item"><div class="ev-dot green">${ICO.check}</div><div class="ev-body"><b>开发段 · MR !2341 / !2342 合入</b><small>四道门禁全过：检视 / UT / 调测 / MR 审核</small></div><span class="ev-time">今天</span></div>
    <div class="event-item"><div class="ev-dot ${S.retestPassed?'green':'amber'}">${ICO.check}</div><div class="ev-body"><b>${S.retestPassed?'转测回归通过 42/42':'回归执行中 · TC-ALM-017 阻塞'}</b><small>SR 粒度整包转测（非 AR 粒度）</small></div><span class="ev-time">进行中</span></div>
    <div class="event-item"><div class="ev-dot ${S.trApproved?'green':'blue'}">${ICO.doc}</div><div class="ev-body"><b>TR 整包${S.trApproved?'已审定':'待决策'}</b><small>许翔宇 · ${VERSION.code} 出口</small></div><span class="ev-time">—</span></div>
      <div style="margin-top:13px;display:flex;gap:9px"><button class="btn soft small" data-action="open-evidence" data-ev="EV-TR">打开 TR 整包</button><button class="btn small" data-action="open-evidence" data-ev="EV-REL">发布回执</button></div>
    </div>
    <div class="card card-pad" style="margin-top:16px"><div class="card-head"><span class="card-title">段间衔接 · 链路自动校验</span></div>
      <div class="handoff-flow"><span class="handoff-node"><span class="tag-code">AR-2026-0782</span>设计出口<span class="ho-check">校验 ✓</span></span><span class="handoff-arrow">→</span><span class="handoff-node">开发备料确认<span class="ho-check">校验 ✓</span></span><span class="handoff-arrow">→</span><span class="handoff-node">MR 合入<span class="ho-check">校验 ✓</span></span><span class="handoff-arrow">→</span><span class="handoff-node">服务流水线续接<span class="ho-check">校验 ✓</span></span><span class="handoff-arrow">→</span><span class="handoff-node">转测（SR 粒度）<span class="ho-check">校验 ✓</span></span></div>
      <p style="font-size:11.5px;color:var(--muted);margin-top:9px">* 交接物自动校验：设计出口检交付件 3 项齐（IR/SR/TR2）→ 转测前检自验证输入（测新 12 + 圈旧 30 用例齐全）→ MR 合入后检服务流水线构建绿。任一不齐交接不流转，替代人工清点。</p>
    </div>
  </div>
  <div class="right-stack">
    <div class="card card-pad"><div class="card-head"><span class="card-title">转测就绪度 · TR 决策口径</span><span class="card-note">从清单到计算</span></div>
      <div style="margin-bottom:9px;font-size:12.5px;color:#4c5d7c">就绪度评分 = 证据(11/11)×40% + 回归(${S.retestPassed?'42/42':'34/42'})×40% + 阻塞项(0/1)反向权重</div>
      <div class="vp-track" style="margin-bottom:9px"><div class="vp-fill" style="width:${S.retestPassed?92:71}%"></div></div>
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:24px;color:${S.retestPassed?'var(--green)':'var(--amber)'}">${S.retestPassed?'92':'71'}%</b><small style="color:var(--muted)">就绪度评分 · ${S.retestPassed?'达到转测阈值（≥90%）':'未达阈值：回归阻塞中'}</small></div>
      <div class="detail-box" style="margin-top:11px"><div class="db-row"><small>证据项</small><span>11 项齐（容量实验/TR2/前移包…）</span></div><div class="db-row"><small>回归</small><span>${S.retestPassed?'42 用例全通过':'42 用例 · 1 阻塞（TC-ALM-017）'}</span></div><div class="db-row"><small>阻塞项</small><span>${S.diagnosisConfirmed?'0 · 归因已确认':'1 · 缺陷归因待确认'}</span></div></div>
    </div>
    <div class="card card-pad"><div class="card-head"><span class="card-title">发布状态</span></div>
      <div class="event-item"><div class="ev-dot ${S.trApproved?'green':'gray'}">${ICO.doc}</div><div class="ev-body"><b>TR 审定</b><small>许翔宇决策</small></div></div>
      <div class="event-item"><div class="ev-dot ${S.releaseReceipt?'green':'gray'}">${ICO.doc}</div><div class="ev-body"><b>发布回执</b><small>${S.releaseReceipt?'SUCCEEDED':'PENDING'}</small></div></div>
      <div class="event-item"><div class="ev-dot ${S.knowledgeApproved?'green':'gray'}">${ICO.spark}</div><div class="ev-body"><b>知识入库</b><small>KNOW-CAND-001</small></div></div>
    </div>
  </div></div>`
}
function verQuality(){
  return `<div class="grid two">
  <div class="section">
    <div class="card card-pad"><div class="card-head"><span class="card-title">质量防护证据链</span><span class="card-note">L1 生成约束 → L4 人工综合评审</span></div>
      <table class="tbl"><thead><tr><th>证据</th><th>层</th><th>来源</th><th>状态</th></tr></thead><tbody>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-TR2"><td><b style="font-size:12.5px">容量实验报告 TR2-EXP-03</b></td><td>${tag('L1','purple')}</td><td class="mono">设计段</td><td>${tag('已归档','green')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-STRATEGY"><td><b style="font-size:12.5px">测试前移包（12 新 + 30 旧）</b></td><td>${tag('L2','blue')}</td><td class="mono">测试段</td><td>${tag('已注入','green')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-TC017"><td><b style="font-size:12.5px">TC-ALM-017 缺陷证据包</b></td><td>${tag('L3','amber')}</td><td class="mono">TestAgent</td><td>${S.retestPassed?tag('已闭环','green'):tag('阻断','red')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-DIFF-FIX"><td><b style="font-size:12.5px">修复 Diff 与 UT 增补</b></td><td>${tag('L3','amber')}</td><td class="mono">codehub MR !2342</td><td>${S.fixDeployed?tag('已合入','green'):tag('待部署','gray')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-TR"><td><b style="font-size:12.5px">TR 整包（11 项证据索引）</b></td><td>${tag('L4','purple')}</td><td class="mono">交付流水线</td><td>${S.trApproved?tag('已审定','green'):tag('待决策','amber')}</td></tr>
      </tbody></table>
    </div>
    <div class="card card-pad" style="margin-top:16px"><div class="card-head"><span class="card-title">质量哨兵 · 过程质量监控</span><span class="card-note">QA 视角 · 四层防护运营态</span></div>
      <div class="grid" style="grid-template-columns:1fr 1fr 1fr;gap:11px;margin-bottom:12px">
        <div class="detail-box"><div class="db-row"><small>检视缺陷密度</small><span><b style="color:var(--green)">0.8 个/KLOC</b><div class="mono" style="font-size:10.5px;color:var(--muted)">W45 1.9 → W47 0.8 ↘</div></span></div></div>
        <div class="detail-box"><div class="db-row"><small>门禁通过率</small><span><b style="color:var(--green)">96.4%</b><div class="mono" style="font-size:10.5px;color:var(--muted)">近 7 日 · 打回率 3.6%</div></span></div></div>
        <div class="detail-box"><div class="db-row"><small>夜构建健康度</small><span><b style="color:var(--green)">7/7 全绿</b><div class="mono" style="font-size:10.5px;color:var(--muted)">冒烟通过率 100%</div></span></div></div>
      </div>
      <div class="decision-card amber" style="margin-bottom:0"><div class="decision-ic">◉</div><div class="dec-body">
        <div class="pill amber"><span class="dot"></span>哨兵预警</div>
        <p style="margin-top:6px"><b>PolicyResolver 变更面缺陷聚集</b>：近 7 日 LLM 门禁打回 3 次中 2 次集中于策略映射路径——哨兵已建议对该路径增补 UT 边界用例（建议单 QA-ADV-031 已建）。</p>
      </div></div>
      <div class="bubble-note" style="margin-top:11px">* 哨兵按设计质量→静态质量→运行态质量→逆向分析四层持续监控，异常主动预警建单，非事后统计。</div>
    </div>
  </div>
  <div class="right-stack">
    <div class="card card-pad"><div class="card-head"><span class="card-title">知识萃取与回流</span></div>
      <div class="decision-card purple" style="margin-bottom:0"><div class="decision-ic">✦</div><div class="dec-body">
      <div class="pill purple"><span class="dot"></span>知识候选</div><h4>KNOW-CAND-001 · 性能类需求必配容量回归用例模板</h4>
      <p>来自 TC-ALM-017 闭环与 TR2-EXP-03 实验沉淀；维护空间「阈值下发失败」定位已命中 1 次（预入库验证）。</p>
      <div class="dec-actions">${S.knowledgeApproved?tag('已入库','green')+' '+tag('命中 1 次','blue'):`<button class="btn primary small" data-action="approve-knowledge">审核入库</button>`}</div></div></div>
    </div>
  </div></div>`
}

/* ============ 任务作业现场（按段四形态） ============ */
function renderTask(){
  const tk=TASKS[S.task];if(!tk)return renderHome();
  const p=PEOPLE[tk.owner];
  let body='';
  if(tk.type==='design')body=taskDesign(tk);
  else if(tk.type==='dev')body=taskDev(tk);
  else if(tk.type==='test')body=taskTest(tk);
  else body=taskMaint(tk);
  return `
  <div class="task-hero">
    <div class="th-eyebrow">${tk.seg} · 任务作业现场</div>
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
  <div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:13px;align-items:start">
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
  <div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:13px;align-items:start">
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
    <table class="tbl"><thead><tr><th>用例</th><th>设计策略</th><th>结果</th></tr></thead><tbody>
      <tr><td class="mono">TC-ALM-001 分片并行导入（0.5w）</td><td>${tag('全组合→pairwise','purple')}</td><td>${tag('通过','green')}</td></tr>
      <tr><td class="mono">TC-ALM-002 分片并行导入（1w）</td><td>${tag('pairwise','purple')}</td><td>${tag('通过','green')}</td></tr>
      <tr><td class="mono">TC-ALM-017 历史级别批量导入</td><td>${tag('边界+条件','purple')}</td><td>${S.retestPassed?tag('通过（修复后回测）','green'):tag('失败 · level=null','red')}</td></tr>
      <tr><td class="mono">TC-ALM-042 失败率口径报告</td><td>${tag('条件','purple')}</td><td>${tag('通过','green')}</td></tr>
    </tbody></table>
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

/* ============ 维护空间（工作台+五子页，参考【维护段】原型） ============ */
/* 全局问题池：own=负责人；mine=我负责；needMe=等我动作（人工门） */
const MNT_ISSUES=[
  {id:'INC-2063',title:'阈值下发失败',site:'成都联通实验局',ver:'C00 存量',src:'ITAUQ · 客户服务',pri:'高',sev:'red',
   desc:'升级部署后执行阈值模板批量下发，部分网元返回成功但设备侧配置未生效，重试后仍有约 15% 失败。',
   comp:'告警管理 / PolicyResolver',trace:'trc-9f2a7c18b6d4',own:'张慷',mine:true,needMe:true,step:'04 人工确认'},
  {id:'Q-8827',title:'流量图渲染卡顿',site:'江苏移动',ver:'B10',src:'WeLink 咨询转正式',pri:'中',sev:'amber',
   desc:'大屏流量图在 200+ 网元规模下渲染卡顿，帧率低于 10fps。',
   comp:'可视化 / TrafficChart',trace:'trc-q8827-2c1f',own:'张慷',mine:true,needMe:false,step:'03 根因分析'},
  {id:'INC-2061',title:'告警风暴抑制失效',site:'某存量局点',ver:'C00',src:'TAC 直接升级',pri:'高',sev:'red',
   desc:'告警风暴抑制规则未按预期收敛，TAC 直接升级处理中。',
   comp:'告警中心 / StormSuppress',trace:'trc-2061-77a2',own:'王磊',mine:false,needMe:false,step:'06 挂载地图'},
  {id:'INC-2058',title:'北向接口偶发超时',site:'南京 A 局点',ver:'B10',src:'ITAUQ · 客户服务',pri:'中',sev:'amber',
   desc:'北向接口在高峰时段偶发超时，重试后成功。',
   comp:'北向 / Northbound',trace:'trc-2058-3d91',own:'李智勇',mine:false,needMe:false,step:'05 分析报告'},
  {id:'Q-8790',title:'报表导出乱码',site:'杭州 D 局点',ver:'C00',src:'WeLink 咨询',pri:'低',sev:'green',
   desc:'报表导出 CSV 在部分浏览器下中文乱码。',
   comp:'报表 / ReportExport',trace:'trc-8790-a1c3',own:'王磊',mine:false,needMe:false,step:'02 历史相似'}
];
function mntIssue(id){return MNT_ISSUES.find(i=>i.id===id)||MNT_ISSUES[0]}
const WF_STEPS=[['受理','问题信息'],['检索','历史相似'],['定位','根因分析'],['确认','人工决策'],['报告','分析报告'],['萃取','知识入库'],['挂载','局点地图']];
function renderMaint(){
  const t=S.maintTab;
  let main='';
  if(t==='mhome')main=mntHome();
  else if(t==='issues')main=mntIssues();
  else if(t==='workflow')main=mntWorkflow();
  else if(t==='map')main=mntMap();
  else if(t==='knowledge')main=mntKnowledge();
  else main=mntTrace();
  const crumbs={mhome:'维护工作台',issues:'网上问题',workflow:'网上问题处理',map:'局点地图',knowledge:'知识沉淀',trace:'任务追踪'};
  const t2=[['mhome','维护工作台'],['issues','网上问题'],['map','局点地图'],['knowledge','知识沉淀'],['trace','任务追踪']];
  return `
  ${demoStrip()}
  <div class="tabbar" style="margin-bottom:16px">${t2.map(x=>`<div class="tab ${t===x[0]||(x[0]==='issues'&&t==='workflow')?'active':''}" data-action="maint-tab" data-tab="${x[0]}">${x[1]}</div>`).join('')}</div>
  <div class="hero-eyebrow" style="margin-bottom:4px">维护空间 · ${crumbs[t]}</div>
  ${main}`
}
/* ---- 维护工作台（我的维护待办 · 只看与我相关的） ---- */
function mntHome(){
  const mine=MNT_ISSUES.filter(i=>i.mine);
  const needMe=mine.filter(i=>i.needMe);
  return `<div class="grid two" style="grid-template-columns:1.6fr 1fr">
  <div class="section">
    <div class="card card-pad">
      <div class="card-head"><span class="card-title">我的维护待办</span><span style="display:flex;align-items:center;gap:8px">${pill(`${needMe.length} 待我确认`,'amber')}<span class="card-more" data-action="maint-tab" data-tab="issues">全部台账 →</span></span></div>
      <div style="font-size:11.5px;color:var(--muted);margin-bottom:10px">仅显示分配给我、需要我动作的问题单；全局问题池在「网上问题」台账。</div>
      ${mine.map(i=>`<div class="iss-row" data-action="mnt-start-wf" data-issue="${i.id}">
        <div class="iss-ic ${i.sev}">${ICO.maint}</div>
        <div class="iss-main"><b>${i.id} ${i.title}</b><small>${i.site} · ${i.ver} · 当前 ${i.step} · 我负责</small></div>
        <div class="iss-act">${i.needMe?pill('待我确认','amber'):pill('推进中','blue')}<button class="btn small soft">${i.needMe?'去确认 →':'处理 →'}</button></div>
      </div>`).join('')}
      <div class="bubble-note" style="margin-top:11px">跨段聚合入口在「我的工作台」：那里按设计/开发/测试/维护四段收拢所有等我决策的事项，本页只聚焦维护域。</div>
    </div>
    <div class="card card-pad" style="margin-top:15px"><div class="card-head"><span class="card-title">AI 作业运行</span>${pill('运行正常','green')}</div>
      <div class="progress-line" style="margin-top:9px"><span style="width:72%"></span></div>
      <div style="font-size:12px;color:var(--muted);margin-top:7px">INC-2063 问题分析　72% · 预计 2 分钟完成</div>
      <div class="progress-line" style="margin-top:11px"><span style="width:38%;background:#9b83ed"></span></div>
      <div style="font-size:12px;color:var(--muted);margin-top:7px">Q-8827 渲染降级知识抽取　38% · 正在整理证据</div>
    </div>
  </div>
  <div class="right-stack">
    <div class="card card-pad"><div class="card-head"><span class="card-title">维护质量概览</span><span class="card-note">近 30 天</span></div>
      <div class="kpi-strip" style="grid-template-columns:repeat(2,1fr);margin-top:10px">
        <div class="lvl-box"><b>26</b><small>问题闭环</small></div>
        <div class="lvl-box"><b>91%</b><small>定位采纳率</small></div>
        <div class="lvl-box"><b>2.4h</b><small>平均定位时长</small></div>
        <div class="lvl-box"><b>18</b><small>知识新增</small></div>
      </div>
    </div>
    <div class="card card-pad"><div class="card-head"><span class="card-title">快捷入口</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:10px">
        <div class="quick-nav" data-action="maint-tab" data-tab="issues"><div class="qn-ic">${ICO.maint}</div><b>网上问题</b><small>定位与闭环</small></div>
        <div class="quick-nav" data-action="maint-tab" data-tab="map"><div class="qn-ic">${ICO.flow}</div><b>局点地图</b><small>版本与特性</small></div>
        <div class="quick-nav" data-action="maint-tab" data-tab="knowledge"><div class="qn-ic">${ICO.spark}</div><b>知识库</b><small>经验检索</small></div>
      </div>
    </div>
    <div class="card card-pad"><div class="card-head"><span class="card-title">知识动态</span></div>
      <div style="display:flex;align-items:center;gap:13px;margin-top:9px"><b style="font-size:22px">126</b>${pill('+8 本周','green')}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:8px">最近沉淀：阈值下发失败定位经验（INC-2063 萃取）</div>
    </div>
  </div></div>`
}
/* ---- 网上问题 · 全局问题台账（跨维护人的问题池，非个人待办） ---- */
function mntIssues(){
  const all=MNT_ISSUES;
  const mine=all.filter(i=>i.mine);
  const needMe=all.filter(i=>i.needMe);
  const cur=all.filter(i=>i.sev!=='green');
  return `<div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">问题概览</span>${pill('双源受理：ITAUQ 正式 + WeLink 咨询','blue')}</div>
    <div class="kpi-strip" style="grid-template-columns:repeat(4,1fr);margin-top:12px;margin-bottom:0">
    <div class="lvl-box"><b>${all.length}</b><small>在途问题（全局）</small></div>
    <div class="lvl-box"><b>${cur.length}</b><small>处理中</small></div>
    <div class="lvl-box"><b>${mine.length}</b><small>我负责</small></div>
    <div class="lvl-box"><b style="color:var(--amber)">${needMe.length}</b><small>待我动作</small></div>
  </div></div>
  <div class="card card-pad">
    <div class="card-head"><span class="card-title">全局问题台账</span><span class="card-note">双源受理：ITAUQ 正式 + WeLink 咨询 · 仅我负责的问题会同步进「维护工作台」个人待办</span></div>
    <table class="tbl"><thead><tr><th>问题单</th><th>问题摘要</th><th>局点 / 组件</th><th>版本</th><th>负责人</th><th>七步进度</th><th>优先级</th><th>来源</th><th>操作</th></tr></thead><tbody>
    ${all.map(i=>`<tr${i.mine?' style="background:linear-gradient(90deg,var(--blue-soft),transparent)"':''}>
      <td><b class="mono" style="font-size:12px">${i.id}</b><div><small style="color:var(--muted)">2026-11-2x</small></div></td>
      <td><b style="font-size:12.5px">${i.title}</b></td>
      <td>${i.site}<div><small style="color:var(--muted)">${i.comp}</small></div></td>
      <td class="mono">${i.ver}</td>
      <td><small style="font-size:12px">${i.own}${i.mine?'<div class="mono" style="font-size:10px;color:var(--blue)">我</div>':''}</small></td>
      <td><small style="font-size:11.5px">${i.step}</small></td>
      <td><span class="pill ${i.sev}">${i.pri}</span></td>
      <td><small style="font-size:11.5px;color:var(--muted)">${i.src}</small></td>
      <td><button class="btn small soft" data-action="mnt-start-wf" data-issue="${i.id}">${i.mine?'处理 →':'查看 →'}</button></td>
    </tr>`).join('')}
    </tbody></table>
    <div class="bubble-note" style="margin-top:12px">WeLink 非正式咨询按「先受理、后判断是否升级」处理；判定升级的自动转 ITAUQ 并携带聊天上下文。他人负责的单可查看处理流以协同，不进入我的待办。</div>
  </div>
  <div class="card card-pad" style="margin-top:15px"><div class="card-head"><span class="card-title">升级预警</span></div>
    <div class="decision-card red" style="margin-bottom:0"><div class="decision-ic">!</div><div class="dec-body">
    <div class="pill red"><span class="dot"></span>TAC 升级</div><h4>INC-2061 告警风暴抑制失效</h4>
    <p>TAC 直接升级（绕过一线）；补丁验证 48h 未闭环将触发版本回退评估。</p>
    <div class="dec-actions"><button class="btn small" data-action="mnt-start-wf" data-issue="INC-2061">处理</button><button class="btn small" data-action="open-upgrade-chain">查看升级链</button></div></div></div>
  </div>`
}
/* ---- 七步处理流 ---- */
function mntWorkflow(){
  const iss=mntIssue(S.wfIssue),st=S.wfStep;
  const pct=[14,29,43,57,71,86,100][st];
  const stTxt=st===6?'已闭环':st>=3&&!S.wfConfirmed?'等待人工确认':'进行中';
  const panels=[
    /* 01 问题信息 */`<div class="card card-pad" data-action="noop"><div class="card-head"><span class="card-title">01 / 问题上下文</span>${pill('已关联工单','blue')}</div>
      <div class="mform" style="margin-top:12px">
        <div class="mfield"><label>问题单来源</label><select><option>客户服务 / 网上问题</option><option>内部测试发现</option><option>WeLink 咨询转正式</option><option>监控告警触发</option></select></div>
        <div class="mfield"><label>问题单编号</label><input value="${iss.id}" readonly></div>
        <div class="mfield"><label>产品名称</label><input value="MAE 网管产品"></div>
        <div class="mfield"><label>问题发生版本</label><select><option>${iss.ver}</option><option>B10</option><option>C00</option></select></div>
        <div class="mfield"><label>用户局点</label><select><option>${iss.site}</option><option>江苏移动</option></select></div>
        <div class="mfield"><label>关联组件</label><select><option>${iss.comp}</option></select></div>
        <div class="mfield full"><label>问题简要描述</label><input value="${iss.title}"></div>
        <div class="mfield full"><label>问题详细描述</label><textarea>${iss.desc}</textarea></div>
        <div class="mfield full"><label>局点日志（可选）</label><div class="mupload">⇧　拖拽日志文件到此处，或选择文件 · 支持 .log / .zip / .txt；仅作为本次分析上下文</div></div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:15px"><button class="btn" data-action="noop">保存草稿</button><button class="btn solid" data-action="mnt-wf-next">开始分析 →</button></div></div>`,
    /* 02 历史检索 */`<div class="card card-pad"><div class="card-head"><span class="card-title">02 / 历史相似问题检索</span>${pill('检索完成','green')}</div>
      <div class="kpi-strip" style="grid-template-columns:repeat(4,1fr);margin-top:12px">
        <div class="lvl-box"><b>128</b><small>候选历史记录</small></div>
        <div class="lvl-box"><b>06</b><small>高相关案例</small></div>
        <div class="lvl-box"><b>02</b><small>网上问题单</small></div>
        <div class="lvl-box"><b>04</b><small>DTS 单</small></div>
      </div>
      <div class="sol-card"><div style="display:flex;justify-content:space-between;gap:10px"><b>WI-2025-09318　阈值下发成功但设备未生效</b><b style="color:var(--green);flex:none">96%</b></div><p>同版本 · PolicyResolver · 相似症状：设备侧事务提交未完成；历史措施：补偿重试并校验设备回执。</p></div>
      <div class="sol-card"><div style="display:flex;justify-content:space-between;gap:10px"><b>DTS-2025-44182　批量阈值任务部分成功</b><b style="color:var(--green);flex:none">91%</b></div><p>配置任务调度 · 关联线索：并发任务竞争导致设备会话状态过期。</p></div>
      <div class="sol-card"><div style="display:flex;justify-content:space-between;gap:10px"><b>DTS-2024-38271　设备配置回滚状态异常</b><b style="color:var(--green);flex:none">87%</b></div><p>失败重试没有触发状态补偿，Legacy 级别映射返回空。</p></div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn solid" data-action="mnt-wf-next">基于案例开始根因分析 →</button></div></div>`,
    /* 03 根因分析 */`<div class="card card-pad"><div class="card-head"><span class="card-title">03 / AI 根因分析</span>${pill('分析完成','green')}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
        <div class="mtree-panel"><b style="font-size:12.5px">问题现象</b><p style="font-size:12px;color:#65748b;line-height:1.7;margin-top:6px">批量阈值任务返回成功，但部分设备侧未完成配置提交，失败比例约 15%。</p></div>
        <div class="mtree-panel" style="border-color:#f5e4bd;background:#fffbf2"><b style="font-size:12.5px;color:#8a6420">根本原因（AI 建议）</b><p style="font-size:12px;color:#8a6420;line-height:1.7;margin-top:6px">C00 版本并发调度调整后，部分设备会话在重试窗口内被提前释放；PolicyResolver.resolveLegacyLevel() 未命中 CRITICAL_LEGACY 走空值路径。</p></div>
        <div class="mtree-panel"><b style="font-size:12.5px">解决措施</b><ul style="font-size:12px;color:#65748b;line-height:1.9;margin:6px 0 0;padding-left:17px"><li>以设备侧提交回执作为成功判据</li><li>对未确认提交的任务执行补偿重试</li><li>getOrDefault(legacyLevel, Level.UNKNOWN) 兜底</li></ul></div>
        <div class="mtree-panel"><b style="font-size:12.5px">规避措施</b><ul style="font-size:12px;color:#65748b;line-height:1.9;margin:6px 0 0;padding-left:17px"><li>升级前检查配置任务并发阈值</li><li>高并发场景分批执行，批次间隔 ≥30 秒</li><li>升级后抽样核对设备侧配置</li></ul></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px"><small style="color:var(--muted)">证据引用：WI-2025-09318、DTS-2025-44182、PolicyResolver/commit.log</small><button class="btn solid" data-action="mnt-wf-next">进入人工确认 →</button></div></div>`,
    /* 04 人工确认 */`<div class="card card-pad"><div class="card-head"><span class="card-title">04 / 人工确认分析结论</span>${pill('等待确认','amber')}</div>
      <div class="bubble-note" style="margin-top:12px"><b>确认责任：</b>问题负责人 / 产品维护工程师<br>请核对根因证据、解决措施与规避措施。确认后，系统将自动生成分析报告、抽取知识并更新局点地图关联；不会自动修改其他局点的生产配置。</div>
      <div class="mfield full" style="margin-top:13px"><label>确认意见</label><textarea>根因与历史案例一致，建议按上述方案修复并增加设备侧回执校验。</textarea></div>
      <label style="display:flex;gap:8px;align-items:center;font-size:12px;margin-top:11px;color:#53627a"><input type="checkbox"> 我已核对根因分析、解决措施、规避措施及引用证据，同意进入交付阶段。</label>
      <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn solid" data-action="mnt-wf-next">确认结论并生成交付物 →</button></div></div>`,
    /* 05 分析报告 */`<div class="card card-pad"><div class="card-head"><span class="card-title">05 / 问题分析报告</span>${pill('报告已生成','green')}</div>
      <div class="mtree-panel" style="margin-top:12px">
        <small style="color:var(--muted)">MAINTENANCE ANALYSIS REPORT / ${iss.id}</small>
        <div style="font-size:16px;font-weight:800;margin:8px 0 3px">${iss.title}问题分析报告</div>
        <small style="color:var(--muted)">${iss.site} · ${iss.ver} · ${iss.comp} · 2026-11-26</small>
        <div style="margin-top:15px"><b style="font-size:12.5px">一、问题描述</b><p style="font-size:12px;color:#65748b;line-height:1.8;margin-top:5px">${iss.desc}</p></div>
        <div style="margin-top:13px"><b style="font-size:12.5px">二、根本原因</b><p style="font-size:12px;color:#65748b;line-height:1.8;margin-top:5px">设备会话在重试窗口内被提前释放，Legacy 级别未命中走空值路径，造成设备侧事务未完成而上层状态提前成功。</p></div>
        <div style="margin-top:13px"><b style="font-size:12.5px">三、解决措施</b><p style="font-size:12px;color:#65748b;line-height:1.8;margin-top:5px">修正会话释放时机；以设备回执为成功判据；getOrDefault 兜底 + 补偿重试 + 一致性校验。</p></div>
        <div style="margin-top:13px"><b style="font-size:12.5px">四、规避措施</b><p style="font-size:12px;color:#65748b;line-height:1.8;margin-top:5px">升级前检查并发阈值；分批执行；升级后抽样核对设备侧配置。</p></div>
        <div style="margin-top:13px"><b style="font-size:12.5px">五、依据与追溯</b><p style="font-size:12px;color:#65748b;line-height:1.8;margin-top:5px">关联 WI-2025-09318、DTS-2025-44182；Trace ID：${iss.trace}；人工确认意见已归档。</p></div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:13px"><button class="btn" data-action="noop">下载报告</button><button class="btn solid" data-action="mnt-wf-next">抽取知识并沉淀 →</button></div></div>`,
    /* 06 知识入库 */`<div class="card card-pad"><div class="card-head"><span class="card-title">06 / 知识抽取与沉淀</span>${pill('知识已沉淀','green')}</div>
      <div class="mtree-panel" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;gap:10px"><b style="font-size:13px">知识条目：${iss.title}的定位与处置</b>${pill('KB-2026-01125','green')}</div>
        <p style="font-size:12px;color:#65748b;line-height:1.8;margin-top:8px">知识类型：故障定位经验　　来源：${iss.id}<br>适用产品：MAE 网管产品　　适用组件：${iss.comp}<br>适用版本：${iss.ver} 及后续修复版本（待产品确认）</p>
        <div style="border-top:1px solid #eef2f8;margin:11px 0"></div>
        <small style="color:var(--muted)">抽取内容</small>
        <ul style="font-size:12px;color:#65748b;line-height:1.9;margin:6px 0 0;padding-left:17px"><li>症状特征：任务状态成功，但设备侧配置未生效</li><li>根因模式：设备会话释放早于事务提交完成 / Legacy 级别空值路径</li><li>诊断方法：对比任务状态、设备提交回执与 commit.log</li><li>修复建议：回执判定、补偿重试、配置一致性校验</li></ul>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:13px"><button class="btn solid" data-action="mnt-wf-next">关联局点地图 →</button></div></div>`,
    /* 07 局点地图 */`<div class="card card-pad"><div class="card-head"><span class="card-title">07 / 局点地图关联</span>${pill('关联已完成','green')}</div>
      <div class="bubble-note" style="margin-top:12px;background:var(--green-soft);border-color:#cdeeda;color:#26775e"><b>关联策略：</b>本次仅建立知识与产品资产的关联，不自动修改其他局点的部署配置。其他局点出现相似问题时，可按版本、组件和特性检索该方案。</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:13px">
        <div class="mtree-panel"><b style="font-size:12.5px">当前问题局点</b><p style="font-size:12px;color:#65748b;line-height:1.7;margin-top:6px">${iss.site}<br>MAE 网管产品 / ${iss.ver}</p></div>
        <div class="mtree-panel"><b style="font-size:12.5px">方案挂载位置</b><p style="font-size:12px;color:#65748b;line-height:1.7;margin-top:6px">${iss.ver} → ${iss.comp.split(' / ')[1]||'PolicyResolver'} → 阈值下发 → 事务提交与回执校验</p></div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button class="btn soft" data-action="maint-tab" data-tab="map">查看完整局点地图</button><button class="btn solid" data-action="mnt-wf-done">完成并返回工作台</button></div></div>`
  ];
  return `<div class="card card-pad" style="margin-bottom:15px;background:linear-gradient(120deg,#f7faff,#eef4fd)">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px">
      <div><h2 style="font-size:19px">${iss.id} · ${iss.title}</h2><div style="font-size:12.5px;color:var(--muted);margin-top:5px">${iss.site} · MAE 网管产品 · ${iss.ver} · 来源：${iss.src}</div></div>
      <div style="text-align:right;flex:none"><div style="font-size:11px;color:var(--muted)">Trace ID</div><b class="mono" style="font-size:12px;color:#315ca8">${iss.trace}</b><div style="margin-top:6px">${pill(stTxt,st===6?'green':st>=3&&!S.wfConfirmed?'amber':'blue')}</div></div>
    </div>
    <div class="mw-steps">${WF_STEPS.map((s,i)=>`<div class="mw-step ${i===st?'cur':i<st?'done':''}" data-action="mnt-wf-goto" data-step="${i}"><small>${s[0]}</small><b>${s[1]}</b><span class="num">${i+1}</span></div>`).join('')}</div>
    <div class="progress-line" style="margin-top:13px"><span style="width:${pct}%"></span></div>
    <div style="display:flex;justify-content:space-between;margin-top:7px"><small style="color:var(--muted)">${WF_STEPS[st][1]} · 进度 ${pct}%</small><small style="color:var(--muted)">任务状态独立于执行沙箱，可随时恢复</small></div>
  </div>
  <div class="wf-layout">
    <div>${panels[st]}</div>
    <aside class="wf-side">
      <div class="card card-pad"><div class="card-head"><span class="card-title">作业执行状态</span>${pill('实时','blue')}</div>
        <div style="display:flex;align-items:baseline;gap:9px;margin-top:8px"><b style="font-size:24px">${pct}%</b><small style="color:var(--muted)">${WF_STEPS[st][1]}</small></div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">执行链路</span></div>
        <div class="event-item"><div class="ev-dot ${st>0?'green':'gray'}">${ICO.doc}</div><div class="ev-body"><b>问题上下文装载</b><small>Issue Context Loader · 0.3s</small></div></div>
        <div class="event-item"><div class="ev-dot ${st>1?'green':'gray'}">${ICO.search}</div><div class="ev-body"><b>历史案例检索</b><small>Case Retrieval Skill</small></div></div>
        <div class="event-item"><div class="ev-dot ${st>2?'green':'gray'}">${ICO.spark}</div><div class="ev-body"><b>根因分析</b><small>Maintenance RCA Agent</small></div></div>
        <div class="event-item"><div class="ev-dot ${st>4?'green':'gray'}">${ICO.maint}</div><div class="ev-body"><b>知识与地图更新</b><small>Knowledge Extractor</small></div></div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">关联资产</span></div>
        <div class="detail-box"><div class="db-row"><small>产品</small><span>MAE 网管产品</span></div><div class="db-row"><small>局点</small><span>${iss.site}</span></div><div class="db-row"><small>组件 / 特性</small><span class="mono" style="font-size:11.5px">${iss.comp}</span></div></div>
      </div>
    </aside>
  </div>`
}
/* ---- 局点地图 ---- */
function mntMap(){
  return `<div class="card card-pad">
    <div class="card-head" style="margin-bottom:13px"><span class="card-title">局点地图</span><span class="card-note">以局点或产品为入口，查看部署版本、组件、六级特性及已挂载的问题解决方案</span></div>
    <div class="map-cols">
      <div class="mtree-panel">
        <b style="font-size:12.5px">部署局点</b><span class="cnt" style="float:right;color:var(--muted-2);font-size:10.5px">3 个</span>
        <div style="margin-top:9px">
          <div class="mtree-item active">▾　成都联通实验局 <span class="cnt">2 版本</span></div>
          <div class="mtree-item ind">▾　MAE 网管产品</div>
          <div class="mtree-item deep">◈　${VERSION.code} C00</div>
          <div class="mtree-item deep">◈　V100R026C10</div>
          <div class="mtree-item">▸　江苏移动 <span class="cnt">1 版本</span></div>
          <div class="mtree-item">▸　某存量局点 <span class="cnt">1 版本</span></div>
        </div>
      </div>
      <div>
        <div class="card card-pad"><div class="card-head"><span class="card-title">成都联通实验局 · MAE 网管产品</span>${pill('部署信息已同步','green')}</div>
          <div class="kpi-strip" style="grid-template-columns:repeat(4,1fr);margin-top:12px">
            <div class="lvl-box"><b>2</b><small>产品版本</small></div>
            <div class="lvl-box"><b>18</b><small>部署组件</small></div>
            <div class="lvl-box"><b>126</b><small>产品特性</small></div>
            <div class="lvl-box"><b>04</b><small>关联解决方案</small></div>
          </div>
          <div style="margin-top:14px"><small style="color:var(--muted)">当前版本</small><h3 style="font-size:14px;margin:5px 0 0">${VERSION.code} C00 存量</h3></div>
          <div style="margin-top:12px"><small style="color:var(--muted)">组件层</small><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:7px">${pill('PolicyResolver','blue')}${pill('AlarmCenter','')}${pill('DeviceAccess','')}${pill('TaskScheduler','')}</div></div>
        </div>
        <div class="card card-pad" style="margin-top:14px"><div class="card-head"><span class="card-title">特性层级（L1–L6）</span></div>
          <div class="lvl-grid" style="margin-top:11px">
            <div class="lvl-box"><b>L1</b><small>告警管理</small></div>
            <div class="lvl-box"><b>L2</b><small>阈值管理</small></div>
            <div class="lvl-box"><b>L3</b><small>批量导入</small></div>
            <div class="lvl-box"><b>L4</b><small>任务调度</small></div>
            <div class="lvl-box"><b>L5</b><small>阈值下发</small></div>
            <div class="lvl-box"><b>L6</b><small>回执校验</small></div>
          </div>
          <div class="bubble-note" style="margin-top:13px">补丁生命周期（补丁经理 Agent 副驾）：SP01 构建 <b>完成</b> → 局点验证 <b>48h 中（剩余 9h）</b> → 发布挂载待验证通过自动推进；超时未闭环自动触发回退评估。</div>
        </div>
        <div class="card card-pad" style="margin-top:14px"><div class="card-head"><span class="card-title">关联问题解决方案</span>${pill('知识可复用','green')}</div>
          <div class="sol-card"><div style="display:flex;justify-content:space-between;gap:10px"><b>INC-2063 · 阈值下发失败定位与处置</b>${pill('本次关联','blue')}</div><p>根因：设备会话释放早于事务提交完成 / Legacy 级别空值路径。方案：回执判定、补偿重试、配置一致性校验。适用范围：C00 / PolicyResolver / L1–L6 阈值下发链路。</p></div>
          <div class="sol-card" style="border-color:#9c8be8"><b>DTS-2025-44182 · 批量阈值任务部分成功</b><p>历史方案：设备会话竞争场景下按设备维度串行补偿，升级后需核验会话生命周期。</p></div>
          <small style="color:var(--muted);display:block;margin-top:11px">说明：关联表示方案适用性，不代表其他局点已执行整改。</small>
        </div>
      </div>
    </div>
  </div>`
}
/* ---- 知识沉淀 ---- */
function mntKnowledge(){
  return `<div class="card card-pad" style="margin-bottom:16px"><div class="card-head"><span class="card-title">知识概览</span>${pill('维护知识持续回流研发','green')}</div>
    <div class="kpi-strip" style="grid-template-columns:repeat(4,1fr);margin-top:12px;margin-bottom:0">
    <div class="lvl-box"><b>126</b><small>知识条目</small></div>
    <div class="lvl-box"><b>82%</b><small>知识复用率（近 30 天）</small></div>
    <div class="lvl-box"><b>43</b><small>关联产品特性</small></div>
    <div class="lvl-box"><b>${S.knowledgeApproved?'18':'17'}</b><small>本周新增</small></div>
  </div></div>
  <div class="card card-pad"><div class="card-head"><span class="card-title">最近沉淀的知识</span><div class="msg-input" style="width:280px"><input placeholder="搜索知识标题 / 问题单 / 组件" readonly><button class="btn primary" data-action="noop">搜索</button></div></div>
    <table class="tbl"><thead><tr><th>知识编号</th><th>知识标题</th><th>来源</th><th>适用版本</th><th>关联组件 / 特性</th><th>更新</th><th>状态</th></tr></thead><tbody>
      <tr><td><b class="mono" style="font-size:12px">KB-2026-01125</b></td><td style="font-size:12.5px">阈值下发失败的定位与处置</td><td class="mono" style="font-size:11.5px">INC-2063</td><td class="mono">C00</td><td style="font-size:12px">PolicyResolver / L1-L6</td><td>2026-11-26</td><td>${pill('已发布','green')}</td></tr>
      <tr><td><b class="mono" style="font-size:12px">KB-2026-01098</b></td><td style="font-size:12.5px">流量图渲染降级策略</td><td class="mono" style="font-size:11.5px">Q-8827</td><td class="mono">B10</td><td style="font-size:12px">TrafficChart / L2-L4</td><td>2026-11-22</td><td>${pill('已发布','green')}</td></tr>
      <tr><td><b class="mono" style="font-size:12px">KNOW-CAND-001</b></td><td style="font-size:12.5px">性能类需求必配容量回归用例模板（0.5w/1w/2w 三档基线）</td><td class="mono" style="font-size:11.5px">TC-ALM-017 闭环</td><td class="mono">${VERSION.code}</td><td style="font-size:12px">全组件 / 容量基线</td><td>2026-11-19</td><td>${S.knowledgeApproved?pill('已发布','green'):pill('待审核','amber')}</td></tr>
      <tr><td><b class="mono" style="font-size:12px">KB-2026-01073</b></td><td style="font-size:12.5px">补丁 cherry-pick 规范（C00 存量）</td><td class="mono" style="font-size:11.5px">INC-2061</td><td class="mono">C00</td><td style="font-size:12px">Northbound / L3-L5</td><td>2026-11-18</td><td>${pill('待审核','amber')}</td></tr>
    </tbody></table>
    <div class="bubble-note" style="margin-top:12px">维护段萃取的知识可回流研发段：<b>KNOW-CAND-001</b> 已被主线 REQ-TH 后续需求引用 1 次——知识不是只进不出，形成闭环。</div>
  </div>`
}
/* ---- 任务追踪 ---- */
function mntTrace(){
  const iss=mntIssue(S.wfIssue||'INC-2063');
  return `<div class="card card-pad" style="margin-bottom:15px"><div class="card-head"><span class="card-title">Trace 概览</span>${pill('执行链路完整','green')}</div>
    <div class="kpi-strip" style="grid-template-columns:repeat(4,1fr);margin-top:12px">
      <div class="lvl-box"><b style="font-family:var(--mono);font-size:12px">${iss.trace}</b><small>Trace ID</small></div>
      <div class="lvl-box"><b>7</b><small>Span 数量</small></div>
      <div class="lvl-box"><b>18.6s</b><small>总耗时（模拟）</small></div>
      <div class="lvl-box"><b>0</b><small>失败节点</small></div>
    </div>
  </div>
  <div class="grid two" style="grid-template-columns:1.4fr 1fr">
    <div class="card card-pad"><div class="card-head"><span class="card-title">执行调用链</span><span class="card-note">点击节点查看输入输出</span></div>
      <div class="event-item"><div class="ev-dot green">${ICO.flow}</div><div class="ev-body"><b>maintenance.workflow.start</b><small>入口事件 · BusinessTask: ${iss.id}</small></div></div>
      <div class="event-item"><div class="ev-dot green">${ICO.doc}</div><div class="ev-body"><b>issue.context.load</b><small>Issue Context Loader · 工单、版本、局点信息装载</small></div></div>
      <div class="event-item"><div class="ev-dot green">${ICO.search}</div><div class="ev-body"><b>case.retrieval.execute</b><small>Skill: maintenance-case-retrieval · MCP: issue-search / dts-search</small></div></div>
      <div class="event-item"><div class="ev-dot green">${ICO.spark}</div><div class="ev-body"><b>root-cause.analysis</b><small>Agent: Maintenance RCA · 日志解析与证据归并</small></div></div>
      <div class="event-item"><div class="ev-dot amber">${ICO.check}</div><div class="ev-body"><b>human.approval.wait</b><small>人工确认节点 · 审批意见已记录</small></div></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.spark}</div><div class="ev-body"><b>knowledge.extract.publish</b><small>Skill: knowledge-extractor · KB-2026-01125</small></div></div>
      <div class="event-item"><div class="ev-dot blue">${ICO.maint}</div><div class="ev-body"><b>deployment-map.attach</b><small>MCP: product-asset-map · 方案挂载完成</small></div></div>
    </div>
    <div class="right-stack">
      <div class="card card-pad"><div class="card-head"><span class="card-title">Span 详情</span>${pill('示例节点','blue')}</div>
        <div class="detail-box" style="margin-top:11px"><div class="db-row"><small>Span Name</small><span class="mono" style="font-size:11.5px">case.retrieval.execute</span></div><div class="db-row"><small>输入</small><span style="font-size:11.5px;line-height:1.7">issue_id: ${iss.id}<br>product_version: ${iss.ver}<br>component: ${iss.comp}<br>query_mode: hybrid</span></div><div class="db-row"><small>输出</small><span style="font-size:11.5px;line-height:1.7">online_issue_hits: 2<br>dts_hits: 4<br>top_similarity: 0.96<br>evidence_refs: WI-2025-09318, DTS-2025-44182</span></div><div class="db-row"><small>调用工具</small><span>${pill('issue-search MCP','purple')} ${pill('dts-search MCP','purple')}</span></div></div>
      </div>
      <div class="card card-pad"><div class="card-head"><span class="card-title">操作审计日志</span></div>
        <table class="tbl"><thead><tr><th>时间</th><th>操作者</th><th>操作</th></tr></thead><tbody>
          <tr><td class="mono" style="font-size:11px">14:32:08</td><td style="font-size:12px">张慷</td><td style="font-size:12px">启动维护工作流 ${iss.id}</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:09</td><td style="font-size:12px">Maintenance Agent</td><td style="font-size:12px">检索历史案例（WI / DTS）</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:21</td><td style="font-size:12px">张慷</td><td style="font-size:12px">确认根因与处置措施</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:25</td><td style="font-size:12px">Knowledge Extractor</td><td style="font-size:12px">知识抽取与发布 KB-2026-01125</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:27</td><td style="font-size:12px">Asset Map MCP</td><td style="font-size:12px">挂载解决方案至 ${iss.ver} / PolicyResolver</td></tr>
        </tbody></table>
      </div>
    </div>
  </div>`
}

/* ============ 工程面（Harness 七模块） ============ */
function renderHarness(){
  const t=S.harnessTab;
  let body='';
  if(t==='model')body=hnModel();
  else if(t==='workflow')body=hnWorkflow();
  else if(t==='events')body=hnEvents();
  else if(t==='agents')body=hnAgents();
  else if(t==='runs')body=hnRuns();
  else if(t==='policies')body=hnPolicies();
  else body=hnResources();
  return body
}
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
      <table class="tbl"><thead><tr><th>段</th><th>工作流</th><th>阶段</th><th>Gate</th><th>自动化</th></tr></thead><tbody>
        <tr class="clickable" data-action="wf-open" data-def="WF-01"><td><b>设计段</b></td><td class="mono">jdc-skill → if-17</td><td>RR→IR→SR→AR→TR2</td><td><span class="tag amber">SE 审 ×3</span></td><td><span class="tag green">高</span></td></tr>
        <tr class="clickable" data-action="wf-open" data-def="WF-02"><td><b>开发段</b></td><td class="mono">TSDD-GDD-Light</td><td>备料 4 步 + 自主 6 步 + 归档</td><td><span class="tag amber">人 4 · LLM 3</span></td><td><span class="tag green">极高</span></td></tr>
        <tr class="clickable" data-action="wf-open" data-def="WF-03"><td><b>测试段</b></td><td class="mono">cida-regression</td><td>策略→设计→影响→执行→归因→评估</td><td><span class="tag amber">H07 人工</span></td><td><span class="tag green">高</span></td></tr>
        <tr class="clickable" data-action="wf-open" data-def="WF-04"><td><b>维护段</b></td><td class="mono">rmt-online-main</td><td>受理→推荐→定位→确认→萃取→挂载→报告</td><td><span class="tag amber">H09 人工</span></td><td><span class="tag green">中</span></td></tr>
      </tbody></table>
      <div class="harness-note">✎ 洞察：设计段「TR2 实验环节」与测试段「影响分析圈旧」是本版本新接入的两类活动——对应流程约束 PDMC+ REQ-TH-114 与 OBP 质量红线。</div>
    </div>
    <div class="inspector">
      <div class="inspector-card purpose-card"><h5>本视图定位</h5><p>运行总览回答「今天 Agent 作业面整体健康吗」。深入编排/门禁/事件请从左侧模块进入。数据口径：近 24h。</p></div>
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
    <table class="tbl"><thead><tr><th>事件</th><th>触发器</th><th>目标</th><th>幂等</th></tr></thead><tbody>
      <tr><td class="mono">AR_APPROVED</td><td>设计段 if-17 归档完成</td><td>启动开发段备料</td><td><span class="tag green">去重键 arId+rev</span></td></tr>
      <tr><td class="mono">MR_MERGED</td><td>codehub webhook</td><td>拉起服务流水线（MR 合入续接）</td><td><span class="tag green">commit SHA</span></td></tr>
      <tr><td class="mono">REGRESSION_FAILED</td><td>CIDA 回归执行器</td><td>生成缺陷证据包 → H10 决策卡</td><td><span class="tag green">runId+caseId</span></td></tr>
      <tr><td class="mono">KNOW_CANDIDATE</td><td>萃取完成</td><td>H09 审核卡 → 知识库写入</td><td><span class="tag green">候选 ID</span></td></tr>
      <tr><td class="mono">RELEASE_PENDING</td><td>TR 审定 H08</td><td>发布流水线 + 回执监听</td><td><span class="tag green">trId</span></td></tr>
    </tbody></table>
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
    <table class="tbl"><thead><tr><th>Agent</th><th>职责</th><th>工具授权</th><th>护栏</th></tr></thead><tbody>
      <tr><td><b>TSDD Agent</b></td><td>开发段自主循环执行</td><td><span class="tag blue">读代码仓</span> <span class="tag blue">沙箱执行</span> <span class="tag blue">提 MR（不合并）</span></td><td><span class="tag amber">MR 必经人审 · 不碰主干</span></td></tr>
      <tr><td><b>TestAgent</b></td><td>回归执行与证据包</td><td><span class="tag blue">CIDA 触发</span> <span class="tag blue">证据写入</span></td><td><span class="tag amber">归因不落最终根因</span></td></tr>
      <tr><td><b>DesignHarness</b></td><td>设计段 15 子 Skill</td><td><span class="tag blue">知识检索</span> <span class="tag blue">文档仓写</span></td><td><span class="tag amber">交付件必经 SE 审</span></td></tr>
      <tr><td><b>RMT Agent</b></td><td>维护定位与萃取</td><td><span class="tag blue">日志检索</span> <span class="tag blue">环境巡检</span></td><td><span class="tag amber">知识写入必经 H09</span></td></tr>
      <tr><td><b>KnowledgeAgent</b></td><td>知识萃取候选生成</td><td><span class="tag blue">语料读取</span></td><td><span class="tag amber">只写候选区</span></td></tr>
    </tbody></table>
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
      <table class="tbl"><thead><tr><th>Run</th><th>工作流</th><th>步骤</th><th>状态</th></tr></thead><tbody>
        <tr style="background:#fff8f8"><td class="mono">THRESHOLD-RUN-017-A1</td><td>cida-regression</td><td>${S.retestPassed?'A2 · 7/7':'A1 · 6/7'}</td><td><span class="tag red">失败用例 EV-TC017</span></td></tr>
        <tr><td class="mono">tsdd-run-svc-a</td><td>TSDD-GDD-Light</td><td>step-05 自主循环</td><td><span class="tag blue">运行中</span></td></tr>
        <tr><td class="mono">svc-pipeline-2342</td><td>服务流水线</td><td>部署完成 · 冒烟绿</td><td><span class="tag green">完成</span></td></tr>
        <tr><td class="mono">rmt-locate-2063</td><td>rmt-online-main</td><td>04 人工确认</td><td><span class="tag amber">等人工</span></td></tr>
      </tbody></table>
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
    <table class="tbl"><thead><tr><th>门</th><th>点</th><th>类型</th><th>状态</th></tr></thead><tbody>
      <tr><td class="mono">H07</td><td>回归结论审定</td><td><span class="tag amber">人工</span></td><td>${S.regressionApproved?tag('已通过','green'):S.retestPassed?tag('待审定','amber'):tag('未到达','gray')}</td></tr>
      <tr><td class="mono">H08</td><td>TR 整包出口决策</td><td><span class="tag amber">人工</span></td><td>${S.trApproved?tag('已通过','green'):tag('未到达','gray')}</td></tr>
      <tr><td class="mono">H09</td><td>知识候选审核</td><td><span class="tag amber">人工</span></td><td>${S.knowledgeApproved?tag('已通过','green'):tag('未到达','gray')}</td></tr>
      <tr><td class="mono">H10</td><td>缺陷归因确认</td><td><span class="tag amber">人工</span></td><td>${S.diagnosisConfirmed?tag('已通过','green'):tag('待确认','red')}</td></tr>
      <tr><td class="mono">G1-G4</td><td>TSDD 四道确认（计划/用例/调测/归档）</td><td><span class="tag amber">人工</span></td><td>${tag('已通过','green')}</td></tr>
      <tr><td class="mono">LLM×3</td><td>检视/UT/MR 审核门禁</td><td><span class="tag blue">自动</span></td><td>${tag('运行中','blue')}</td></tr>
    </tbody></table>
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
    <table class="tbl"><thead><tr><th>沙箱</th><th>规格</th><th>占用</th><th>状态</th></tr></thead><tbody>
      <tr><td class="mono">sandbox-dev2</td><td>8C16G · JDK21</td><td>tsdd-run-svc-a</td><td><span class="tag blue">运行中</span></td></tr>
      <tr><td class="mono">sandbox-cida-1</td><td>16C32G</td><td>THRESHOLD-RUN-017-A1</td><td><span class="tag red">异常待处理</span></td></tr>
      <tr><td class="mono">sandbox-dev3</td><td>8C16G · JDK21</td><td>—</td><td><span class="tag green">空闲</span></td></tr>
      <tr><td class="mono">sandbox-rmt</td><td>4C8G</td><td>rmt-locate-2063</td><td><span class="tag amber">等人工</span></td></tr>
    </tbody></table>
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

/* ============ 模态层 ============ */
function openModal(html,wide){

  const cls=wide===true?'wide':(typeof wide==='string'?wide:'');
  view.modal=`<div class="modal-backdrop"><div class="modal ${cls}">${html}</div></div>`;
}
function evidenceModal(id){
  const e=EVIDENCE[id];if(!e)return;
  const body=typeof e.body==='function'?e.body():e.body;
  openModal(`
  <div class="modal-head"><div><small>${e.kind} · ${e.src} · ${e.ver}${e.time&&e.time!=='—'?' · '+e.time:''}</small><h3>${e.title}</h3></div>
  <span class="pill blue" style="margin-top:8px"><span class="dot"></span>证据原件 · 可溯源</span>
  <button class="modal-x" data-action="close-modal">✕</button></div>
  <div class="modal-body">${body}</div>
  <div class="modal-foot"><span class="mf-note">证据 ID：${id} · 随决策 H 自动归档，禁止事后编辑</span><button class="btn" data-action="close-modal">关闭</button><button class="btn primary" data-action="close-modal-ok">已阅并确认</button></div>`,true)
}
/* ---- IR 需求分析工作台（复用【设计段】原型三栏 IA：8 步骤条 + 交互分析 + 说明书/SR 分解） ---- */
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
function reqModal(id){
  const r=REQS.find(x=>x.id===id);const b=reqBubble(r);
  openModal(`
  <div class="modal-head"><div><small>需求全景 · ${r.ir}</small><h3>${r.name}</h3>
  ${pill(b.label,b.kind)}</div><button class="modal-x" data-action="close-modal">✕</button></div>
  <div class="modal-body">
    <p style="font-size:13.5px;color:#4c5d7c;line-height:1.75;margin-bottom:16px">${r.story}</p>
    ${r.srs.map(sr=>{const sb=srBubble(sr);return `
    <div class="card card-pad" style="margin-bottom:13px;box-shadow:none"><div class="card-head"><span class="tag-code">${sr.id}</span><span class="card-title">${sr.name}</span>${pill(sb.label,sb.kind)}</div>
    ${sr.ars.map(a=>`<div class="tree-node" data-action="noop" style="margin-bottom:6px"><div class="t-ic">A</div><div class="t-main"><b>${a.id} · ${a.name}</b><small>责任组：${a.own||'—'}</small></div>${tag(arStatus(a.status),a.status==='done'?'green':a.status==='testing'?'blue':a.status==='dev'?'amber':'purple')}</div>`).join('')}
    </div>`}).join('')}
  </div>
  <div class="modal-foot"><span class="mf-note">状态由 AR→SR→需求逐层冒泡上卷</span><button class="btn" data-action="close-modal">关闭</button>${r.id==='REQ-TH'?`<button class="btn primary" data-action="nav-ver">在版本空间查看</button>`:''}</div>`,true)
}

function upgradeChainModal(){
  openModal(`
  <div class="modal-head"><div><small>维护空间 · 逆向闭环全景</small><h3>INC-2061 告警风暴抑制失效 · 升级链全景</h3></div>
  <button class="modal-x" data-action="close-modal">✕</button></div>
  <div class="modal-body">
    <div class="handoff-card" style="box-shadow:none;margin-bottom:16px">
      <div class="hc-head"><b>逆向闭环流：问题 → 定位 → 补丁 → 反哺开发</b>${tag('主线C','red')}</div>
      <div class="handoff-flow"><span class="handoff-node">TAC 升级受理</span><span class="handoff-arrow">→</span><span class="handoff-node">RMT Agent 定位<span class="ho-check">根因已锁定</span></span><span class="handoff-arrow">→</span><span class="handoff-node">补丁构建<span class="ho-check">fix-19a2c6d</span></span><span class="handoff-arrow">→</span><span class="handoff-node">局点验证 48h</span><span class="handoff-arrow">→</span><span class="handoff-node">反向触发开发段回归</span></div>
    </div>
    <div class="grid two" style="grid-template-columns:1fr 1fr">
      <div class="card card-pad" style="box-shadow:none"><div class="card-head"><span class="card-title">问题单全景</span></div>
        <div class="detail-box"><div class="db-row"><small>问题</small><span>INC-2061 告警风暴抑制失效</span></div><div class="db-row"><small>升级来源</small><span>TAC 直接升级（绕过一线）</span></div><div class="db-row"><small>根因</small><span>风暴抑制策略窗口与分片心跳时序冲突（同源 TC-ALM-017 映射路径）</span></div><div class="db-row"><small>补丁通道</small><span>${S.releaseReceipt?'SP02 版本包通道':'cherry-pick 局点通道'}</span></div></div>
      </div>
      <div class="card card-pad" style="box-shadow:none"><div class="card-head"><span class="card-title">反哺开发段（质量回溯）</span></div>
        <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>MR 准确性门禁回查</b><small>同源缺陷历史 MR 已回查，修复责任人已标注</small></div></div>
        <div class="event-item"><div class="ev-dot blue">${ICO.flow}</div><div class="ev-body"><b>开发段回归任务已生成</b><small>策略时序用例 3 条注入下版本回归集</small></div></div>
        <div class="event-item"><div class="ev-dot amber">${ICO.check}</div><div class="ev-body"><b>QA 回溯串联</b><small>缺陷类别纳入哨兵监控（风暴抑制类预警阈值下调）</small></div></div>
      </div>
    </div>
    <div class="bubble-note" style="margin-top:13px">* 48h 内补丁未闭环将自动触发版本回退评估；问题→定位→补丁→回归全链路证据随 EVIDENCE 归档。</div>
  </div>
  <div class="modal-foot"><span class="mf-note">逆向闭环 · 维护反哺研发</span><button class="btn" data-action="close-modal">关闭</button><button class="btn primary" data-action="close-modal-ok">已阅并确认</button></div>`,true)
}

/* ============ 渲染入口 ============ */
function render(){
  if(S.role==='Harness工程师'){
    view.sidebar=harnessSidebarHTML();
    view.topbar=topbarHTML();
    view.page=renderHarness();
  }else{
    view.sidebar=userSidebarHTML();
    view.topbar=topbarHTML();
    const R={home:renderHome,team:renderTeam,ver:renderVer,maint:renderMaint,task:renderTask};
    view.page=(R[S.page]||renderHome)();
  }
}
function closeModalNow() { view.modal = '' }
/* ============ 动作分发 ============ */
const ACTIONS={
  noop(){},
  'nav'(el){S.page=el.dataset.page;S.task=null;render()},
  'nav-maint'(){S.page='maint';S.task=null;S.maintTab='mhome';render()},
  'role'(el){S.role=el.dataset.role;S.page=S.role==='Harness工程师'?'harness':'home';render()},
  'harness-tab'(el){S.harnessTab=el.dataset.tab;render()},
  /* ---- 工作流编排工作台 ---- */
  'wf-pick'(el){S.wfDef=el.dataset.def;S.wfNode='n1';render()},
  'wf-open'(el){S.harnessTab='workflow';S.wfDef=el.dataset.def;S.wfNode='n1';render()},
  'wf-node'(el){S.wfNode=el.dataset.node;render()},
  'wf-noop'(){},
  'wf-save'(){toast('节点配置已保存（草稿）· 发布后生效');},
  'wf-publish'(){const d=wfDef();toast(`${d.name} @ ${d.ver} 已发布 · 新 Run 将使用该版本`);render()},
  'ver-tab'(el){S.verTab=el.dataset.tab;render()},
  'maint-tab'(el){S.maintTab=el.dataset.tab;render()},
  /* ---- 维护空间（工作台 + 七步处理流） ---- */
  'mnt-start-wf'(el){
    const id=el.dataset.issue||el.dataset.task;
    const resume=id===S.wfIssue&&S.wfStep>0;
    if(!resume){S.wfIssue=id;S.wfStep=0;S.wfConfirmed=false}
    S.page='maint';S.maintTab='workflow';S.task=null;
    toast(resume?`恢复 ${id} 处理现场 · 当前第 ${S.wfStep+1}/7 步`:`已启动 ${id} 维护工作流 · 七步处理流就绪`);render()},
  'mnt-wf-next'(el){
    if(S.wfStep===3){
      const chk=el.closest('.card').querySelector('input[type="checkbox"]');
      if(chk&&!chk.checked){toast('请先勾选确认声明');return}
      S.wfConfirmed=true;toast('分析结论已确认，正在生成交付物');
    }else if(S.wfStep===5){toast('知识条目已抽取并发布（KB-2026-01125）');
    }else if(S.wfStep===1){toast('已启动历史网上问题与 DTS 检索');
    }else if(S.wfStep===2){toast('已完成相似案例融合分析');
    }else if(S.wfStep===6){toast('解决方案已挂载到产品版本、组件与特性');}
    if(S.wfStep===4){toast('分析报告已生成，可下载归档')}
    S.wfStep=Math.min(S.wfStep+1,6);render()},
  'mnt-wf-goto'(el){S.wfStep=+el.dataset.step;render()},
  'mnt-wf-done'(){toast('问题处理流程已闭环');S.maintTab='mhome';render()},
  'task-tab'(el){S.taskTab=el.dataset.tab;render()},
  'dseg-pick'(el){S.dseg=+el.dataset.dseg;render()},
  'dvseg-pick'(el){S.dseg=+el.dataset.dseg;render()},
  'open-task'(el){S.task=el.dataset.task;S.page='task';S.taskTab='flow';
    const tk=TASKS[el.dataset.task];
    if(tk.type==='design')S.dseg=0;      /* 设计段默认节点①RR */
    if(tk.type==='dev')S.dseg=4;         /* 开发段默认节点⑤开发实现（自主循环当前位） */
    toast(`进入${tk.seg} · 已定义作业流现场`);render()},
  'open-req'(el){reqModal(el.dataset.req)},
  'ir-workbench'(){irWorkbenchModal()},
  'open-upgrade-chain'(){upgradeChainModal()},
  'view-harness-workflow'(){S.role='Harness工程师';S.harnessTab='workflow';render()},
  'pick-node'(el){S.req=el.dataset.req;S.verTree=true;render()},
  'nav-ver-tree'(){closeModalNow();S.page='ver';S.verTab='reqs';S.verTree=true;S.req='REQ-TH';render()},
  'toggle-group'(el){const g=el.dataset.group;S.teamGroupOpen[g]=!S.teamGroupOpen[g];render()},
  'open-evidence'(el){evidenceModal(el.dataset.ev)},
  'close-modal'(){closeModalNow()},
  'close-modal-bg'(){closeModalNow()},
  'close-modal-ok'(){closeModalNow();toast('已确认 · 记录已归档到决策链')},
  notice(){toast('3 条通知：TC-ALM-017 待归因 · TR 审定待办 · 知识候选待审')},
  /* ---- 状态机推进 ---- */
  'approve-h10'(){S.diagnosisConfirmed=true;toast('H10 归因已确认 · 修复任务已创建并指派 TSDD Agent');render()},
  'deploy-fix'(){S.fixDeployed=true;toast('修复 Run 部署中 · 复用原失败输入自动回测…');render()},
  'pass-retest'(){S.retestPassed=true;toast('回测通过 7/7 · 回归结论待李智勇审定（H07）');render()},
  'approve-h07'(){S.regressionApproved=true;toast('H07 回归结论已审定 · 42/42 通过 · 转向 TR 决策');render()},
  'approve-h08'(){S.trApproved=true;toast('H08 TR 出口已审定 · 发布请求已推送等待回执');render()},
  'publish-success'(){S.releaseReceipt=true;toast('发布回执：SUCCEEDED · 已进入版本包');render()},
  'approve-knowledge'(){S.knowledgeApproved=true;toast('H09 知识候选已入库 · 维护空间可检索命中');render()},
  'toggle-ver-tree'(){S.verTree=!S.verTree;render()},
  'nav-ver'(){closeModalNow();S.page='ver';S.verTab='cockpit';render()},
  reset(){S.diagnosisConfirmed=false;S.fixDeployed=false;S.retestPassed=false;S.regressionApproved=false;S.trApproved=false;S.releaseReceipt=false;S.knowledgeApproved=false;toast('演示已重置为初始态：等待 TC-ALM-017 归因确认');render()}
};


function dispatch(event) {
  if (event.target.classList.contains('modal-backdrop')) return closeModalNow()
  const el = event.target.closest('[data-action]')
  if (el && Object.hasOwn(ACTIONS, el.dataset.action)) ACTIONS[el.dataset.action](el)
}
return { render, dispatch, dispose: () => clearTimeout(toastTimer) }
}
