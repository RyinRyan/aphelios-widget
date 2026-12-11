const items = [
  // workflow 为 Workflow 节点进度的演示样例，state 取值：done 已完成、running 进行中、waiting 等待输入、failed 失败、pending 待执行。
 {type:'FE',id:'FE-2841',name:'智能编排引擎能力升级',desc:'优化智能编排能力，支持多任务并行与资源调度',status:'执行中',agent:'AG-1028',priority:'高',workflow:{name:'软件实现设计',nodes:[{name:'需求理解',state:'done'},{name:'方案设计',state:'done'},{name:'详细设计',state:'running'},{name:'评审确认',state:'pending'},{name:'交付',state:'pending'}]}},
 {type:'MR',id:'MR-1028',name:'服务A核心接口变更',desc:'涉及服务A v2 接口定义调整及兼容性评估',status:'分配中',agent:'AG-1019',priority:'中'},
 {type:'DTS',id:'DTS-0841',name:'多团队协作需求',desc:'评审多团队协作流程与信息触达',status:'待处理',priority:'中'},
 {type:'RR',id:'RR-5672',name:'数据链路策略优化',desc:'完善数据分层策略与链路稳定性',status:'待处理',priority:'低'},
 {type:'US',id:'US-3320',name:'用户体验改进建议',desc:'基于用户反馈的导航与操作体验优化',status:'待输入',agent:'AG-1030',priority:'高',workflow:{name:'软件实现设计',prompt:'请确认本轮改进范围：调整导航结构，还是优化操作路径？',nodes:[{name:'需求分析',state:'done'},{name:'方案设计',state:'done'},{name:'方案确认',state:'waiting'},{name:'改进实施',state:'pending'},{name:'结果验证',state:'pending'}]}},
 {type:'FE',id:'FE-2977',name:'页面性能优化',desc:'分析并优化页面加载与交互性能',status:'待处理',priority:'中'},
 {type:'FE',id:'FE-3021',name:'工作台组件升级',desc:'改进组件的可访问性与兼容性',status:'待处理',priority:'中'},
 {type:'FE',id:'FE-3068',name:'任务详情页面优化',desc:'完善任务详情与状态展示',status:'待处理',priority:'低'},
 {type:'RR',id:'RR-5701',name:'接口稳定性提升',desc:'检查关键接口的可用性与稳定性',status:'待处理',priority:'高'},
 {type:'US',id:'US-3350',name:'用户反馈处理',desc:'整理并处理近期用户反馈',status:'待处理',priority:'中'},
 {type:'DTS',id:'DTS-0852',name:'交付流程优化',desc:'梳理跨团队交付流程',status:'待处理',priority:'中'},
 {type:'DTS',id:'DTS-0860',name:'任务协作需求',desc:'完善协作过程中的消息通知',status:'待处理',priority:'低'}
];
// 部门类别与来源系统；待办仍为本地演示数据。
const departmentSources = {
 '公共产品开发与IT装备部': {RR:'edevops',FE:'edevops',US:'edevops',DTS:'dts',MR:'codehub'},
 'MAE-CN产品部': {RR:'CoreALM',IR:'CoreALM',SR:'CoreALM',US:'CoreALM',DTS:'dts',MR:'codehub'}
};
let demoDepartment='公共产品开发与IT装备部';
function currentDepartment(){return demoDepartment;}
function renderDepartment(){
 const department=currentDepartment(), sources=departmentSources[department];
 $('departmentName').textContent=department||'未识别';
 $('departmentHint').textContent='演示数据';
 const visibleSources = sources ? Object.entries(sources).filter(([type])=>activeType==='全部'||type===activeType) : [];
 $('sourceSystems').textContent=visibleSources.length ? visibleSources.map(([type,source])=>`${type}：${source}`).join('　') : department ? '该部门暂无来源系统配置' : '请提供部门信息或选择演示部门';
}
const maeExtraItems = [
 {type:'SR',id:'SR-1001',name:'服务请求处理',desc:'跟踪并处理服务请求',status:'待处理',priority:'中'},
 {type:'SR',id:'SR-1002',name:'服务需求评估',desc:'评估服务请求并制定处理方案',status:'待处理',priority:'低'}
];
function departmentItems(){
 if(currentDepartment() !== 'MAE-CN产品部') return items;
 return [...items.map(x=>x.type==='FE'?{...x,type:'IR',id:x.id.replace(/^FE-/, 'IR-')}:x), ...maeExtraItems];
}
function countsFor(list){const order=currentDepartment()==='MAE-CN产品部'?['RR','IR','SR','US','DTS','MR']:['RR','FE','US','DTS','MR'];return Object.fromEntries([['全部',list.length],...order.map(type=>[type,list.filter(x=>x.type===type).length])]);}
let selected=new Set([currentDepartment()==='MAE-CN产品部'?'IR-2841':'FE-2841','MR-1028','US-3320']), activeType='全部', page=1, dialogAction=null;
// REQ-010：Widget 尺寸规格（演示配置）。large 通栏 × 1080；medium 720 × 360；small 360 × 360。实际尺寸由 AgentSpace 布局决定。
let widgetSize='large',expanded=false;
function isCompactList(){return widgetSize==='medium'&&!expanded}
const $=id=>document.getElementById(id), statusClass={'执行中':'running','分配中':'review','已完成':'done','失败':'failed','待处理':'','待输入':'waiting'}, statusIcon={'已完成':'✓','分配中':'◷','失败':'⊗','待输入':'✎'};
function statusHTML(status){return `<span class="status ${statusClass[status]||''}">${statusIcon[status]||'ϟ'} ${status}</span>`}
function statusWithParams(item){
 if(!item.agent)return statusHTML(item.status);
 const fields=item.fieldSnapshot;
 const preview=fields===undefined?'无下发参数记录':fields.length?fields.map(f=>`${f.name}：${f.value||'未填写'}`).join('\n'):'本次下发未配置补充字段';
 return `<span class="status-parameter"><button type="button" class="status-trigger" data-params="${escapeHTML(item.id)}" aria-label="${escapeHTML(item.status)}，查看下发参数">${statusHTML(item.status)}</button><span class="status-preview" role="tooltip"><strong>下发参数</strong>${escapeHTML(preview)}<small>点击状态查看完整信息</small></span></span>`;
}
// REQ-009：Workflow 节点进度与“待输入”状态。节点、推进节奏和等待输入均为本地演示模拟；
// 实际进度由 AgentSpace 拉起的 Workflow 执行后经后台任务台账返回，Widget 只负责展示。
const workflowStateLabel={done:'已完成',running:'进行中',waiting:'等待输入',failed:'失败',pending:'待执行'};
function workflowIndex(workflow){return workflow.nodes.findIndex(node=>node.state!=='done')}
function workflowCurrent(item){
  const nodes=item.workflow.nodes,index=workflowIndex(item.workflow);
  return index<0?null:nodes[index];
}
function workflowSummary(item){
  const nodes=item.workflow.nodes,current=workflowCurrent(item);
  if(!current)return `${nodes.length}/${nodes.length} · 全部节点已完成`;
  const position=`${nodes.indexOf(current)+1}/${nodes.length}`;
  return current.state==='waiting'?`等待输入：${current.name}`:current.state==='failed'?`第 ${position} 步失败：${current.name}`:`${position} · ${current.name}`;
}
function workflowCurrentClass(item){const current=workflowCurrent(item);return current?current.state:'done'}
function stepperHTML(workflow,names=false){
  const nodes=workflow.nodes;
  return `<span class="wf${names?' wf-named':''}" role="img" aria-label="${escapeHTML('Workflow 进度：'+nodes.map(node=>`${node.name}（${workflowStateLabel[node.state]}）`).join('，'))}">${nodes.map((node,index)=>{
    const link=index?`<span class="wf-link ${nodes[index-1].state==='done'?'done':nodes[index-1].state==='failed'?'failed':''}"></span>`:'',label=`${node.name}：${workflowStateLabel[node.state]}`;
    return `${link}<span class="wf-node ${node.state}">${names?`<i></i><em title="${escapeHTML(label)}">${escapeHTML(node.name)}</em>`:`<i title="${escapeHTML(label)}"></i>`}</span>`;
  }).join('')}</span>`;
}
function progressTriggerHTML(item){
  const summary=workflowSummary(item),list=item.workflow.nodes.map(node=>`<li class="${node.state}">${escapeHTML(node.name)}<b>${workflowStateLabel[node.state]}</b></li>`).join('');
  return `<span class="wf-parameter"><button type="button" class="wf-trigger" data-progress="${escapeHTML(item.id)}" aria-label="${escapeHTML(`Workflow 进度，${summary}，查看任务详情`)}">${stepperHTML(item.workflow)}<span class="wf-current ${workflowCurrentClass(item)}">${escapeHTML(summary)}</span></button><span class="wf-preview" role="tooltip"><strong>${escapeHTML(item.workflow.name)} · 演示模拟</strong><ul>${list}</ul><small>点击查看任务详情</small></span></span>`;
}
function statusCellHTML(item){return `<div class="status-line">${statusWithParams(item)}</div>`}
// 进度条紧跟在状态之后：宽屏时位于状态右侧并同行，窄屏时位于状态下方。
function rowProgressHTML(item){return item.workflow?`<div class="row-progress">${progressTriggerHTML(item)}</div>`:''}
function rowActionText(item){return item.status==='待处理'?'ϟ 交给 Agent':item.status==='失败'?'重试':item.status==='待输入'?'前往 AgentSpace 处理 ↗':(item.status==='执行中'||item.status==='分配中')?'前往 AgentSpace ↗':'查看结果'}
function rowActionHTML(item){return rowActionText(item).replace('ϟ ','ϟ&nbsp; ')}
// REQ-011：已完成任务的重新执行（针对任务正常结束但 Agent 生成内容不正确的情况）。
// 行内主操作“查看结果”保持不变，在其右侧提供不醒目的刷新图标；失败任务仍使用主按钮“重试”。
function canRedo(item){return item.status==='已完成'&&!!item.agent}
function redoIcon(){return '<svg class="redo-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></g></svg>'}
function rowRedoHTML(item){return `<button type="button" class="row-redo" data-redo="${escapeHTML(item.id)}" aria-label="${escapeHTML(`重新执行 ${item.id}`)}">${redoIcon()}<span class="redo-hint" aria-hidden="true">重新执行</span></button>`}
// 详情中在“任务状态”旁提供带文字的入口，底部的主操作区保持不变。
function detailRedoHTML(item){return `<button type="button" class="detail-redo" aria-label="${escapeHTML(`重新执行 ${item.id}`)}">${redoIcon()}<span>重新执行</span></button>`}
function rowActionCellHTML(item){
  const button=`<button class="row-action ${item.status==='待处理'||item.status==='失败'?'primary':''}" data-action="${item.id}">${rowActionHTML(item)}</button>`;
  return canRedo(item)?`<div class="row-actions">${button}${rowRedoHTML(item)}</div>`:button;
}
function activityRowHTML(item,pastIndex){
  // pastIndex 指向 item.pastRuns 中的历史任务；不传时为该待办最新的一次任务。
  const past=pastIndex===undefined?null:item.pastRuns[pastIndex],view=past?{...item,...past}:item,total=1+(item.pastRuns||[]).length;
  const progress=view.workflow?`<div class="activity-progress">${stepperHTML(view.workflow,true)}<span class="wf-current ${workflowCurrentClass(view)}">${escapeHTML(workflowSummary(view))}</span></div>`:'';
  const runTag=total>1?`<span class="activity-run">第 ${past?pastIndex+1:total} 次</span>`:'';
  // 历史任务只在任务追踪中出现，单独提供“查看结果”，跳转 AgentSpace 中那一次任务的页面。
  const resultLink=past?`<button type="button" class="result-link" data-result-run="${escapeHTML(item.id)}:${pastIndex}">查看结果 ↗</button>`:'';
  return `<div class="activity-row${past?' past':''}" ${past?`data-activity-run="${escapeHTML(item.id)}:${pastIndex}"`:`data-activity-row="${escapeHTML(item.id)}"`}><div class="activity-name"><span class="bolt">ϟ</span>${view.agent} ・ ${item.id} ${item.name}${runTag}${view.plan?`<span class="activity-plan">${escapeHTML(view.plan)} · ${escapeHTML(view.planCode)}</span>`:''}${progress}</div><div class="activity-end">${statusHTML(view.status)}<button class="params-link" ${past?`data-params-run="${escapeHTML(item.id)}:${pastIndex}"`:`data-params="${escapeHTML(item.id)}"`}>查看下发参数</button>${resultLink}</div></div>`;
}
// REQ-011：已完成的任务重新执行后，上一次任务保留在任务追踪中；最新的一次在上，历史任务按时间倒序排列。
function activityRowsHTML(item){return activityRowHTML(item)+(item.pastRuns||[]).map((_,index)=>index).reverse().map(index=>activityRowHTML(item,index)).join('')}
function trackedRuns(){return departmentItems().filter(x=>x.agent).flatMap(x=>[x,...(x.pastRuns||[])])}
function renderLegend(){
  const tracked=trackedRuns(),statuses=[['分配中','#ff8c16'],['执行中','#1856ff'],['待输入','#e5a500'],['失败','#f1244b'],['已完成','#36c94e']];
  $('totalTasks').textContent=tracked.length;
  $('legend').innerHTML=statuses.map(([label,color])=>`<li><i style="--color:${color}"></i>${label}<b>${tracked.filter(x=>x.status===label).length}</b></li>`).join('');
}
function displayIdOf(item){return currentDepartment()==='MAE-CN产品部'&&item.type==='FE'?item.id.replace(/^FE-/,'IR-'):item.id}
function departmentItem(id){return departmentItems().find(x=>x.id===id)}
// 模拟推进时只刷新受影响任务的状态区、追踪行和图例，避免整表重绘打断悬浮预览。
function refreshTask(item){
  const id=displayIdOf(item),view=departmentItem(id);
  if(!view)return;
  const cell=document.querySelector(`[data-status-cell="${id}"]`);
  if(cell){
    cell.innerHTML=statusCellHTML(view);
    cell.parentElement.querySelector(':scope>.row-progress')?.remove();
    if(view.workflow)cell.insertAdjacentHTML('afterend',rowProgressHTML(view));
  }
  const row=document.querySelector(`[data-activity-row="${id}"]`);if(row)row.outerHTML=activityRowHTML(view);
  // 任务进入或离开“已完成”时，行内操作区需要增加或移除“重新执行”图标，此时整体重建该区域。
  let button=document.querySelector(`[data-action="${id}"]`);
  if(button&&canRedo(view)!==button.parentElement.classList.contains('row-actions')){button.outerHTML=rowActionCellHTML(view);button=document.querySelector(`[data-action="${id}"]`)}
  if(button){button.innerHTML=rowActionHTML(view);button.classList.toggle('primary',view.status==='待处理'||view.status==='失败')}
  renderLegend();
  renderWidgetSummary();
  if($('detailDialog').open&&detailItemId===id)renderDetailProgress(view);
}
function filtered(){return departmentItems().filter(x=>(activeType==='全部'||x.type===activeType)&&($('statusFilter').value==='全部'||x.status===$('statusFilter').value)&&($('priorityFilter').value==='全部'||x.priority===$('priorityFilter').value))}
function render(){
 document.querySelector('.count').textContent=departmentItems().length;
 renderDepartment(); document.querySelector('.tabs').innerHTML=Object.entries(countsFor(departmentItems())).map(([type,count])=>`<button class="tab ${type} ${activeType===type?'active':''}" data-type="${type}" aria-pressed="${activeType===type}">${type} ${count}</button>`).join('');
 const compact=isCompactList(),pageSize=compact?Infinity:5,list=filtered(),pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(page,pages);
 $('rows').innerHTML=list.slice((page-1)*pageSize,page*pageSize).map(x=>`<div class="row"><input type="checkbox" aria-label="选择 ${x.id}" data-select="${x.id}" ${selected.has(x.id)?'checked':''}><span class="tag ${x.type}">${x.type}</span><div class="item-summary"><button class="item-detail-trigger" data-detail="${x.id}" aria-label="查看 ${x.id} 详情"><span class="item-name">${x.id}&nbsp; ${x.name}</span><span class="detail-hint">详情 ⓘ</span></button><div class="item-desc">${x.desc}</div><div class="detail-preview" role="tooltip"><span>需求编号 <b>${x.id}</b></span><span>需求标题 <b>${x.name}</b></span><span>需求描述 <b>${x.desc}</b></span><small>点击标题查看完整详情</small></div><div class="item-source">来源：${departmentSources[currentDepartment()]?.[x.type] || '暂无配置'} ${sourceEntry(x)}${x.plan ? ' · 执行方案：'+escapeHTML(x.plan) : ''}</div></div><div class="status-cell" data-status-cell="${x.id}">${statusCellHTML(x)}</div>${rowProgressHTML(x)}<div class="agent-id">${x.agent?escapeHTML(x.agent)+' ↗':''}</div>${rowActionCellHTML(x)}<button class="more" data-more="${x.id}" aria-label="${x.id} 更多操作">•••</button></div>`).join('')||'<div class="empty">没有符合条件的待办</div>';
 $('selectedCount').textContent=`已选 ${selected.size} 项`; $('pageInfo').textContent=`${page} / ${pages}`; $('prev').disabled=page===1;$('next').disabled=page===pages;
 renderLegend();
 renderWidgetSummary();
 $('activityRows').innerHTML=departmentItems().filter(x=>x.agent).map(activityRowsHTML).join('')||'<div class="empty">暂无 Agent 任务</div>';
}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),3000)}
function modal(title,content,action,confirm='确认'){$('dialogTitle').textContent=title;$('dialogContent').textContent=content;$('confirmDialog').textContent=confirm;dialogAction=action;$('dialog').showModal()}
// 工作台提供空间标识；演示以单个模拟空间代替实际上下文。
const demoSpaceId='demo-space';
// 演示以当前 Widget 使用的部门配置模拟空间可用对象；实际由 Host 空间配置提供。
function currentSpaceObjectTypes(){return Object.keys(departmentSources[currentDepartment()]||{});}
const customPlans=[];
function plansFor(type){return customPlans.filter(p=>p.spaceId===demoSpaceId&&p.type===type&&p.enabled);}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let editingPlanId=null, draftFields=[];
function renderFields(){ $('fieldList').innerHTML=draftFields.map((f,i)=>`<div class="field-card" data-field="${i}"><div class="field-grid"><label>字段名称<input data-prop="name" value="${escapeHTML(f.name)}" ${f.preset?'readonly':''}></label><label>英文标识<input data-prop="key" value="${escapeHTML(f.key)}" ${f.locked||f.preset?'readonly':''} placeholder="例如 issue_context"></label><label>字段类型<select data-prop="type" ${f.preset?'disabled':''}><option value="text" ${f.type==='text'?'selected':''}>单行文本</option><option value="textarea" ${f.type==='textarea'?'selected':''}>多行文本</option><option value="select" ${f.type==='select'?'selected':''}>单选下拉框</option></select></label><label class="field-check"><input type="checkbox" data-prop="required" ${f.required?'checked':''}> 必填</label>${f.type==='select'?`<label class="field-wide">下拉选项（每行一个）<textarea data-prop="options">${escapeHTML((f.options||[]).join('\n'))}</textarea></label>`:''}</div><button type="button" data-remove-field="${i}">移除字段</button></div>`).join('')||'<p class="field-empty">尚未添加字段，下发时不会显示补充信息。</p>'; }
$('addField').onclick=()=>{draftFields.push({name:'',key:'',type:'text',required:false,options:[]});renderFields()};
$('fieldList').addEventListener('input',e=>{const card=e.target.closest('[data-field]');if(!card||!e.target.dataset.prop)return;const f=draftFields[Number(card.dataset.field)],prop=e.target.dataset.prop;f[prop]=prop==='required'?e.target.checked:prop==='options'?e.target.value.split('\n'):e.target.value});
$('fieldList').addEventListener('change',e=>{if(e.target.dataset.prop==='type')renderFields()});
$('fieldList').addEventListener('click',e=>{if(e.target.dataset.removeField!==undefined){draftFields.splice(Number(e.target.dataset.removeField),1);renderFields()}});
function renderDispatchFields(values=[]){const fields=selectedPlan?.fields||[];$('dispatchFields').innerHTML=fields.length?`<h3>补充信息</h3><p>根据所选方案填写；未标记必填的字段可留空。</p>${fields.map((f,i)=>{const value=values.find(v=>v.key===f.key)?.value||'';return `<label>${escapeHTML(f.name)} ${f.required?'<b class="required">必填</b>':'<small>选填</small>'}${f.type==='select'?`<select data-input-field="${i}"><option value="">请选择</option>${f.options.map(o=>`<option value="${escapeHTML(o)}" ${o===value?'selected':''}>${escapeHTML(o)}</option>`).join('')}</select>`:f.type==='textarea'?`<textarea data-input-field="${i}">${escapeHTML(value)}</textarea>`:`<input data-input-field="${i}" type="text" value="${escapeHTML(value)}" ${f.preset==='log'?'placeholder="填写目标 Host 可访问的路径"':''}>`}</label>`}).join('')}<p id="dispatchError" class="config-error" role="alert"></p>`:'';}

