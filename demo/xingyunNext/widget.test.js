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

test('two Vue widgets navigate independently and unmount cleanly', async () => {
  const props = reactive({ widgetWidth: 12, widgetHeight: 10, editable: false })
  const a = createApp({ render: () => h(Card, props) })
  const b = createApp(Card)
  a.mount('#a')
  b.mount('#b')
  await nextTick()
  const root = document.querySelector('#a > div').shadowRoot
  const other = document.querySelector('#b > div').shadowRoot
  assert.ok(root.querySelector('style').textContent.includes('.sidebar'))
  const home = other.querySelector('.page').innerHTML
  assert.ok(home.length > 1000)
  root.querySelector('[data-action="open-evidence"]').click()
  await nextTick()
  assert.ok(root.querySelector('.modal'))
  assert.equal(other.querySelector('.modal'), null)
  root.querySelector('[data-action="close-modal"]').click()
  await nextTick()
  assert.equal(root.querySelector('.modal'), null)
  for (const selector of ['[data-page="team"]', '[data-page="ver"]', '[data-page="maint"]', '[data-role="Harness工程师"]']) {
    root.querySelector(selector).click()
    await nextTick()
    assert.notEqual(root.querySelector('.page').innerHTML, home)
    assert.equal(other.querySelector('.page').innerHTML, home)
  }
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
