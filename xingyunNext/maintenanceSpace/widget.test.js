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

test('维护空间：无侧栏和顶栏，五个页签与七步处理流可在 Widget 内走完', async () => {
  const { props, a, b, root, other } = await mountTwo()
  const style = root.querySelector('style').textContent
  assert.ok(style.includes('.iss-row') && style.includes('.page-wrap'))
  assert.ok(!style.includes('.sidebar') && !style.includes('.topbar'))
  assert.equal(root.querySelector('.sidebar, .topbar'), null)
  const home = page(root)
  assert.ok(home.includes('我的维护待办') && home.includes('INC-2063'))
  /* 跨 Widget 的入口与说明已移除 */
  assert.equal(root.querySelector('[data-page], [data-action="open-task"], [data-action="nav"]'), null)
  assert.ok(!home.includes('跨段聚合入口在「我的工作台」'))

  for (const tab of ['issues', 'map', 'knowledge', 'trace']) {
    await click(root, `[data-action="maint-tab"][data-tab="${tab}"]`)
    assert.notEqual(page(root), home)
    assert.equal(page(other), home)
  }

  await click(root, '[data-action="maint-tab"][data-tab="mhome"]')
  await click(root, '.iss-row[data-issue="INC-2063"]')
  assert.ok(root.querySelector('.mw-steps'))
  assert.ok(page(root).includes('01 / 问题上下文'))
  await click(root, '[data-action="mnt-wf-goto"][data-step="3"]')
  await click(root, '[data-action="mnt-wf-next"]')
  /* 未勾选确认声明时停留的人工确认步 */
  assert.ok(page(root).includes('04 / 人工确认分析结论'))
  root.querySelector('input[type="checkbox"]').click()
  await click(root, '[data-action="mnt-wf-next"]')
  assert.ok(page(root).includes('05 / 问题分析报告'))
  await click(root, '[data-action="mnt-wf-goto"][data-step="6"]')
  await click(root, '[data-action="mnt-wf-done"]')
  assert.ok(page(root).includes('我的维护待办'))

  await click(root, '[data-action="maint-tab"][data-tab="issues"]')
  await click(root, '[data-action="open-upgrade-chain"]')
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
