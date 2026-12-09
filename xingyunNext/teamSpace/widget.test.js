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

test('团队空间：无侧栏和顶栏，交付地图、证据弹窗与作业现场可在 Widget 内使用', async () => {
  const { props, a, b, root, other } = await mountTwo()
  const style = root.querySelector('style').textContent
  assert.ok(style.includes('.dm-stage') && style.includes('.page-wrap'))
  assert.ok(!style.includes('.sidebar') && !style.includes('.topbar'))
  assert.equal(root.querySelector('.sidebar, .topbar'), null)
  const map = page(root)
  assert.ok(map.includes('团队交付地图') && map.includes('段间移交') && map.includes('阻塞落人'))
  /* 跨 Widget 的入口已移除 */
  assert.equal(root.querySelector('[data-page], [data-action="mnt-start-wf"], [data-action="nav"]'), null)
  assert.ok(!map.includes('右上角可切换工程面'))

  await click(root, '[data-action="open-evidence"][data-ev="EV-TR2"]')
  assert.ok(root.querySelector('.modal'))
  assert.equal(other.querySelector('.modal'), null)
  await click(root, '[data-action="close-modal"]')
  assert.equal(root.querySelector('.modal'), null)

  await click(root, '.dm-tcard[data-task="T-DEV-SVC"]')
  assert.ok(root.querySelector('.task-hero'))
  assert.ok(page(root).includes('返回团队空间'))
  await click(root, '[data-action="task-tab"][data-tab="ev"]')
  assert.ok(page(root).includes('evidence-card'))
  await click(root, '[data-action="task-back"]')
  assert.equal(root.querySelector('.task-hero'), null)
  assert.equal(page(root), map)
  assert.equal(page(other), map)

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
