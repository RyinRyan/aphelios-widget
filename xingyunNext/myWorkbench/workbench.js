/* 我的工作台 Widget 入口：组合公共副本与本空间模块，提供页面渲染与动作分发 */
import { createState } from './mockData.js'
import { createCommon } from './common.js'
import { createTaskDetail } from './taskDetail.js'
import { createHome } from './home.js'
import baseCss from './base.css?inline'
import taskCss from './taskDetail.css?inline'
import homeCss from './home.css?inline'

/* 样式随组件写入 Shadow DOM，各 Widget 相互隔离 */
export const css = baseCss + taskCss + homeCss

export function createWorkbench(view) {
  const S = createState()
  const { toast, openModal, closeModalNow, evidenceModal, EVIDENCE, dispose } = createCommon(S, view)
  const taskDetail = createTaskDetail({ S, toast, openModal, evidenceModal, EVIDENCE, backLabel: '我的工作台' })
  const home = createHome({ S })

  /* Widget 内两级页面：工作台首页 ↔ 任务作业现场 */
  function render() {
    view.page = S.task ? taskDetail.renderTask() : home.renderHome()
  }

  const ACTIONS = {
    noop() {},
    /* ---- 页内导航 ---- */
    'task-back'() { S.task = null; render() },
    'open-task'(el) { taskDetail.openTask(el.dataset.task); render() },
    'task-tab'(el) { S.taskTab = el.dataset.tab; render() },
    'dseg-pick'(el) { S.dseg = +el.dataset.dseg; render() },
    'dvseg-pick'(el) { S.dseg = +el.dataset.dseg; render() },
    'ir-workbench'() { taskDetail.irWorkbenchModal() },
    'toggle-group'(el) { const g = el.dataset.group; S.teamGroupOpen[g] = !S.teamGroupOpen[g]; render() },
    /* ---- 证据与弹窗 ---- */
    'open-evidence'(el) { evidenceModal(el.dataset.ev) },
    'close-modal'() { closeModalNow() },
    'close-modal-ok'() { closeModalNow(); toast('已确认 · 记录已归档到决策链') },
    notice() { toast('3 条通知：TC-ALM-017 待归因 · TR 审定待办 · 知识候选待审') },
    /* ---- 演示状态：归因确认（入口在测试段作业现场的归因建议卡片） ---- */
    'approve-h10'() { S.diagnosisConfirmed = true; toast('H10 归因已确认 · 修复任务已创建并指派 TSDD Agent'); render() },
  }

  function dispatch(event) {
    if (event.target.classList.contains('modal-backdrop')) return closeModalNow()
    const el = event.target.closest('[data-action]')
    if (el && Object.hasOwn(ACTIONS, el.dataset.action)) ACTIONS[el.dataset.action](el)
  }
  return { render, dispatch, dispose }
}
