import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<div id="a"></div><div id="b"></div>')
for (const key of ['window', 'document', 'SVGElement', 'Element', 'HTMLElement', 'Node']) {
  globalThis[key] = dom.window[key]
}
const { createApp, nextTick, reactive, h } = await import('vue')
const manifest = JSON.parse(readFileSync('dist/manifest.json', 'utf8'))
const { default: Card } = await import('./dist/' + manifest.main)

async function mountTwo() {
  const props = reactive({ widgetWidth: 12, widgetHeight: 10, editable: false })
  const a = createApp({ render: () => h(Card, props) })
  const b = createApp(Card)
  a.mount('#a')
  b.mount('#b')
  await nextTick()
  return { props, a, b, root: document.querySelector('#a > div').shadowRoot, other: document.querySelector('#b > div').shadowRoot }
}
async function click(root, selector) {
  const el = root.querySelector(selector)
  assert.ok(el, `未找到入口：${selector}`)
  el.click()
  await nextTick()
}
const page = root => root.querySelector('.page').innerHTML

test('我的工作台：无侧栏、顶栏和决策横幅，待办、归因确认与作业现场可在 Widget 内使用', async () => {
  const { props, a, b, root, other } = await mountTwo()
  const style = root.querySelector('style').textContent
  assert.ok(style.includes('.page-wrap') && style.includes('.todo-group'))
  assert.ok(!style.includes('.sidebar') && !style.includes('.topbar') && !style.includes('.hero{'))
  assert.equal(root.querySelector('.sidebar, .topbar'), null)
  const home = page(root)
  /* 顶部决策横幅已整块删除：页面从指标卡和待办列表开始，决策按钮与重置入口不再提供 */
  assert.equal(root.querySelector('.hero'), null)
  assert.ok(home.includes('等我决策的阻断项') && home.includes('我的待办 · 按段分组'))
  assert.ok(!home.includes('确认归因并创建修复') && !home.includes('查看缺陷证据包'))
  assert.equal(root.querySelector('[data-action="reset"], [data-action="deploy-fix"], [data-action="approve-h07"], [data-action="approve-knowledge"]'), null)
  /* 跨 Widget 的入口已移除，只保留 Widget 内可完成的操作 */
  assert.equal(root.querySelector('[data-page], [data-action="nav"], [data-action="nav-ver"], [data-action="mnt-start-wf"], [data-action="role"]'), null)
  assert.ok(!home.includes('右上角可切换工程面'))

  /* 归因确认的入口在测试段作业现场；确认后待办状态与指标随之变化，且只影响本实例 */
  await click(root, '[data-action="toggle-group"][data-group="设计段"]')
  await click(root, '.todo-row[data-task="T-TST-REG"]')
  await click(root, '[data-action="approve-h10"]')
  await click(root, '[data-action="task-back"]')
  const after = page(root)
  assert.ok(after.includes('修复回测执行中') && after.includes('等我决策的阻断项 · 当前无'))
  assert.equal(page(other), home)

  /* 证据弹窗从作业现场的证据页签打开，在实例间隔离；返回后列表保持进入前的状态 */
  await click(root, '.todo-row[data-task="T-DES-0109"]')
  assert.ok(root.querySelector('.task-hero'))
  assert.ok(page(root).includes('返回我的工作台'))
  await click(root, '[data-action="task-tab"][data-tab="ev"]')
  await click(root, '.evidence-card[data-ev="EV-CHAT-5W2H"]')
  assert.ok(root.querySelector('.modal'))
  assert.equal(other.querySelector('.modal'), null)
  await click(root, '[data-action="close-modal"]')
  assert.equal(root.querySelector('.modal'), null)
  await click(root, '[data-action="task-tab"][data-tab="flow"]')
  await click(root, '[data-action="dseg-pick"][data-dseg="2"]')
  assert.ok(page(root).includes('IR 需求分析'))
  await click(root, '[data-action="task-back"]')
  assert.equal(root.querySelector('.task-hero'), null)
  assert.equal(page(root), after)

  props.editable = true
  props.widgetWidth = 6
  await nextTick()
  assert.ok(root.querySelector('.workbench').hasAttribute('inert'))
  assert.match(root.host.style.aspectRatio, /6.*10/)
  a.unmount()
  assert.equal(root.querySelector('.workbench'), null)
  assert.ok(other.querySelector('.page'))
  b.unmount()
})
