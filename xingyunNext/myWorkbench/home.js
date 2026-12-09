/* 我的工作台：待我决策的阻断项、按段分组的待办、关键事件与最近作业 */
import { ICO } from './icons.js'
import { pill, tag, EVENTS, RECENT, demoStrip } from './common.js'

export function createHome({ S }) {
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
      {show:!S.diagnosisConfirmed||(S.diagnosisConfirmed&&!S.regressionApproved),txt:'INC-2063 阈值下发失败 · RMT 定位中',act:'open-task',task:'T-MNT-ONL'}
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
