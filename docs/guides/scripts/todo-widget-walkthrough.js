// 画布 demo（demo/）的截图走查：重新截取 REQ-005、REQ-006 的交互截图，并截取 REQ-009 的节点进度截图、REQ-010 的尺寸规格截图和 REQ-011 的重新执行截图。
// 用法（仓库根目录；先启动 python -m http.server 8000 --bind 127.0.0.1 --directory demo）：
//   playwright-cli open http://127.0.0.1:8000/
//   playwright-cli run-code --filename docs/guides/scripts/todo-widget-walkthrough.js --raw
// 截图按相对路径写入 assets/screenshots/，返回每一步的状态检查结果。
// 选择器、演示数据和模拟节奏对应 REQ-009（2026-12-09）时的页面结构，页面调整后需同步修改。
// REQ-009 的 before-home-1440.jpg 是改动前的页面，无法由本脚本生成。
async (page) => {
  const url = 'http://127.0.0.1:8000/';
  const shotDir = 'assets/screenshots/';
  const log = {};
  // 截图前把闪烁动画定格在亮起状态，避免截到变暗的一帧。
  const freeze = () => page.evaluate(() => document.getAnimations().forEach(animation => { animation.currentTime = 0; animation.pause(); }));
  const shot = async (file, { fullPage = false, target = null } = {}) => {
    await freeze();
    const options = { path: shotDir + file, type: 'jpeg', quality: 88 };
    if (target) await page.locator(target).screenshot(options);
    else await page.screenshot({ ...options, fullPage });
  };
  const calm = () => page.waitForFunction(() => !document.getElementById('toast').classList.contains('show'), null, { timeout: 6000 }).then(() => page.waitForTimeout(300));
  const overflow = () => page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  // 列表中状态与进度条的位置：宽屏（≥1201px）状态在前、进度条在其右侧并同行，各行等高且各列对齐；其余宽度进度条在状态下方。
  const layout = () => page.evaluate(() => {
    const box = element => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height }; };
    const rows = [...document.querySelectorAll('#rows .row')];
    const row = rows.find(entry => entry.querySelector('[data-status-cell="FE-2841"]'));
    const progress = box(row.querySelector('.row-progress'));
    const status = box(row.querySelector('.status-cell'));
    return {
      afterStatus: progress.left >= status.right - 0.5 && progress.top < status.bottom && progress.bottom > status.top,
      belowStatus: progress.top >= status.bottom - 0.5,
      rowHeight: Math.round(box(row).height),
      statusToProgress: Math.round(progress.left - status.right),
      rowHeights: [...new Set(rows.map(entry => Math.round(box(entry).height)))],
      agentStarts: [...new Set(rows.map(entry => Math.round(box(entry.querySelector('.agent-id')).left)))]
    };
  });

  // 一、REQ-005：响应式首页、部门首页、执行方案管理、筛选、详情与下发
  await page.goto(url);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await shot('CL-005/desktop.jpg', { fullPage: true });
  await page.setViewportSize({ width: 790, height: 900 });
  await shot('CL-005/medium.jpg', { fullPage: true });
  await page.setViewportSize({ width: 390, height: 800 });
  await shot('CL-005/mobile.jpg', { fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await shot('CL-006/01-equipment.jpg', { fullPage: true });
  await page.selectOption('#demoDepartment', 'MAE-CN产品部');
  await page.waitForTimeout(150);
  await shot('CL-006/02-cn.jpg', { fullPage: true });
  await page.click('#configurePlans');
  await page.selectOption('#configType', 'US');
  await page.fill('#configName', '软件实现设计');
  await page.fill('#configCode', 'software_design');
  await page.fill('#configRole', 'MDE');
  await page.fill('#configDescription', '分析 US 需求，生成软件实现设计文档。');
  await page.waitForTimeout(200);
  await shot('CL-006/03-create-plan.jpg', { fullPage: true });
  await page.click('#saveConfig');
  await page.waitForTimeout(200);
  await shot('CL-006/04-plan-list.jpg', { fullPage: true });
  await page.click('#closeConfig');
  await calm();
  await page.click('.tab[data-type="US"]');
  await page.waitForTimeout(150);
  await shot('CL-006/05-us-filter.jpg');
  await page.click('[data-detail="US-3350"]');
  await page.waitForTimeout(250);
  await shot('CL-006/06-detail.jpg');
  await page.click('#closeDetail');
  await page.click('[data-action="US-3350"]');
  await page.locator('input[name="executionPlan"]').check();
  await page.waitForTimeout(200);
  await shot('CL-006/07-select-plan.jpg');
  await page.click('#submitPlan');
  await page.waitForTimeout(700);
  await shot('CL-006/08-dispatched.jpg');
  await page.click('#configurePlans');
  await page.locator('[data-edit-plan]').first().click();
  await page.waitForTimeout(3800);
  await shot('CL-006/09-edit-plan.jpg');
  await page.click('#cancelEdit');
  await page.locator('[data-toggle-plan]').first().click();
  await page.waitForTimeout(200);
  await shot('CL-006/10-disabled-plan.jpg');
  log.req005 = await page.evaluate(() => ({ plans: customPlans.map(plan => `${plan.name}/${plan.code}/${plan.enabled ? '启用' : '停用'}`), us3350: items.find(item => item.id === 'US-3350').status, tracked: $('totalTasks').textContent, configError: $('configError').textContent }));

  // 二、REQ-006：自定义字段、填写下发参数、参数预览与详情
  await page.goto(url);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.selectOption('#demoDepartment', 'MAE-CN产品部');
  await page.click('#configurePlans');
  await page.selectOption('#configType', 'DTS');
  await page.fill('#configName', 'DTS 问题分析');
  await page.fill('#configCode', 'dts_analysis');
  await page.fill('#configRole', 'SWE');
  await page.fill('#configDescription', '分析 DTS 问题');
  await page.click('#addField');
  await page.fill('[data-field="0"] [data-prop="name"]', '业务领域');
  await page.fill('[data-field="0"] [data-prop="key"]', 'business_domain');
  await page.selectOption('[data-field="0"] [data-prop="type"]', 'select');
  await page.fill('[data-field="0"] [data-prop="options"]', '网络\n平台');
  await page.locator('#fieldList').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await shot('REQ-006/config.jpg');
  await page.click('#addField');
  await page.fill('[data-field="1"] [data-prop="name"]', '本地日志路径');
  await page.fill('[data-field="1"] [data-prop="key"]', 'local_log_path');
  await page.click('#addField');
  await page.fill('[data-field="2"] [data-prop="name"]', '代码仓库地址');
  await page.fill('[data-field="2"] [data-prop="key"]', 'repository_url');
  await page.click('#saveConfig');
  const planFields = await page.evaluate(() => customPlans.map(plan => plan.fields.map(field => field.key).join('+')));
  await page.click('#closeConfig');
  await calm();
  await page.click('[data-action="DTS-0841"]');
  await page.locator('input[name="executionPlan"]').check();
  await page.selectOption('[data-input-field="0"]', '网络');
  await page.fill('[data-input-field="1"]', 'C:\\logs');
  await page.fill('[data-input-field="2"]', 'https://example.com/repo');
  await page.waitForTimeout(200);
  await shot('REQ-006/dispatch.jpg');
  await page.click('#submitPlan');
  await page.waitForTimeout(3700);
  await page.locator('[data-status-cell="DTS-0841"] .status-trigger').hover();
  await page.waitForTimeout(250);
  await shot('REQ-006/todo-entry.jpg');
  await page.locator('[data-status-cell="DTS-0841"] .status-trigger').click();
  await page.waitForTimeout(250);
  await shot('REQ-006/parameters.jpg');
  await page.click('#doneParams');
  await page.locator('.panel.tracking').scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
  await shot('REQ-006/tracking-entry.jpg', { target: '.panel.tracking' });
  await page.click('#activityRows [data-params="DTS-0841"]');
  await page.waitForTimeout(250);
  await shot('REQ-006/tracking-parameters.jpg');
  await page.click('#doneParams');
  log.req006 = { planFields };

  // 三、REQ-009：节点进度、待输入、下发后的推进、失败节点与响应式
  await page.goto(url);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await shot('REQ-009/home-1440.jpg', { fullPage: true });
  const wideLayout = { 1440: await layout() };
  await page.setViewportSize({ width: 1201, height: 1000 });
  await shot('REQ-009/home-1201.jpg', { fullPage: true });
  wideLayout[1201] = await layout();
  const overflow1201 = await overflow();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator('[data-progress="FE-2841"]').hover();
  await page.waitForTimeout(250);
  await shot('REQ-009/progress-hover-1440.jpg');
  await page.mouse.move(5, 5);
  await page.locator('[data-progress="FE-2841"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-009/detail-running-1440.jpg');
  await page.click('#closeDetail');
  await page.locator('[data-progress="US-3320"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-009/detail-waiting-1440.jpg');
  await page.click('#closeDetail');
  await page.click('#filterButton');
  await page.selectOption('#statusFilter', '待输入');
  await page.waitForTimeout(200);
  await shot('REQ-009/filter-waiting-1440.jpg');
  await page.selectOption('#statusFilter', '全部');
  await page.click('#filterButton');
  const progress = () => page.evaluate(() => document.querySelector('[data-status-cell="DTS-0841"]').innerText.replace(/\s+/g, ' ') + ' | ' + document.querySelector('[data-action="DTS-0841"]').textContent);
  await page.click('[data-action="DTS-0841"]');
  await page.click('#confirmDialog');
  await page.waitForTimeout(5200);
  const running = await progress();
  await shot('REQ-009/dispatch-running-1440.jpg', { fullPage: true });
  await page.waitForTimeout(6600);
  const waiting = await progress();
  await shot('REQ-009/dispatch-waiting-1440.jpg', { fullPage: true });
  await page.waitForTimeout(21500);
  const done = await progress();
  await shot('REQ-009/dispatch-done-1440.jpg', { fullPage: true });
  await page.setViewportSize({ width: 790, height: 900 });
  await shot('REQ-009/home-790.jpg', { fullPage: true });
  // 大规格的画框高度固定，较窄画布上任务追踪位于画框的可滚动区域内，单独截取。
  await shot('REQ-009/tracking-790.jpg', { target: '.panel.tracking' });
  const overflow790 = await overflow();
  const narrowLayout = { 790: await layout() };
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('REQ-009/home-390.jpg', { fullPage: true });
  await shot('REQ-009/tracking-390.jpg', { target: '.panel.tracking' });
  const overflow390 = await overflow();
  narrowLayout[390] = await layout();
  await page.locator('[data-progress="US-3320"]').click();
  await page.waitForTimeout(250);
  await page.evaluate(() => { $('detailDialog').scrollTop = 99999; });
  await page.waitForTimeout(200);
  await shot('REQ-009/detail-waiting-390.jpg');
  await page.click('#closeDetail');
  // 演示数据没有失败任务：把样例任务切换为失败态，用于截取失败节点的显示效果。
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => { const item = items.find(entry => entry.id === 'FE-2841'); item.status = '失败'; item.workflow.nodes[2].state = 'failed'; render(); });
  await page.waitForTimeout(200);
  await shot('REQ-009/failed-list-1440.jpg', { fullPage: true });
  await page.locator('[data-progress="FE-2841"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-009/failed-detail-1440.jpg');
  await page.click('#closeDetail');
  // 四、REQ-010：Widget 尺寸规格。大规格即默认视图（见 REQ-009/home-1440.jpg）；中、小规格通过 ?size= 打开。
  const frameSize = () => page.evaluate(() => { const frame = $('widgetFrame').getBoundingClientRect(); return `${Math.round(frame.width)}x${Math.round(frame.height)}`; });
  await page.goto(url + '?size=medium');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await shot('REQ-010/medium-1440.jpg');
  await shot('REQ-010/medium-frame.jpg', { target: '#widgetFrame' });
  const mediumFrame = await frameSize();
  await page.goto(url + '?size=small');
  await page.waitForTimeout(150);
  await shot('REQ-010/small-frame.jpg', { target: '#widgetFrame' });
  const smallStats = await page.evaluate(() => [...document.querySelectorAll('#widgetSummary .stat')].map(li => `${li.querySelector('span').textContent} ${li.querySelector('strong').textContent}`).join('，'));
  await page.locator('#widgetSummary [data-expand]').click();
  await page.waitForTimeout(250);
  await shot('REQ-010/expanded-1440.jpg');
  const expanded = await page.evaluate(() => ({ open: $('expandDialog').open, rows: document.querySelectorAll('#rows .row').length }));
  await page.locator('#closeExpand').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await shot('REQ-010/small-390.jpg', { target: '#widgetFrame' });
  const smallFrame390 = await frameSize();
  await page.selectOption('#widgetSize', 'medium');
  await page.waitForTimeout(200);
  await shot('REQ-010/medium-390.jpg', { target: '#widgetFrame' });
  const mediumFrame390 = await frameSize();
  const overflow390size = await overflow();
  log.req010 = { mediumFrame, smallStats, expanded, smallFrame390, mediumFrame390, overflow390size };
  log.req009 = { running, waiting, done, wideLayout, narrowLayout, overflow790, overflow390, overflow1201 };
  // 五、REQ-011：已完成任务的重新执行。初始数据没有已完成的任务，按真实流程下发 DTS-0841 并等待完成（约 33 秒）。
  const redoState = () => page.evaluate(() => {
    const item = items.find(entry => entry.id === 'DTS-0841');
    return { status: item.status, agent: item.agent, past: (item.pastRuns || []).map(run => `${run.agent}/${run.status}`), total: $('totalTasks').textContent, legend: [...document.querySelectorAll('#legend li')].map(li => li.textContent).join('，'), ordinals: [...document.querySelectorAll('#activityRows .activity-row')].filter(row => /第 \d+ 次/.test(row.innerText)).length, runs: [...document.querySelectorAll('#activityRows .activity-row')].filter(row => row.textContent.includes('DTS-0841')).map(row => row.innerText.replace(/\s+/g, ' ').slice(0, 70)) };
  });
  const waitCompleted = () => page.waitForFunction(() => items.find(item => item.id === 'DTS-0841').status === '已完成', null, { timeout: 60000 });
  // 图标检查：页面没有横向溢出，图标在行内可以点击，并且不与“查看结果”和“更多”按钮重叠。
  const redoCheck = () => page.evaluate(() => {
    const redo = document.querySelector('[data-redo="DTS-0841"]');
    redo.closest('.row').scrollIntoView({ block: 'nearest' });
    const row = redo.closest('.row'), r = redo.getBoundingClientRect();
    const overlaps = element => { const b = element.getBoundingClientRect(); return b.width > 0 && r.right > b.left + 0.5 && r.left < b.right - 0.5 && r.bottom > b.top + 0.5 && r.top < b.bottom - 0.5; };
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, overlaps: overlaps(row.querySelector('.more')) || overlaps(row.querySelector('.row-action')), hit: hit === redo || redo.contains(hit) };
  });
  const redoSweep = async widths => {
    const problems = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForTimeout(40);
      const result = await redoCheck();
      if (result.overflow || result.overlaps || !result.hit) problems.push({ width, ...result });
    }
    return { count: widths.length, problems };
  };
  await page.goto(url);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.click('[data-action="DTS-0841"]');
  await page.click('#confirmDialog');
  await waitCompleted();
  await calm();
  await page.mouse.move(5, 5);
  await shot('REQ-011/done-list-1440.jpg', { fullPage: true });
  await page.locator('[data-redo="DTS-0841"]').hover();
  await page.waitForTimeout(250);
  await shot('REQ-011/redo-hover-1440.jpg');
  await page.mouse.move(5, 5);
  await page.locator('[data-detail="DTS-0841"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-011/detail-done-1440.jpg');
  // 详情中的“重新执行”：关闭详情后弹出确认框；取消后任务保持“已完成”。
  await page.click('#detailStatus .detail-redo');
  await page.waitForTimeout(250);
  const detailRedo = await page.evaluate(() => ({ detailOpen: $('detailDialog').open, dialogOpen: $('dialog').open, title: $('dialogTitle').textContent }));
  await page.click('#cancelDialog');
  await page.waitForTimeout(150);
  const statusAfterCancel = await page.evaluate(() => items.find(item => item.id === 'DTS-0841').status);
  await page.mouse.move(5, 5);
  await page.setViewportSize({ width: 790, height: 900 });
  await page.waitForTimeout(200);
  await page.mouse.move(5, 5);
  await shot('REQ-011/done-790.jpg', { target: '.panel.todo' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await shot('REQ-011/done-390.jpg', { target: '.panel.todo' });
  await page.locator('[data-progress="DTS-0841"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-011/detail-done-390.jpg');
  await page.click('#closeDetail');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.selectOption('#widgetSize', 'medium');
  await page.waitForTimeout(200);
  await shot('REQ-011/medium-1440.jpg', { target: '#widgetFrame' });
  // 完整视图：小规格打开完整视图后，图标同样可以点击并弹出确认框。
  await page.selectOption('#widgetSize', 'small');
  await page.waitForTimeout(150);
  await page.locator('#widgetSummary [data-expand]').click();
  await page.waitForTimeout(250);
  await page.locator('#expandDialog [data-redo="DTS-0841"]').click();
  await page.waitForTimeout(250);
  const expandedRedo = await page.evaluate(() => ({ expandedOpen: $('expandDialog').open, dialogOpen: $('dialog').open, title: $('dialogTitle').textContent }));
  await page.click('#cancelDialog');
  await page.locator('#closeExpand').click();
  await page.selectOption('#widgetSize', 'large');
  await page.waitForTimeout(150);
  // 键盘：从“查看结果”按 Tab 聚焦到图标时显示提示，回车打开确认框。
  await page.locator('[data-action="DTS-0841"]').focus();
  await page.keyboard.press('Tab');
  const keyboardRedo = await page.evaluate(() => { const redo = document.activeElement; return { isRedo: redo.matches('[data-redo="DTS-0841"]'), focusVisible: redo.matches(':focus-visible'), hintShown: getComputedStyle(redo.querySelector('.redo-hint')).display !== 'none', label: redo.getAttribute('aria-label') }; });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  const keyboardDialog = await page.evaluate(() => ({ open: $('dialog').open, title: $('dialogTitle').textContent }));
  await page.keyboard.press('Escape');
  const sweepMedium = await redoSweep(Array.from({ length: 25 }, (_, index) => 320 + index * 80));
  await page.selectOption('#widgetSize', 'large');
  const sweepLarge = await redoSweep(Array.from({ length: 41 }, (_, index) => 320 + index * 40));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(150);
  // 行内图标重新执行：确认后生成新的 Agent 任务，任务追踪保留上一次任务。
  await page.locator('[data-redo="DTS-0841"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-011/redo-confirm-1440.jpg');
  const redoConfirm = await page.evaluate(() => ({ title: $('dialogTitle').textContent, content: $('dialogContent').textContent, button: $('confirmDialog').textContent }));
  await page.click('#confirmDialog');
  await calm();
  await page.mouse.move(5, 5);
  await shot('REQ-011/redo-after-1440.jpg', { fullPage: true });
  const redoAfter = await redoState();
  await page.locator('.panel.tracking').scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
  await shot('REQ-011/tracking-history-1440.jpg', { target: '.panel.tracking' });
  // 重新执行后：状态筛选“已完成”不再包含该待办，小规格统计由“已完成”计入“执行中”。
  await page.click('#filterButton');
  await page.selectOption('#statusFilter', '已完成');
  const filterDone = await page.evaluate(() => [...document.querySelectorAll('#rows .row')].map(row => row.querySelector('[data-action]').dataset.action));
  await page.selectOption('#statusFilter', '全部');
  await page.click('#filterButton');
  await page.selectOption('#widgetSize', 'small');
  await page.waitForTimeout(150);
  const redoSmallStats = await page.evaluate(() => [...document.querySelectorAll('#widgetSummary .stat')].map(li => `${li.querySelector('span').textContent} ${li.querySelector('strong').textContent}`).join('，'));
  await page.selectOption('#widgetSize', 'large');
  await page.waitForTimeout(150);
  // 批量：已完成的 DTS-0841 与待处理的 RR-5672 一起下发。
  await waitCompleted();
  await calm();
  await page.locator('[data-select="RR-5672"]').check();
  await page.locator('[data-select="DTS-0841"]').check();
  await page.click('#batch');
  await page.waitForTimeout(250);
  await page.click('#confirmDialog');
  await calm();
  await page.mouse.move(5, 5);
  await shot('REQ-011/batch-after-1440.jpg', { target: '.panel.todo' });
  const batchAfter = await redoState();
  const rr5672 = await page.evaluate(() => items.find(item => item.id === 'RR-5672').status);
  // 有启用的执行方案：默认带入上次的方案和填写值（MAE-CN 的 DTS）。
  await page.goto(url);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.selectOption('#demoDepartment', 'MAE-CN产品部');
  await page.click('#configurePlans');
  await page.selectOption('#configType', 'DTS');
  await page.fill('#configName', 'DTS 问题分析');
  await page.fill('#configCode', 'dts_analysis');
  await page.fill('#configRole', 'SWE');
  await page.fill('#configDescription', '分析 DTS 问题');
  await page.click('#addField');
  await page.fill('[data-field="0"] [data-prop="name"]', '业务领域');
  await page.fill('[data-field="0"] [data-prop="key"]', 'business_domain');
  await page.selectOption('[data-field="0"] [data-prop="type"]', 'select');
  await page.fill('[data-field="0"] [data-prop="options"]', '网络\n平台');
  await page.click('#addField');
  await page.fill('[data-field="1"] [data-prop="name"]', '本地日志路径');
  await page.fill('[data-field="1"] [data-prop="key"]', 'local_log_path');
  await page.click('#addField');
  await page.fill('[data-field="2"] [data-prop="name"]', '代码仓库地址');
  await page.fill('[data-field="2"] [data-prop="key"]', 'repository_url');
  await page.click('#saveConfig');
  await page.click('#closeConfig');
  await calm();
  await page.click('[data-action="DTS-0841"]');
  await page.locator('input[name="executionPlan"]').check();
  await page.selectOption('[data-input-field="0"]', '网络');
  await page.fill('[data-input-field="1"]', 'C:\\logs');
  await page.fill('[data-input-field="2"]', 'https://example.com/repo');
  await page.click('#submitPlan');
  await waitCompleted();
  await calm();
  await page.locator('[data-redo="DTS-0841"]').click();
  await page.waitForTimeout(250);
  await shot('REQ-011/plan-dialog-1440.jpg');
  // 重新执行与首次下发一致：不默认选中上次的方案，选中方案后字段也是空的。
  const planDialog = await page.evaluate(() => ({ checked: !!document.querySelector('input[name="executionPlan"]:checked'), submitDisabled: $('submitPlan').disabled, noteHidden: $('planRerunNote').hidden, fieldCount: document.querySelectorAll('[data-input-field]').length }));
  await page.locator('input[name="executionPlan"]').check();
  const planFieldsEmpty = await page.evaluate(() => [...document.querySelectorAll('[data-input-field]')].map(input => input.value));
  await page.selectOption('[data-input-field="0"]', '网络');
  await page.fill('[data-input-field="1"]', 'D:\\logs\\retry');
  await page.fill('[data-input-field="2"]', 'https://example.com/repo');
  await page.waitForTimeout(200);
  await shot('REQ-011/plan-filled-1440.jpg');
  // 重新填写后确认；历史任务行查看的是上一次的填写值。
  await page.click('#submitPlan');
  await calm();
  await page.locator('.panel.tracking').scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
  await shot('REQ-011/tracking-plan-1440.jpg', { target: '.panel.tracking' });
  await page.click('#activityRows [data-params-run="DTS-0841:0"]');
  await page.waitForTimeout(250);
  await shot('REQ-011/past-params-1440.jpg');
  const pastParams = await page.evaluate(() => $('paramsBody').innerText.replace(/\s+/g, ' '));
  await page.click('#doneParams');
  // 待办列表中的“查看下发参数”显示最新一次任务的填写值。
  await page.locator('#rows [data-params="DTS-0841"]').click();
  await page.waitForTimeout(250);
  const latestParams = await page.evaluate(() => $('paramsBody').innerText.replace(/\s+/g, ' '));
  await page.click('#doneParams');
  // 上一次使用的执行方案当前未启用，且没有其他启用的方案：确认框中说明本次不会指定执行方案。
  await page.evaluate(() => { const item = items.find(entry => entry.id === 'DTS-0841'); item.status = '已完成'; customPlans[0].enabled = false; render(); });
  await page.locator('[data-redo="DTS-0841"]').click();
  await page.waitForTimeout(250);
  const unavailablePlan = await page.evaluate(() => ({ open: $('dialog').open, title: $('dialogTitle').textContent, content: $('dialogContent').textContent }));
  await page.click('#cancelDialog');
  // 失败任务的重试保持原有表现：不保留历史任务行。
  await page.evaluate(() => { const item = items.find(entry => entry.id === 'FE-2841'); item.status = '失败'; render(); });
  const rowsBeforeRetry = await page.evaluate(() => document.querySelectorAll('#activityRows .activity-row').length);
  await page.click('[data-action="IR-2841"]');
  await page.waitForTimeout(250);
  const failedRetry = await page.evaluate(() => ({ title: $('dialogTitle').textContent, content: $('dialogContent').textContent }));
  await page.click('#cancelDialog');
  log.req011 = { redoConfirm, redoAfter, filterDone, redoSmallStats, batchAfter, rr5672, sweepLarge, sweepMedium, expandedRedo, keyboardRedo, keyboardDialog, detailRedo, statusAfterCancel, planDialog, planFieldsEmpty, pastParams, latestParams, unavailablePlan, failedRetry, rowsBeforeRetry };
  return JSON.stringify(log);
}
