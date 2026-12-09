/* 我的工作台：指标、按段分组的待办、关键事件与最近作业 */
import { ICO } from './icons.js'
import { tag, EVENTS, RECENT, demoStrip } from './common.js'

export function createHome({ S }) {
  function renderHome(){
    /* 待我决策的阻断项：TC-ALM-017 归因确认前为 1，归因可在测试段作业现场确认 */
    const blocked=!S.diagnosisConfirmed;
    return `
  ${demoStrip()}
  <div class="kpi-strip">
    <div class="kpi"><b>3</b><small>Agent 自主执行中的事项</small></div>
    <div class="kpi"><b style="color:var(--${blocked?'red':'green'})">${blocked?1:0}</b><small>${blocked?'等我决策的阻断项':'等我决策的阻断项 · 当前无'}</small></div>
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

  return { renderHome }
}
