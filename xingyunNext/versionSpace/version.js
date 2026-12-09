/* 版本空间：版本驾驶舱、需求全景、里程碑与交付、质量与知识 */
import { ICO } from './icons.js'
import { createMockData } from './mockData.js'
import { pill, tag, demoStrip } from './common.js'

const { VERSION, REQS } = createMockData()

export function createVersion({ S, openModal, closeModalNow }) {
/* AR 状态冒泡上卷：SR 与需求状态派生 */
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
     note:'网上问题闭环 → 知识萃取回流（阈值下发失败案例已命中知识候选 1 次）',items:[]}
  ];
  function verCockpit(){
    const stateTxt={done:'已完成',doing:'执行中',blocked:'有阻断',todo:'未开始'};
    const stateDot={done:'var(--green)',doing:'var(--blue)',blocked:'var(--red)',todo:'#cdd6e4'};
    return `
  <div class="status-rail">
    ${STAGES.map(st=>`<div class="st-card ${st.state}" ${st.items.length?`data-action="${st.items[0].act}"${st.items[0].task?` data-task="${st.items[0].task}"`:''}`:''}>
      <div class="st-top"><span class="st-state" style="color:${stateDot[st.state]}"><span style="width:7px;height:7px;border-radius:50%;background:${stateDot[st.state]};display:inline-block"></span>${stateTxt[st.state]} / ${st.pct}%</span><span class="st-ar">自主率 ${st.ar}%</span></div>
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
      ${PLAN.milestones.map(m=>{const off=(new Date('2026-'+m.date+'T00:00:00')-new Date('2026-10-13T00:00:00'))/86400000/66*100;return `<div class="j-msline ${m.done?'past':''}" style="left:${off}%" data-label="${m.name}"></div>`}).join('')}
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
    <div class="card card-pad"><div class="card-head"><span class="card-title">本版本流程约束 · 编译态</span></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>PDMC+ / REQ-TH-114</b><small>性能类需求须容量实验归档（TR2 挂接）→ jdc-skill 已编译</small></div></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>Charter §4.2</b><small>MR 合入须过四道门禁（检视/UT/调测/MR 审核）→ TSDD-GDD-Light 已挂载</small></div></div>
      <div class="event-item"><div class="ev-dot purple">${ICO.doc}</div><div class="ev-body"><b>OBP · 质量红线</b><small>SR 粒度整包转测 · 归因人工确认 → cida-regression 已挂载</small></div></div>
    </div>
  </div></div>`
  }
  function verReqs(){
    const hasTree=S.verTree;
    return `<div class="grid ${hasTree?'ver-tree-grid':''}" style="grid-template-columns:${hasTree?'340px 1fr':'1fr'}">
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
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>证据</th><th>层</th><th>来源</th><th>状态</th></tr></thead><tbody>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-TR2"><td><b style="font-size:12.5px">容量实验报告 TR2-EXP-03</b></td><td>${tag('L1','purple')}</td><td class="mono">设计段</td><td>${tag('已归档','green')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-STRATEGY"><td><b style="font-size:12.5px">测试前移包（12 新 + 30 旧）</b></td><td>${tag('L2','blue')}</td><td class="mono">测试段</td><td>${tag('已注入','green')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-TC017"><td><b style="font-size:12.5px">TC-ALM-017 缺陷证据包</b></td><td>${tag('L3','amber')}</td><td class="mono">TestAgent</td><td>${S.retestPassed?tag('已闭环','green'):tag('阻断','red')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-DIFF-FIX"><td><b style="font-size:12.5px">修复 Diff 与 UT 增补</b></td><td>${tag('L3','amber')}</td><td class="mono">codehub MR !2342</td><td>${S.fixDeployed?tag('已合入','green'):tag('待部署','gray')}</td></tr>
      <tr class="clickable" data-action="open-evidence" data-ev="EV-TR"><td><b style="font-size:12.5px">TR 整包（11 项证据索引）</b></td><td>${tag('L4','purple')}</td><td class="mono">交付流水线</td><td>${S.trApproved?tag('已审定','green'):tag('待决策','amber')}</td></tr>
      </tbody></table></div>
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

/* 需求卡弹窗 */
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

  return { renderVer, reqModal, closeModalNow }
}
