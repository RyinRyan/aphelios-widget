// Playwright CLI 走查脚本：真实点击走查 + 逐步截图 + 布局检测（page 由 playwright-cli run-code 注入）
// 行云Next 五个 Widget 的 Playwright 走查脚本（配合本机 playwright-cli 的 run-code 使用）。
// 用法：先在五个 Widget 目录各启动 npm run dev（端口 5181–5185），在仓库根目录执行
//   playwright-cli open http://127.0.0.1:5181/
//   playwright-cli run-code --filename docs/guides/scripts/xingyun-next-walkthrough.js --raw
// 脚本用真实点击依次走查五个 Widget 的主要交互，在 1440×900、790×900、390×844 三种视口下截图，
// 并对每一步做布局检测（内容被裁切、页面横向滚动、文字截断、可点击元素互相遮挡、弹窗超出容器），
// 最后返回每一步结果的 JSON；控制台报错会附带在对应步骤上。端口与目录见 docs/guides/playwright-cli.md。
async (page) => {
  /* 截图输出目录：相对路径以启动 playwright-cli 时所在目录为基准 */
  const OUT = 'assets/screenshots/xingyun-next-walkthrough/';
  if (!page.__xyHook) {
    page.__xyHook = true
    page.__xyErrors = []
    page.on('console', m => { if (m.type() === 'error') page.__xyErrors.push(m.text().slice(0, 200)) })
    page.on('pageerror', e => page.__xyErrors.push('pageerror: ' + String(e).slice(0, 200)))
  }
  const audit = () => {
    const host = document.querySelector('#preview > div')
    const root = host && host.shadowRoot
    if (!root || !root.querySelector('.workbench')) return { fatal: 'widget 未渲染' }
    const wb = root.querySelector('.workbench')
    const W = wb.getBoundingClientRect(), H = host.getBoundingClientRect()
    const modal = root.querySelector('.modal')
    const pw = root.querySelector('.page-wrap')
    const scope = modal || pw
    const cs = el => getComputedStyle(el)
    const desc = el => {
      let s = el.tagName.toLowerCase()
      if (typeof el.className === 'string' && el.className.trim()) s += '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
      const t = (el.childElementCount === 0 ? (el.textContent || '') : '').trim().replace(/\s+/g, ' ').slice(0, 18)
      return s + (t ? '「' + t + '」' : '')
    }
    const visible = el => { const s = cs(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    const clipOf = el => { let p = el.parentElement; while (p && p !== scope) { if (cs(p).overflowX !== 'visible') return p; p = p.parentElement } return scope }
    const out = { size: [Math.round(W.width), Math.round(W.height)], fill: Math.abs(W.width - H.width) < 1 && Math.abs(W.height - H.height) < 1, clipped: [], hScroll: pw.scrollWidth > pw.clientWidth + 1, docHScroll: document.documentElement.scrollWidth > window.innerWidth + 1, textClip: [], ellipsis: 0, overlap: [], small: [], tiny: 0, pageH: pw.scrollHeight }
    if (modal) { const m = modal.getBoundingClientRect(); out.modalIn = m.right <= W.right + 1 && m.left >= W.left - 1 && m.bottom <= W.bottom + 1 && m.top >= W.top - 1 }
    const clickables = []
    for (const el of scope.querySelectorAll('*')) {
      if (!(el instanceof HTMLElement) || el.closest('.toast')) continue
      if (!visible(el)) continue
      const r = el.getBoundingClientRect()
      const a = clipOf(el); const ar = a.getBoundingClientRect()
      const scrollable = a !== scope && a.scrollWidth > a.clientWidth + 1
      if (!scrollable && (r.right > ar.right + 1 || r.left < ar.left - 1) && out.clipped.length < 8) out.clipped.push(desc(el) + ' 超' + Math.round(Math.max(r.right - ar.right, ar.left - r.left)) + 'px')
      const s = cs(el)
      if (s.display !== 'inline' && el.childElementCount === 0 && (el.textContent || '').trim()) {
        if (s.overflowX === 'hidden' && el.scrollWidth > el.clientWidth + 2) { if (s.textOverflow === 'ellipsis') out.ellipsis++; else if (out.textClip.length < 8) out.textClip.push(desc(el)) }
        if (s.overflowY === 'hidden' && el.scrollHeight > el.clientHeight + 3 && out.textClip.length < 8) out.textClip.push(desc(el) + ' 纵向')
      }
      if (parseFloat(s.fontSize) < 10 && el.childElementCount === 0 && (el.textContent || '').trim()) out.tiny++
      if (el.hasAttribute('data-action') || el.tagName === 'BUTTON' || el.tagName === 'INPUT' || el.tagName === 'SELECT') {
        clickables.push(el)
        if (W.width < 500 && Math.min(r.width, r.height) < 24 && out.small.length < 6) out.small.push(desc(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height))
      }
    }
    for (let i = 0; i < clickables.length; i++) for (let j = i + 1; j < clickables.length; j++) {
      if (clickables[i].contains(clickables[j]) || clickables[j].contains(clickables[i])) continue
      const A = clickables[i].getBoundingClientRect(), B = clickables[j].getBoundingClientRect()
      const ix = Math.min(A.right, B.right) - Math.max(A.left, B.left), iy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top)
      if (ix > 2 && iy > 2 && out.overlap.length < 6) out.overlap.push(desc(clickables[i]) + ' × ' + desc(clickables[j]))
    }
    return out
  }
  const A = 'http://127.0.0.1:5181/', T = 'http://127.0.0.1:5182/', V = 'http://127.0.0.1:5183/', M = 'http://127.0.0.1:5184/', H = 'http://127.0.0.1:5185/'
  const W = 1440, H9 = 900, M7 = 790, P = 390, PH = 844
  const steps = [
    /* ---- 我的工作台 ---- */
    { name: 'wb-home-1440', w: W, h: H9, url: A, shot: 'wb-home-1440' },
    { name: 'wb-home-790', w: M7, h: H9, shot: 'wb-home-790' },
    { name: 'wb-home-390', w: P, h: PH, shot: 'wb-home-390' },
    { name: 'wb-home-bottom-1440', w: W, h: H9, do: [['scrollBottom']], shot: 'wb-home-bottom-1440' },
    /* 证据弹窗：从测试段待办进入作业现场，在证据页签打开 */
    { name: 'wb-evidence-1440', do: [['scrollTop'], ['click', '.todo-row[data-task="T-TST-REG"]'], ['wait', 2700], ['click', '[data-action="task-tab"][data-tab="ev"]'], ['click', '.evidence-card[data-ev="EV-TC017"]']], shot: 'wb-evidence-1440' },
    { name: 'wb-evidence-390', w: P, h: PH, shot: 'wb-evidence-390' },
    { name: 'wb-task-test-1440', w: W, h: H9, do: [['click', '.modal-x'], ['click', '[data-action="task-tab"][data-tab="flow"]']], shot: 'wb-task-test-1440' },
    /* 归因确认的入口在测试段作业现场；返回列表后待办状态与指标随之更新 */
    { name: 'wb-approve-h10', do: [['click', '[data-action="approve-h10"]'], ['wait', 2700]], shot: 'wb-approve-h10' },
    { name: 'wb-back-verify', do: [['scrollTop'], ['click', '[data-action="task-back"]']], expect: '.kpi-strip', expectText: '修复回测执行中' },
    { name: 'wb-home-approved-1440', shot: 'wb-home-approved-1440' },
    { name: 'wb-task-design-1440', do: [['click', '[data-action="toggle-group"][data-group="设计段"]'], ['click', '.todo-row[data-task="T-DES-0109"]'], ['wait', 2700]], shot: 'wb-task-design-1440' },
    { name: 'wb-task-design-790', w: M7, h: H9, shot: 'wb-task-design-790' },
    { name: 'wb-task-design-390', w: P, h: PH, shot: 'wb-task-design-390' },
    { name: 'wb-task-design-detail-1440', w: W, h: H9, do: [['scrollTo', '.dstep-head']], shot: 'wb-task-design-detail-1440' },
    { name: 'wb-ir-modal-1440', do: [['click', '[data-action="dseg-pick"][data-dseg="2"]'], ['scrollTo', '.dstep-head'], ['click', '[data-action="ir-workbench"]']], shot: 'wb-ir-modal-1440' },
    { name: 'wb-task-dev-1440', do: [['click', '.modal-x'], ['click', '[data-action="task-back"]'], ['click', '.todo-row[data-task="T-DEV-SVC"]'], ['wait', 2700], ['scrollTo', '.af-pipeline']], shot: 'wb-task-dev-1440' },
    { name: 'wb-task-dev-390', w: P, h: PH, shot: 'wb-task-dev-390' },
    { name: 'wb-back-verify-2', w: W, h: H9, do: [['scrollTop'], ['click', '[data-action="task-back"]']], expect: '.kpi-strip' },
    /* ---- 团队空间 ---- */
    { name: 'team-map-1440', w: W, h: H9, url: T, shot: 'team-map-1440' },
    { name: 'team-map-790', w: M7, h: H9, shot: 'team-map-790' },
    { name: 'team-map-390', w: P, h: PH, shot: 'team-map-390' },
    { name: 'team-handoff-1440', w: W, h: H9, do: [['scrollTo', '.dm-workbench']], shot: 'team-handoff-1440' },
    { name: 'team-evidence-1440', do: [['scrollTop'], ['click', '.dm-ev-mini[data-ev="EV-TC017"]']], shot: 'team-evidence-1440' },
    { name: 'team-task-1440', do: [['click', '.modal-x'], ['click', '.dm-tcard[data-task="T-DEV-SVC"]'], ['wait', 2700]], shot: 'team-task-1440' },
    { name: 'team-back-verify', do: [['scrollTop'], ['click', '[data-action="task-back"]']], expect: '.dm-map' },
    /* ---- 版本空间 ---- */
    { name: 'ver-cockpit-1440', w: W, h: H9, url: V, shot: 'ver-cockpit-1440' },
    { name: 'ver-cockpit-790', w: M7, h: H9, shot: 'ver-cockpit-790' },
    { name: 'ver-cockpit-390', w: P, h: PH, shot: 'ver-cockpit-390' },
    { name: 'ver-cockpit-journey-1440', w: W, h: H9, do: [['scrollTo', '.journey-wrap']], shot: 'ver-cockpit-journey-1440' },
    { name: 'ver-cockpit-bottom-1440', do: [['scrollBottom']], shot: 'ver-cockpit-bottom-1440' },
    { name: 'ver-reqs-1440', do: [['scrollTop'], ['click', '[data-action="ver-tab"][data-tab="reqs"]']], shot: 'ver-reqs-1440' },
    { name: 'ver-reqs-tree-1440', do: [['click', '[data-action="toggle-ver-tree"]']], shot: 'ver-reqs-tree-1440' },
    { name: 'ver-req-modal-1440', do: [['click', '[data-action="open-req"][data-req="REQ-TH"]']], shot: 'ver-req-modal-1440' },
    { name: 'ver-deliver-1440', do: [['click', '.modal-x'], ['click', '[data-action="ver-tab"][data-tab="deliver"]']], shot: 'ver-deliver-1440' },
    { name: 'ver-quality-1440', do: [['click', '[data-action="ver-tab"][data-tab="quality"]']], shot: 'ver-quality-1440' },
    { name: 'ver-reqs-390', w: P, h: PH, do: [['click', '[data-action="ver-tab"][data-tab="reqs"]']], shot: 'ver-reqs-390' },
    { name: 'ver-task-1440', w: W, h: H9, do: [['click', '[data-action="ver-tab"][data-tab="cockpit"]'], ['click', '.sl-item[data-task="T-TST-REG"]'], ['wait', 2700]], shot: 'ver-task-1440' },
    { name: 'ver-back-verify', do: [['scrollTop'], ['click', '[data-action="task-back"]']], expect: '.ver-hero' },
    /* ---- 维护空间 ---- */
    { name: 'mnt-home-1440', w: W, h: H9, url: M, shot: 'mnt-home-1440' },
    { name: 'mnt-home-790', w: M7, h: H9, shot: 'mnt-home-790' },
    { name: 'mnt-home-390', w: P, h: PH, shot: 'mnt-home-390' },
    { name: 'mnt-issues-1440', w: W, h: H9, do: [['click', '[data-action="maint-tab"][data-tab="issues"]']], shot: 'mnt-issues-1440' },
    { name: 'mnt-issues-390', w: P, h: PH, shot: 'mnt-issues-390' },
    { name: 'mnt-upgrade-1440', w: W, h: H9, do: [['click', '[data-action="open-upgrade-chain"]']], shot: 'mnt-upgrade-1440' },
    { name: 'mnt-flow-1-1440', do: [['click', '.modal-x'], ['click', '[data-action="maint-tab"][data-tab="mhome"]'], ['click', '.iss-row[data-issue="INC-2063"]'], ['wait', 2600]], shot: 'mnt-flow-1-1440' },
    { name: 'mnt-flow-4-1440', do: [['click', '[data-action="mnt-wf-goto"][data-step="3"]'], ['wait', 2600]], shot: 'mnt-flow-4-1440' },
    { name: 'mnt-flow-4-390', w: P, h: PH, shot: 'mnt-flow-4-390' },
    { name: 'mnt-flow-7-1440', w: W, h: H9, do: [['check', 'input[type="checkbox"]'], ['click', '[data-action="mnt-wf-next"]'], ['wait', 2600], ['click', '[data-action="mnt-wf-goto"][data-step="6"]'], ['wait', 2600]], shot: 'mnt-flow-7-1440' },
    { name: 'mnt-map-1440', do: [['click', '[data-action="mnt-wf-done"]'], ['wait', 2600], ['click', '[data-action="maint-tab"][data-tab="map"]']], shot: 'mnt-map-1440' },
    { name: 'mnt-map-390', w: P, h: PH, shot: 'mnt-map-390' },
    { name: 'mnt-knowledge-1440', w: W, h: H9, do: [['click', '[data-action="maint-tab"][data-tab="knowledge"]']], shot: 'mnt-knowledge-1440' },
    { name: 'mnt-knowledge-390', w: P, h: PH, shot: 'mnt-knowledge-390' },
    { name: 'mnt-trace-790', w: M7, h: H9, do: [['click', '[data-action="maint-tab"][data-tab="trace"]']], shot: 'mnt-trace-790' },
    /* ---- 工程面 ---- */
    { name: 'har-model-1440', w: W, h: H9, url: H, shot: 'har-model-1440' },
    { name: 'har-model-390', w: P, h: PH, shot: 'har-model-390' },
    { name: 'har-workflow-1440', w: W, h: H9, do: [['click', '[data-action="harness-tab"][data-tab="workflow"]']], shot: 'har-workflow-1440' },
    { name: 'har-workflow-790', w: M7, h: H9, shot: 'har-workflow-790' },
    { name: 'har-workflow-390', w: P, h: PH, shot: 'har-workflow-390' },
    { name: 'har-workflow-node-1440', w: W, h: H9, do: [['click', '[data-action="wf-node"][data-node="n5"]'], ['click', '[data-action="wf-publish"]'], ['wait', 500]], shot: 'har-workflow-node-1440' },
    { name: 'har-events-1440', do: [['wait', 2600], ['click', '[data-action="harness-tab"][data-tab="events"]']], shot: 'har-events-1440' },
    { name: 'har-agents-1440', do: [['click', '[data-action="harness-tab"][data-tab="agents"]']], shot: 'har-agents-1440' },
    { name: 'har-agents-390', w: P, h: PH, shot: 'har-agents-390' },
    { name: 'har-runs-1440', w: W, h: H9, do: [['click', '[data-action="harness-tab"][data-tab="runs"]']], shot: 'har-runs-1440' },
    { name: 'har-evidence-1440', do: [['click', '[data-action="open-evidence"][data-ev="EV-TC017"]']], shot: 'har-evidence-1440' },
    { name: 'har-policies-390', w: P, h: PH, do: [['click', '.modal-x'], ['click', '[data-action="harness-tab"][data-tab="policies"]']], shot: 'har-policies-390' },
    { name: 'har-resources-790', w: M7, h: H9, do: [['click', '[data-action="harness-tab"][data-tab="resources"]']], shot: 'har-resources-790' },
    /* ---- 手机宽度补充：各 Widget 的页面下方区域 ---- */
    { name: 'wb-home-bottom-390', w: P, h: PH, url: A, do: [['scrollBottom']], shot: 'wb-home-bottom-390' },
    { name: 'team-handoff-390', w: P, h: PH, url: T, do: [['scrollTo', '.dm-workbench']], shot: 'team-handoff-390' },
    { name: 'ver-lanes-390', w: P, h: PH, url: V, do: [['scrollTo', '.stage-lane']], shot: 'ver-lanes-390' },
    { name: 'ver-quality-390', w: P, h: PH, do: [['click', '[data-action="ver-tab"][data-tab="quality"]']], shot: 'ver-quality-390' },
    { name: 'mnt-flow-390', w: P, h: PH, url: M, do: [['click', '.iss-row[data-issue="INC-2063"]'], ['wait', 2700]], shot: 'mnt-flow-390' },
    { name: 'mnt-knowledge-390', w: P, h: PH, do: [['click', '[data-action="maint-tab"][data-tab="knowledge"]']], shot: 'mnt-knowledge-390' },
    { name: 'har-policies-390', w: P, h: PH, url: H, do: [['click', '[data-action="harness-tab"][data-tab="policies"]']], shot: 'har-policies-390' },
  ]
  const report = []
  for (const s of steps) {
    page.__xyErrors.length = 0
    if (s.w) await page.setViewportSize({ width: s.w, height: s.h })
    const fails = []
    if (s.url) {
      await page.goto(s.url)
      await page.waitForSelector('.workbench .page', { timeout: 15000 })
      await page.waitForTimeout(500)
    }
    for (const a of s.do || []) {
      try {
        if (a[0] === 'click') await page.locator(a[1]).first().click({ timeout: 4000 })
        else if (a[0] === 'check') await page.locator(a[1]).first().check({ timeout: 4000 })
        else if (a[0] === 'wait') await page.waitForTimeout(a[1])
        else if (a[0] === 'scrollTop') await page.evaluate(() => { document.querySelector('#preview > div').shadowRoot.querySelector('.page-wrap').scrollTop = 0 })
        else if (a[0] === 'scrollBottom') await page.evaluate(() => { const el = document.querySelector('#preview > div').shadowRoot.querySelector('.page-wrap'); el.scrollTop = el.scrollHeight })
        else if (a[0] === 'scrollTo') await page.evaluate(sel => { document.querySelector('#preview > div').shadowRoot.querySelector(sel).scrollIntoView({ block: 'start' }) }, a[1])
      } catch (e) { fails.push(a[0] + ' ' + a[1] + ' → ' + String(e.message).split('\n')[0].slice(0, 110)) }
    }
    await page.waitForTimeout(350)
    const a = await page.evaluate(audit)
    if (s.shot) await page.screenshot({ path: OUT + s.shot + '.png' })
    let expectOk = true
    if (s.expect) expectOk = (await page.locator(s.expect).count()) > 0
    if (s.expectText) expectOk = expectOk && await page.evaluate(t => document.querySelector('#preview > div').shadowRoot.querySelector('.page').innerHTML.includes(t), s.expectText)
    const flag = (!a.fatal) && a.fill && !a.hScroll && !a.docHScroll && !a.clipped.length && !a.textClip.length && !a.overlap.length && a.modalIn !== false && !fails.length && expectOk
    report.push({ step: s.name, ok: flag, ...(a.fatal ? a : {}), ...(a.fill ? {} : { fill: a.fill }), ...(a.clipped.length ? { clipped: a.clipped } : {}), ...(a.hScroll ? { hScroll: true } : {}),
      ...(a.docHScroll ? { docHScroll: true } : {}), ...(a.textClip.length ? { textClip: a.textClip } : {}), ...(a.ellipsis ? { ellipsis: a.ellipsis } : {}),
      ...(a.overlap.length ? { overlap: a.overlap } : {}), ...(a.small.length ? { small: a.small } : {}), ...(a.modalIn === false ? { modalIn: false } : {}),
      ...(fails.length ? { fails } : {}), ...(expectOk ? {} : { expect: s.expect }), ...(page.__xyErrors.length ? { errors: [...new Set(page.__xyErrors)].slice(0, 3) } : {}), pageH: a.pageH })
  }
  return JSON.stringify(report)
}
