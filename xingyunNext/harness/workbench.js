/* 工程面 Widget 入口：组合公共副本与工程面模块，提供页面渲染与动作分发 */
import { createState } from './mockData.js'
import { createCommon } from './common.js'
import { createHarness } from './harness.js'
import baseCss from './base.css?inline'
import harnessCss from './harness.css?inline'

/* 样式随组件写入 Shadow DOM，各 Widget 相互隔离 */
export const css = baseCss + harnessCss

export function createWorkbench(view) {
  const S = createState()
  const { toast, closeModalNow, evidenceModal, dispose } = createCommon(S, view)
  const harness = createHarness({ S, toast, evidenceModal })

  function render() {
    view.page = harness.renderHarness()
  }

  const ACTIONS = {
    noop() {},
    /* ---- 页内导航：七个模块页签 ---- */
    'harness-tab'(el) { S.harnessTab = el.dataset.tab; render() },
    /* ---- 工作流编排 ---- */
    'wf-pick'(el) { S.wfDef = el.dataset.def; S.wfNode = 'n1'; render() },
    'wf-open'(el) { S.harnessTab = 'workflow'; S.wfDef = el.dataset.def; S.wfNode = 'n1'; render() },
    'wf-node'(el) { S.wfNode = el.dataset.node; render() },
    'wf-noop'() {},
    'wf-save'() { toast('节点配置已保存（草稿）· 发布后生效') },
    'wf-publish'() { const d = harness.currentDef(); toast(`${d.name} @ ${d.ver} 已发布 · 新 Run 将使用该版本`); render() },
    /* ---- 证据与弹窗 ---- */
    'open-evidence'(el) { evidenceModal(el.dataset.ev) },
    'close-modal'() { closeModalNow() },
    'close-modal-ok'() { closeModalNow(); toast('已确认 · 记录已归档到决策链') },
  }

  function dispatch(event) {
    if (event.target.classList.contains('modal-backdrop')) return closeModalNow()
    const el = event.target.closest('[data-action]')
    if (el && Object.hasOwn(ACTIONS, el.dataset.action)) ACTIONS[el.dataset.action](el)
  }
  return { render, dispatch, dispose }
}