let pendingCandidates=[], selectedPlan=null, availablePlans=[];
// Agent 任务编号在演示中依次递增，重新执行会生成新的编号。
let nextAgentSeq=1040;
function completeDispatch(candidates, plan, values=[]){
 const redo=candidates.length>0&&candidates.every(canRedo);
 candidates.forEach((x,i)=>{
  const original=items.find(item=>item.id===(x.type==='IR'?x.id.replace(/^IR-/, 'FE-'):x.id))||x;
  // REQ-011：重新执行已完成的任务时，上一次任务归档到 pastRuns，继续显示在任务追踪中。
  if(canRedo(original))(original.pastRuns=original.pastRuns||[]).push({agent:original.agent,plan:original.plan,planCode:original.planCode,fieldSnapshot:original.fieldSnapshot,status:'已完成',workflow:original.workflow?JSON.parse(JSON.stringify(original.workflow)):null});
  original.status='分配中';original.agent=`AG-${nextAgentSeq++}`;original.plan=plan?.name||'';original.planCode=plan?.code||'';original.fieldSnapshot=JSON.parse(JSON.stringify(values));startWorkflowSimulation(original,plan,3000+i*1500)});
 render();toast(`已模拟${redo?'重新执行':'派发'} ${candidates.length} 项任务${plan?' · '+plan.name:''}，Workflow 进度为演示模拟`);
}
// 演示用 Workflow 模板：名称带 * 的节点会模拟“等待输入”。仅用于展示进度形态，不代表 AgentSpace 中的真实流程。
const demoWorkflows={US:['需求分析','方案设计','详细设计','评审归档'],FE:['需求理解','方案设计','编码实现','测试验证','交付'],IR:['需求理解','方案设计','编码实现','测试验证','交付'],DTS:['信息收集','问题定位','方案确认*','修复验证','结果汇报'],MR:['变更分析','影响评估','评审','合并验证'],RR:['请求受理','分析处理','结果反馈'],SR:['请求受理','分析处理','结果反馈']};
function workflowTemplateFor(item,plan){
  const names=demoWorkflows[item.type]||['接收任务','分析处理','结果输出'];
  return {name:plan?plan.name:`${item.type} 通用处理流程`,prompt:'请确认当前结论并补充后续执行所需的信息。',nodes:names.map(name=>({name:name.replace('*',''),state:'pending',input:name.includes('*')}))};
}
function scheduleTask(item,fn,delay){(item.simTimers=item.simTimers||[]).push(setTimeout(fn,delay))}
function stopWorkflowSimulation(item){(item.simTimers||[]).forEach(clearTimeout);item.simTimers=[]}
// 模拟推进：分配中 → 执行中（节点逐个推进，遇到输入节点时进入待输入）→ 已完成。
function startWorkflowSimulation(item,plan,delay){
  stopWorkflowSimulation(item);item.workflow=null;
  scheduleTask(item,()=>{
    item.status='执行中';item.workflow=workflowTemplateFor(item,plan);runWorkflowNode(item);
  },delay);
}
function runWorkflowNode(item){
  const node=workflowCurrent(item);
  if(!node){item.status='已完成';refreshTask(item);return}
  const finish=()=>{node.state='done';runWorkflowNode(item)};
  node.state='running';
  if(node.input){item.status='待输入';node.state='waiting';refreshTask(item);scheduleTask(item,()=>{item.status='执行中';node.state='running';refreshTask(item);scheduleTask(item,finish,4000)},9000)}
  else{refreshTask(item);scheduleTask(item,finish,4000)}
}
function dispatch(ids){
 // REQ-011：已完成的任务与待处理、失败一样可以再次下发，即“重新执行”。
 const candidates=departmentItems().filter(x=>ids.includes(x.id)&&(x.status==='待处理'||x.status==='失败'||canRedo(x)));
 if(!candidates.length){toast('所选待办中没有可派发的任务');return}
 const types=[...new Set(candidates.map(x=>x.type))];
 const hasConfiguredPlans=candidates.some(x=>plansFor(x.type).length);
 if(types.length>1&&hasConfiguredPlans){toast('所选项目没有共同执行方案，请按类别分别下发');return}
 availablePlans=types.length===1?plansFor(types[0]):[];
 const redo=candidates.every(canRedo),previous=previousDispatch(candidates);
 if(availablePlans.length){
  pendingCandidates=candidates;
  // 再次下发时默认带入上次的执行方案和填写值；上次方案已停用或删除、或各项之间不一致时不预选。
  selectedPlan=previous?availablePlans.find(p=>p.code===previous.planCode)||null:null;
  $('planObject').textContent=candidates.length===1?`${candidates[0].id}  ${candidates[0].name}`:'已选择的 '+types[0]+' 待办';
  $('planCount').textContent=`${candidates.length} 项`;
  $('planOptions').innerHTML=availablePlans.map(p=>`<label class="plan-option"><input type="radio" name="executionPlan" value="${escapeHTML(p.id)}" ${selectedPlan?.id===p.id?'checked':''}><span><strong>${escapeHTML(p.name)}${p.role?`<span class="plan-role">${escapeHTML(p.role)} 常用</span>`:''}</strong><span class="plan-desc">${escapeHTML(p.desc)}</span><span class="plan-target">executionPlan：${escapeHTML(p.code)}</span></span></label>`).join('');
  $('planRerunNote').hidden=!candidates.some(canRedo);
  $('submitPlan').disabled=!selectedPlan;renderDispatchFields(selectedPlan&&previous?previous.values:[]);$('planDialog').showModal();return;
 }
 // 走到这里表示当前没有启用的方案；如果上一次执行使用过方案，需要说明本次不会指定执行方案。
 const unavailable=[...new Set(candidates.filter(x=>canRedo(x)&&x.plan).map(x=>x.plan))];
 modal(redo?'重新执行':'交给 Agent',(redo?`将 ${candidates.length} 项已完成的任务重新交给 Agent 执行？上一次的结果会保留，本次会生成新的 Agent 任务。`:`将 ${candidates.length} 项待办交给 Agent 执行？`)+(unavailable.length?`上一次使用的执行方案“${unavailable.join('”“')}”当前未启用，本次不会指定执行方案。`:'')+`这是本地演示，不会连接实际服务。`,()=>completeDispatch(candidates,null),redo?'确认重新执行':'确认派发');
}
// 各项上次使用的方案和填写值完全一致时返回这份记录，用于再次下发时默认带入；没有下发过或不一致时返回 null。
function previousDispatch(candidates){
 const first=candidates[0],snapshot=item=>JSON.stringify((item.fieldSnapshot||[]).map(f=>[f.key,f.value]));
 return first.planCode&&candidates.every(x=>x.planCode===first.planCode&&snapshot(x)===snapshot(first))?{planCode:first.planCode,values:first.fieldSnapshot||[]}:null;
}
$('planOptions').addEventListener('change',e=>{selectedPlan=availablePlans.find(p=>p.id===e.target.value);$('submitPlan').disabled=!selectedPlan;renderDispatchFields()});
$('closePlan').onclick=()=>$('planDialog').close();$('cancelPlan').onclick=()=>$('planDialog').close();
$('submitPlan').onclick=()=>{if(!selectedPlan)return;const fields=selectedPlan.fields||[],inputs=[...$('dispatchFields').querySelectorAll('[data-input-field]')],values=fields.map((f,i)=>({...f,value:inputs[i].value.trim()}));if(values.some(f=>f.required&&!f.value)){$('dispatchError').textContent='请填写所有必填字段。';return}completeDispatch(pendingCandidates,selectedPlan,values);$('planDialog').close()};

