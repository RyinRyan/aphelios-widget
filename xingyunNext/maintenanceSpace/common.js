/* 行云Next Widget 公共副本：工具函数、共用演示数据、提示与弹窗。
   五个 widget 目录各放一份（内容完全相同），修改后同步到其余目录。 */
import { createMockData } from './mockData.js'

const { PEOPLE, TONE, VERSION } = createMockData()

/* ============ 工具函数 ============ */
export function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
export function pill(text,kind){return `<span class="pill ${kind}"><span class="dot"></span>${text}</span>`}
export function tag(text,kind){return `<span class="tag ${kind}">${text}</span>`}
export function avatar(pKey,size){
  const p=PEOPLE[pKey]||PEOPLE.xu;const tone=TONE[p.tone]||TONE.gray;
  return `<div class="avatar" style="width:${size||36}px;height:${size||36}px;background:${tone};font-size:${size?Math.round(size*.38):14}px">${p.name[0]}</div>`
}

/* ============ 共用演示数据（样例，非真实集成） ============ */
export const EVENTS=[
 {t:'TestAgent 执行批量导入回归，TC-ALM-017 期望 CRITICAL 实际 null',who:'TestAgent',time:'09:42',kind:'red',ic:'check'},
 {t:'THRESHOLD-RUN-017-A1 结束：6/7 通过，失败用例已生成缺陷证据包',who:'TestAgent',time:'09:44',kind:'red',ic:'check'},
 {t:'AI 归因建议就绪：PolicyResolver 空值路径，等待秦岩确认',who:'TestAgent',time:'09:47',kind:'amber',ic:'spark'},
 {t:'设计段交付件已归档：ir-req-analysis.md → 设计仓 MR !2319 合入',who:'曾观音',time:'昨天 17:20',kind:'purple',ic:'doc'},
 {t:'实验设计 TR2-EXP-03 通过：2w 条容量 26.8s（基线 30s）',who:'曾观音',time:'昨天 15:05',kind:'green',ic:'check'},
 {t:'测试策略前移：测新用例 12 条 + 影响分析圈出回归用例 30 条注入开发自验证',who:'李智勇',time:'昨天 11:30',kind:'blue',ic:'flow'}
];

export const RECENT=[
 {act:'open-task',arg:'T-DES-0109',tone:'purple',ic:'doc',t:'IR-2026-0109 需求分析与设计',s:'设计段 · 交付件已归档'},
 {act:'open-task',arg:'T-DEV-SVC',tone:'green',ic:'flow',t:'AR-2026-0782 规则引擎改造',s:'开发段 · 自主循环中'},
 {act:'open-task',arg:'T-TST-REG',tone:'amber',ic:'check',t:'批量导入性能回归',s:'测试段 · TC-ALM-017 待归因'}
];

/* 页面顶部的演示数据说明条 */
export function demoStrip(){return `<div class="demo-strip"><i>i</i><span>演示数据基于 V100R027C10 真实交付语境构造：<b>IR-2026-0109 告警阈值批量导入（成都联通实验局）</b> 端到端主线，段间衔接（设计交付件交接 / 测试用例前移 / MR 合入续接）全部实景演示。</span></div>`}

/* 证据目录：部分内容随演示状态机变化 */
export function createEvidence(S) {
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
  return EVIDENCE
}

/* ============ 实例级：提示与弹窗（每个组件实例各自持有） ============ */
export function createCommon(S, view) {
  let toastTimer
  function toast(msg) {
    view.toast = msg
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { view.toast = '' }, 2300)
  }

  function openModal(html,wide){

    const cls=wide===true?'wide':(typeof wide==='string'?wide:'');
    view.modal=`<div class="modal-backdrop"><div class="modal ${cls}">${html}</div></div>`;
  }

  function closeModalNow() { view.modal = '' }

  const EVIDENCE = createEvidence(S)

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

  return { toast, openModal, closeModalNow, evidenceModal, EVIDENCE, dispose: () => clearTimeout(toastTimer) }
}
