/* 维护空间：维护工作台、网上问题台账、七步处理流、局点地图、知识沉淀与任务追踪 */
import { ICO } from './icons.js'
import { createMockData } from './mockData.js'
import { pill, tag, demoStrip } from './common.js'

const { VERSION } = createMockData()

export function createMaintenance({ S, toast, openModal }) {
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
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>问题单</th><th>问题摘要</th><th>局点 / 组件</th><th>版本</th><th>负责人</th><th>七步进度</th><th>优先级</th><th>来源</th><th>操作</th></tr></thead><tbody>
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
    </tbody></table></div>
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
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>知识编号</th><th>知识标题</th><th>来源</th><th>适用版本</th><th>关联组件 / 特性</th><th>更新</th><th>状态</th></tr></thead><tbody>
      <tr><td><b class="mono" style="font-size:12px">KB-2026-01125</b></td><td style="font-size:12.5px">阈值下发失败的定位与处置</td><td class="mono" style="font-size:11.5px">INC-2063</td><td class="mono">C00</td><td style="font-size:12px">PolicyResolver / L1-L6</td><td>2026-11-26</td><td>${pill('已发布','green')}</td></tr>
      <tr><td><b class="mono" style="font-size:12px">KB-2026-01098</b></td><td style="font-size:12.5px">流量图渲染降级策略</td><td class="mono" style="font-size:11.5px">Q-8827</td><td class="mono">B10</td><td style="font-size:12px">TrafficChart / L2-L4</td><td>2026-11-22</td><td>${pill('已发布','green')}</td></tr>
      <tr><td><b class="mono" style="font-size:12px">KNOW-CAND-001</b></td><td style="font-size:12.5px">性能类需求必配容量回归用例模板（0.5w/1w/2w 三档基线）</td><td class="mono" style="font-size:11.5px">TC-ALM-017 闭环</td><td class="mono">${VERSION.code}</td><td style="font-size:12px">全组件 / 容量基线</td><td>2026-11-19</td><td>${S.knowledgeApproved?pill('已发布','green'):pill('待审核','amber')}</td></tr>
      <tr><td><b class="mono" style="font-size:12px">KB-2026-01073</b></td><td style="font-size:12.5px">补丁 cherry-pick 规范（C00 存量）</td><td class="mono" style="font-size:11.5px">INC-2061</td><td class="mono">C00</td><td style="font-size:12px">Northbound / L3-L5</td><td>2026-11-18</td><td>${pill('待审核','amber')}</td></tr>
    </tbody></table></div>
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
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>时间</th><th>操作者</th><th>操作</th></tr></thead><tbody>
          <tr><td class="mono" style="font-size:11px">14:32:08</td><td style="font-size:12px">张慷</td><td style="font-size:12px">启动维护工作流 ${iss.id}</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:09</td><td style="font-size:12px">Maintenance Agent</td><td style="font-size:12px">检索历史案例（WI / DTS）</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:21</td><td style="font-size:12px">张慷</td><td style="font-size:12px">确认根因与处置措施</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:25</td><td style="font-size:12px">Knowledge Extractor</td><td style="font-size:12px">知识抽取与发布 KB-2026-01125</td></tr>
          <tr><td class="mono" style="font-size:11px">14:32:27</td><td style="font-size:12px">Asset Map MCP</td><td style="font-size:12px">挂载解决方案至 ${iss.ver} / PolicyResolver</td></tr>
        </tbody></table></div>
      </div>
    </div>
  </div>`
  }

/* 升级链全景弹窗 */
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

  return { renderMaint, upgradeChainModal }
}