function resetConfigForm(){
 editingPlanId=null;draftFields=[];renderFields();$('configType').innerHTML=currentSpaceObjectTypes().map(type=>`<option value="${type}">${type}</option>`).join('');$('configForm').reset();$('configType').disabled=false;$('configCode').disabled=false;
 $('configFormTitle').textContent='创建执行方案';$('saveConfig').textContent='创建方案';$('cancelEdit').hidden=true;$('configError').textContent='';
}
function renderConfigList(){
 const plans=customPlans.filter(p=>p.spaceId===demoSpaceId);
 $('configList').innerHTML=plans.length?plans.map(p=>`<div class="config-plan"><div><strong>${escapeHTML(p.name)}</strong><span>${escapeHTML(p.type)} · ${escapeHTML(p.code)} · ${p.enabled?'已启用':'已停用'}</span><small>${escapeHTML(p.desc)}</small></div><div class="config-plan-actions"><button type="button" data-edit-plan="${p.id}">编辑</button><button type="button" data-toggle-plan="${p.id}">${p.enabled?'停用':'启用'}</button><button type="button" data-delete-plan="${p.id}">删除</button></div></div>`).join(''):'<p class="config-empty">当前空间尚无执行方案</p>';
}
$('configurePlans').onclick=()=>{
 $('configType').innerHTML=currentSpaceObjectTypes().map(type=>`<option value="${type}">${type}</option>`).join('');
 resetConfigForm();if(activeType!=='全部') $('configType').value=activeType;renderConfigList();$('configDialog').showModal();
};
$('closeConfig').onclick=()=>$('configDialog').close();$('cancelEdit').onclick=resetConfigForm;
$('configList').onclick=e=>{
 const button=e.target.closest('[data-edit-plan],[data-toggle-plan],[data-delete-plan]');if(!button)return;
 const plan=customPlans.find(p=>p.id===(button.dataset.editPlan||button.dataset.togglePlan||button.dataset.deletePlan));if(!plan)return;
 if(button.dataset.editPlan){editingPlanId=plan.id;draftFields=JSON.parse(JSON.stringify(plan.fields||[])).map(f=>({...f,locked:true}));renderFields();if(![...$('configType').options].some(o=>o.value===plan.type)){const option=new Option(plan.type+'（当前不可新建）',plan.type);$('configType').add(option)}$('configType').value=plan.type;$('configType').disabled=true;$('configName').value=plan.name;$('configCode').value=plan.code;$('configCode').disabled=true;$('configDescription').value=plan.desc;$('configRole').value=plan.role;$('configFormTitle').textContent='编辑执行方案';$('saveConfig').textContent='保存修改';$('cancelEdit').hidden=false;$('configError').textContent='';return}
 if(button.dataset.togglePlan){plan.enabled=!plan.enabled;renderConfigList();return}
 if(window.confirm(`确定删除执行方案“${plan.name}”？已创建任务的方案信息会保留。`)){customPlans.splice(customPlans.indexOf(plan),1);if(editingPlanId===plan.id)resetConfigForm();renderConfigList()}
};
$('configForm').onsubmit=e=>{
 e.preventDefault();const type=$('configType').value,name=$('configName').value.trim(),code=$('configCode').value.trim(),desc=$('configDescription').value.trim(),role=$('configRole').value.trim();
 if(!editingPlanId&&!currentSpaceObjectTypes().includes(type)){$('configError').textContent='请选择当前空间使用的对象类别。';return}
 if(!type||!name||!code||!desc||!role){$('configError').textContent='请填写所有方案信息。';return}
 if(!/^[A-Za-z0-9_]+$/.test(code)){$('configError').textContent='英文名称只能包含英文字母、数字和下划线。';return}
 if(customPlans.some(p=>p.spaceId===demoSpaceId&&p.type===type&&p.code===code&&p.id!==editingPlanId)){$('configError').textContent='当前空间的该类别已存在相同英文名称。';return}
 for(const f of draftFields){f.name=f.name.trim();f.key=f.key.trim();f.options=(f.options||[]).map(x=>x.trim()).filter(Boolean);if(!f.name||!/^[A-Za-z][A-Za-z0-9_]*$/.test(f.key)||f.type==='select'&&(!f.options.length||new Set(f.options).size!==f.options.length)){$('configError').textContent='请填写字段名称、英文标识（字母开头，仅含字母数字和下划线）及不重复的下拉选项。';return}}
 if(new Set(draftFields.map(f=>f.key)).size!==draftFields.length){$('configError').textContent='同一方案内字段英文标识不能重复。';return}
 const fields=JSON.parse(JSON.stringify(draftFields));
 const existing=customPlans.find(p=>p.id===editingPlanId);
 if(existing){existing.name=name;existing.desc=desc;existing.role=role;existing.fields=fields}else customPlans.push({id:'custom-'+Date.now()+'-'+customPlans.length,spaceId:demoSpaceId,type,name,code,desc,role,fields,enabled:true});
 resetConfigForm();renderConfigList();toast(existing?'方案已更新':'方案已创建');
};
function sourceUrlFor(item){
 try {const url=new URL(item.sourceUrl);return ['https:','http:'].includes(url.protocol)?url.href:null;} catch {return null;}
}
function showParams(item){
 $('paramsObject').textContent=`${item.agent} · ${item.id} ${item.name}`;
 const values=item.fieldSnapshot;
 $('paramsBody').innerHTML=values===undefined?'<div class="params-empty">无下发参数记录</div>':values.length?`<div class="params-caption">本次下发的字段和值</div><dl>${values.map(f=>`<div class="params-row"><dt>${escapeHTML(f.name)}<small>${escapeHTML(f.key)}</small></dt><dd>${f.value?escapeHTML(f.value):'<span class="params-muted">未填写</span>'}</dd></div>`).join('')}</dl>`:'<div class="params-empty">本次下发未配置补充字段</div>';
 $('paramsDialog').showModal();
}
$('closeParams').onclick=()=>$('paramsDialog').close();$('doneParams').onclick=()=>$('paramsDialog').close();
$('activityRows').addEventListener('click',e=>{
 const button=e.target.closest('[data-params],[data-params-run],[data-result-run]');if(!button)return;
 const [id,index]=String(button.dataset.params||button.dataset.paramsRun||button.dataset.resultRun).split(':'),item=departmentItems().find(x=>x.id===id);
 if(button.dataset.resultRun){if(item)openAgentTask({...item,...item.pastRuns[Number(index)]});return}
 // 历史任务行查看的是那一次任务自己的下发参数。
 const run=index===undefined?item:item&&{...item,...item.pastRuns[Number(index)]};
 if(run)showParams(run);
});
function openAgentTask(item){
 const url=sourceUrlFor({sourceUrl:item.detailUrl});
 if(!url){toast('AgentSpace 任务地址尚未提供，当前为本地演示');return}
 window.open(url,'_blank','noopener,noreferrer');
}
function sourceEntry(item){
 const url=sourceUrlFor(item);
 return url?`<a class="source-entry" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="在原系统打开 ${escapeHTML(item.id)}">前往原系统 ↗</a>`:'<span class="source-unconfigured" title="原系统对象地址尚未配置">原系统地址未配置</span>';
}
let detailItemId=null;
function currentDetailItem(){return departmentItem(detailItemId)}
// 详情中的状态、节点进度和待输入提示；任务状态变化时由 refreshTask 同步刷新。
function renderDetailProgress(item){
  const box=$('detailProgress'),workflow=item.workflow,waiting=item.status==='待输入';
  $('detailStatus').innerHTML=statusHTML(item.status)+(canRedo(item)?detailRedoHTML(item):'');
  $('detailAction').textContent=rowActionText(item);
  box.hidden=!item.agent;
  if(!item.agent)return;
  $('detailWorkflowName').textContent=workflow?workflow.name:'';
  $('detailStepper').innerHTML=workflow?stepperHTML(workflow,true):`<span class="progress-empty">${item.status==='分配中'?'Agent 尚未拉起 Workflow，启动后在此显示节点进度。':'无 Workflow 进度记录'}</span>`;
  $('detailProgressText').textContent=workflow?workflowSummary(item):'';
  $('detailWfLegend').hidden=!workflow;
  $('detailInputNotice').hidden=!waiting;
  if(waiting)$('detailInputPrompt').textContent=workflow?.prompt||'Workflow 需要你补充输入后才能继续。';
}
function showItemDetail(item){
 $('detailTitle').textContent=item.id+' · '+item.name;
 $('detailId').textContent=item.id;
 $('detailName').textContent=item.name;
 $('detailDescription').textContent=item.desc || '暂无描述';
 $('detailSource').textContent=departmentSources[currentDepartment()]?.[item.type] || '暂无配置';
 detailItemId=item.id;
 $('detailParams').hidden=!item.agent;$('detailParams').onclick=()=>{ $('detailDialog').close();showParams(item) };
 // REQ-011：详情中的“重新执行”位于“任务状态”旁（见 renderDetailProgress），底部操作区保持不变。
 $('detailAction').textContent=rowActionText(item);
 $('detailAction').onclick=()=>{
  $('detailDialog').close();
  const current=currentDetailItem()||item;if(current.status==='待处理'||current.status==='失败') dispatch([current.id]);
  else openAgentTask(current);
 };
 let sourceUrl=null;
 sourceUrl=sourceUrlFor(item);
 $('sourceLink').hidden=!sourceUrl;$('sourceUnavailable').hidden=!!sourceUrl;
 if(sourceUrl) $('sourceLink').href=sourceUrl; else $('sourceLink').removeAttribute('href');
 renderDetailProgress(item);$('detailDialog').showModal();
}
$('closeDetail').onclick=()=>$('detailDialog').close();$('doneDetail').onclick=()=>$('detailDialog').close();
$('detailStatus').addEventListener('click',e=>{if(!e.target.closest('.detail-redo'))return;const current=currentDetailItem();if(current&&canRedo(current)){$('detailDialog').close();dispatch([current.id])}});
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(b){activeType=b.dataset.type;page=1;render()}});
$('rows').addEventListener('change',e=>{if(e.target.dataset.select){e.target.checked?selected.add(e.target.dataset.select):selected.delete(e.target.dataset.select);render()}});
$('rows').addEventListener('click',e=>{const b=e.target.closest('[data-action],[data-more],[data-detail],[data-params],[data-progress],[data-redo]');if(!b)return;const x=departmentItems().find(i=>i.id===(b.dataset.action||b.dataset.more||b.dataset.detail||b.dataset.params||b.dataset.progress||b.dataset.redo));if(b.dataset.params){showParams(x);return}if(b.dataset.more||b.dataset.detail||b.dataset.progress){showItemDetail(x);return}if(b.dataset.redo){if(canRedo(x))dispatch([x.id]);return}if(x.status==='待处理'||x.status==='失败')dispatch([x.id]);else openAgentTask(x)});
$('demoDepartment').onchange=e=>{demoDepartment=e.target.value;activeType='全部';page=1;selected.clear();render()};
$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};$('batch').onclick=()=>dispatch([...selected]);$('filterButton').onclick=()=>{$('filterBar').hidden=!$('filterBar').hidden};['statusFilter','priorityFilter'].forEach(id=>$(id).onchange=()=>{page=1;render()});$('resetFilters').onclick=()=>{$('statusFilter').value='全部';$('priorityFilter').value='全部';page=1;render()};$('settingsButton').onclick=()=>toast(isCompactList()?'当前为紧凑列表，点击“完整视图”查看全部信息':'当前显示完整待办信息');$('moreButton').onclick=()=>toast('本页面使用本地演示数据');$('agentSpace').onclick=openAgentSpace;$('closeDialog').onclick=()=>$('dialog').close();$('cancelDialog').onclick=()=>$('dialog').close();$('confirmDialog').onclick=()=>{if(dialogAction)dialogAction();$('dialog').close()};
// REQ-010：尺寸切换与完整视图。小规格的统计和入口渲染在 widgetSummary 中；完整视图把同一个 Widget 移入弹层，保留全部操作。
function openAgentSpace(){modal('AgentSpace','此入口用于跳转 AgentSpace。当前为离线演示，尚未配置实际地址。',null,'关闭')}
const widgetStatuses=[['待处理','#5b6590'],['分配中','#ff8c16'],['执行中','#1856ff'],['待输入','#e5a500'],['失败','#f1244b'],['已完成','#36c94e']];
function renderWidgetSummary(){
  const box=$('widgetSummary'),list=departmentItems(),count=status=>list.filter(x=>x.status===status).length;
  box.hidden=!(widgetSize==='small'&&!expanded);
  box.innerHTML=`<ul class="stat-grid" aria-label="按任务状态统计">${widgetStatuses.map(([status,color])=>`<li class="stat ${count(status)&&(status==='待输入'||status==='失败')?'attention':''}"><i style="--color:${color}"></i><span>${status}</span><strong>${count(status)}</strong></li>`).join('')}</ul><div class="widget-actions"><button type="button" class="primary" data-expand>查看全部待办</button><button type="button" class="widget-link" data-agentspace>前往 AgentSpace ↗</button></div><p class="widget-note">按任务状态统计 · 演示模拟</p>`;
}
const widgetSizeLabels={large:'大规格，通栏 × 1080',medium:'中规格，720 × 360',small:'小规格，360 × 360'};
function applyWidgetSize(){
  $('widgetFrame').dataset.size=widgetSize;$('widgetSize').value=widgetSize;
  $('widgetFrame').setAttribute('aria-label','我的待办 Widget，'+widgetSizeLabels[widgetSize]);
  // 当前尺寸写入地址栏参数，便于刷新后保持和分享；失败时忽略。
  try{const params=new URLSearchParams(location.search);params.set('size',widgetSize);history.replaceState(null,'',location.pathname+'?'+params)}catch{}
  $('widgetFrame').scrollTop=0;$('rows').scrollTop=0;page=1;render();
}
function openExpanded(){
  if(expanded)return;
  expanded=true;
  $('expandHost').appendChild($('widget'));$('widgetFrame').dataset.expanded='true';
  render();$('expandDialog').showModal();$('closeExpand').focus();
}
function closeExpanded(){if($('expandDialog').open)$('expandDialog').close()}
$('widgetSize').onchange=e=>{widgetSize=e.target.value;applyWidgetSize()};
$('expandButton').onclick=openExpanded;
$('widgetSummary').addEventListener('click',e=>{if(e.target.closest('[data-expand]'))openExpanded();else if(e.target.closest('[data-agentspace]'))openAgentSpace()});
$('closeExpand').onclick=closeExpanded;
$('expandDialog').addEventListener('close',()=>{expanded=false;delete $('widgetFrame').dataset.expanded;$('widgetFrame').insertBefore($('widget'),$('widgetFrame').firstChild);render();(widgetSize==='small'?$('widgetSummary').querySelector('[data-expand]'):$('expandButton'))?.focus()});
// 点击弹层外的遮罩关闭完整视图。
$('expandDialog').addEventListener('click',e=>{if(e.target===$('expandDialog'))closeExpanded()});
const requestedSize=new URLSearchParams(location.search).get('size');
widgetSize=['large','medium','small'].includes(requestedSize)?requestedSize:'large';
applyWidgetSize();render();
