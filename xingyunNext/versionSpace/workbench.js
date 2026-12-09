/* 版本空间 Widget 入口：组合公共副本与本空间模块，提供页面渲染与动作分发 */
import { createState } from './mockData.js'
import { createCommon } from './common.js'
import { createTaskDetail } from './taskDetail.js'
import { createVersion } from './version.js'
import baseCss from './base.css?inline'
import taskCss from './taskDetail.css?inline'
import versionCss from './version.css?inline'

/* 样式随组件写入 Shadow DOM，各 Widget 相互隔离 */
export const css = baseCss + taskCss + versionCss

export function createWorkbench(view) {
  const S = createState()
  const { toast, openModal, closeModalNow, evidenceModal, EVIDENCE, dispose } = createCommon(S, view)
  const taskDetail = createTaskDetail({ S, toast, openModal, evidenceModal, EVIDENCE, backLabel: '版本空间' })
  const version = createVersion({ S, openModal, closeModalNow })

  /* Widget 内两级页面：版本驾驶舱等四个页签 ↔ 任务作业现场 */
  function render() {
    view.page = S.task ? taskDetail.renderTask() : version.renderVer()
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
    'ver-tab'(el) { S.verTab = el.dataset.tab; render() },
    'toggle-ver-tree'() { S.verTree = !S.verTree; render() },
    'pick-node'(el) { S.req = el.dataset.req; S.verTree = true; render() },
    'open-req'(el) { version.reqModal(el.dataset.req) },
    /* 需求卡弹窗内的「在版本空间查看」：回到本 Widget 的版本驾驶舱 */
    'nav-ver'() { closeModalNow(); S.verTab = 'cockpit'; render() },
    /* ---- 证据与弹窗 ---- */
    'open-evidence'(el) { evidenceModal(el.dataset.ev) },
    'close-modal'() { closeModalNow() },
    'close-modal-ok'() { closeModalNow(); toast('已确认 · 记录已归档到决策链') },
    /* ---- 演示状态机 ---- */
    'approve-knowledge'() { S.knowledgeApproved = true; toast('H09 知识候选已入库 · 维护空间可检索命中'); render() },
  }

  function dispatch(event) {
    if (event.target.classList.contains('modal-backdrop')) return closeModalNow()
    const el = event.target.closest('[data-action]')
    if (el && Object.hasOwn(ACTIONS, el.dataset.action)) ACTIONS[el.dataset.action](el)
  }
  return { render, dispatch, dispose }
}
