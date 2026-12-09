/* 团队空间 Widget 入口：组合公共副本与本空间模块，提供页面渲染与动作分发 */
import { createState } from './mockData.js'
import { createCommon } from './common.js'
import { createTaskDetail } from './taskDetail.js'
import { createTeam } from './team.js'
import baseCss from './base.css?inline'
import taskCss from './taskDetail.css?inline'
import teamCss from './team.css?inline'

/* 样式随组件写入 Shadow DOM，各 Widget 相互隔离 */
export const css = baseCss + taskCss + teamCss

export function createWorkbench(view) {
  const S = createState()
  const { toast, openModal, closeModalNow, evidenceModal, EVIDENCE, dispose } = createCommon(S, view)
  const taskDetail = createTaskDetail({ S, toast, openModal, evidenceModal, EVIDENCE, backLabel: '团队空间' })
  const team = createTeam({ S })

  /* Widget 内两级页面：交付地图 ↔ 任务作业现场 */
  function render() {
    view.page = S.task ? taskDetail.renderTask() : team.renderTeam()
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
