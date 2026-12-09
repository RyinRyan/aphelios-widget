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

test('我的工作台：无侧栏和顶栏，决策链可推进，作业现场在 Widget 内打开并返回', async () => {
  const { props, a, b, root, other } = await mountTwo()
  const style = root.querySelector('style').textContent
  assert.ok(style.includes('.page-wrap') && style.includes('.hero'))
  assert.ok(!style.includes('.sidebar') && !style.includes('.topbar'))
  assert.equal(root.querySelector('.sidebar, .topbar'), null)
  const home = page(root)
  assert.ok(home.includes('TC-ALM-017 回归失败归因确认') && home.includes('我的待办 · 按段分组'))
  /* 跨 Widget 的入口已移除，只保留 Widget 内可完成的操作 */
  assert.equal(root.querySelector('[data-page], [data-action="nav"], [data-action="nav-ver"], [data-action="mnt-start-wf"], [data-action="role"]'), null)
  assert.ok(!home.includes('右上角可切换工程面'))

  await click(root, '[data-action="approve-h10"]')
  assert.ok(page(root).includes('修复 Run 执行'))
  assert.equal(page(other), home)

  await click(root, '[data-action="open-evidence"][data-ev="EV-TC017"]')
  assert.ok(root.querySelector('.modal'))
  assert.equal(other.querySelector('.modal'), null)
  await click(root, '[data-action="close-modal"]')
  assert.equal(root.querySelector('.modal'), null)

  await click(root, '[data-action="toggle-group"][data-group="设计段"]')
  await click(root, '.todo-row[data-task="T-DES-0109"]')
  assert.ok(root.querySelector('.task-hero'))
  assert.ok(page(root).includes('返回我的工作台'))
  await click(root, '[data-action="dseg-pick"][data-dseg="2"]')
  assert.ok(page(root).includes('IR 需求分析'))
  await click(root, '[data-action="task-back"]')
  assert.equal(root.querySelector('.task-hero'), null)
  assert.ok(page(root).includes('修复 Run 执行'))

  for (const act of ['deploy-fix', 'pass-retest', 'approve-h07', 'approve-h08', 'publish-success', 'approve-knowledge']) {
    await click(root, `[data-action="${act}"]`)
  }
  assert.ok(page(root).includes('全链路闭环完成'))
  await click(root, '[data-action="reset"]')
  assert.ok(page(root).includes('TC-ALM-017 回归失败归因确认'))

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
