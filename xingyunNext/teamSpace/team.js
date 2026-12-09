/* 团队空间：四段交付地图、段间移交与阻塞落人 */
import { ICO } from './icons.js'
import { createMockData } from './mockData.js'
import { avatar, pill, tag, EVENTS, RECENT, demoStrip } from './common.js'

const { PEOPLE } = createMockData()

export function createTeam({ S }) {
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

  return { renderTeam }
}
