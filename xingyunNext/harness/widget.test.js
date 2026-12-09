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

test('工程面：无侧栏和顶栏，七个模块由页内页签切换，工作流编排与证据弹窗可用', async () => {
  const { props, a, b, root, other } = await mountTwo()
  const style = root.querySelector('style').textContent
  assert.ok(style.includes('.wf-studio') && style.includes('.page-wrap'))
  assert.ok(!style.includes('.sidebar') && !style.includes('.topbar') && !style.includes('.hnav-item'))
  assert.equal(root.querySelector('.sidebar, .topbar, [data-action="role"]'), null)
  const model = page(root)
  assert.ok(model.includes('作业模型总览') && model.includes('Harness 工程工作区'))
  assert.equal(root.querySelectorAll('[data-action="harness-tab"]').length, 7)
  assert.equal(root.querySelector('[data-page], [data-action="nav"]'), null)

  for (const tab of ['workflow', 'events', 'agents', 'runs', 'policies', 'resources']) {
    await click(root, `[data-action="harness-tab"][data-tab="${tab}"]`)
    assert.notEqual(page(root), model)
    assert.equal(page(other), model)
  }

  await click(root, '[data-action="harness-tab"][data-tab="workflow"]')
  const dev = page(root)
  await click(root, '[data-action="wf-pick"][data-def="WF-03"]')
  assert.notEqual(page(root), dev)
  await click(root, '[data-action="wf-node"][data-node="n7"]')
  assert.ok(root.querySelector('.wf-insp-head').innerHTML.includes('n7'))
  await click(root, '[data-action="wf-publish"]')
  assert.match(root.querySelector('.toast').textContent, /已发布/)

  await click(root, '[data-action="harness-tab"][data-tab="runs"]')
  await click(root, '[data-action="open-evidence"][data-ev="EV-TC017"]')
  assert.ok(root.querySelector('.modal'))
  assert.equal(other.querySelector('.modal'), null)
  await click(root, '[data-action="close-modal"]')
  assert.equal(root.querySelector('.modal'), null)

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
