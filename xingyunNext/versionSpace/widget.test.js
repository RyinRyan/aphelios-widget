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

test('版本空间：无侧栏和顶栏，四个页签、分解树、需求弹窗与作业现场可在 Widget 内使用', async () => {
  const { props, a, b, root, other } = await mountTwo()
  const style = root.querySelector('style').textContent
  assert.ok(style.includes('.ver-hero') && style.includes('.page-wrap'))
  assert.ok(!style.includes('.sidebar') && !style.includes('.topbar'))
  assert.equal(root.querySelector('.sidebar, .topbar'), null)
  const cockpit = page(root)
  assert.ok(cockpit.includes('V100R027C10') && cockpit.includes('旅程时间轴'))
  /* 跨 Widget 的入口已移除（维护段条目、工程面跳转、角色切换） */
  assert.equal(root.querySelector('[data-page], [data-action="nav-maint"], [data-action="view-harness-workflow"], [data-action="role"]'), null)
  assert.ok(!cockpit.includes('右上角可切换工程面'))

  for (const tab of ['reqs', 'deliver', 'quality']) {
    await click(root, `[data-action="ver-tab"][data-tab="${tab}"]`)
    assert.notEqual(page(root), cockpit)
    assert.equal(page(other), cockpit)
  }

  await click(root, '[data-action="ver-tab"][data-tab="reqs"]')
  await click(root, '[data-action="toggle-ver-tree"]')
  assert.ok(root.querySelector('.tree-node'))
  await click(root, '[data-action="open-req"][data-req="REQ-TH"]')
  assert.ok(root.querySelector('.modal'))
  assert.equal(other.querySelector('.modal'), null)
  await click(root, '.modal [data-action="nav-ver"]')
  assert.equal(root.querySelector('.modal'), null)
  assert.ok(page(root).includes('旅程时间轴'))

  await click(root, '.sl-item[data-task="T-DEV-SVC"]')
  assert.ok(root.querySelector('.task-hero'))
  assert.ok(page(root).includes('返回版本空间'))
  await click(root, '[data-action="task-back"]')
  assert.equal(root.querySelector('.task-hero'), null)
  assert.equal(page(root), cockpit)

  /* 从需求全景的分解树进入，返回后仍停留在原页签 */
  await click(root, '[data-action="ver-tab"][data-tab="reqs"]')
  await click(root, '.tree-node[data-task="T-DEV-SVC"]')
  assert.ok(root.querySelector('.task-hero'))
  await click(root, '[data-action="task-back"]')
  assert.ok(page(root).includes('需求分解树'))
  assert.equal(root.querySelector('.task-hero'), null)

  await click(root, '[data-action="ver-tab"][data-tab="deliver"]')
  await click(root, '[data-action="open-evidence"][data-ev="EV-REL"]')
  assert.ok(root.querySelector('.modal-body').innerHTML.includes('PENDING'))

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
