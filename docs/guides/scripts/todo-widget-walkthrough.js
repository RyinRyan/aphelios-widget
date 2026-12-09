// 画布 demo（demo/）的截图走查：重新截取 REQ-005、REQ-006 的交互截图，并截取 REQ-009 的节点进度截图和 REQ-010 的尺寸规格截图。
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
  return JSON.stringify(log);
}
