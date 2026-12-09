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
    /* ---- 演示状态机：七步决策链 ---- */
    'approve-h10'() { S.diagnosisConfirmed = true; toast('H10 归因已确认 · 修复任务已创建并指派 TSDD Agent'); render() },
    'deploy-fix'() { S.fixDeployed = true; toast('修复 Run 部署中 · 复用原失败输入自动回测…'); render() },
    'pass-retest'() { S.retestPassed = true; toast('回测通过 7/7 · 回归结论待李智勇审定（H07）'); render() },
    'approve-h07'() { S.regressionApproved = true; toast('H07 回归结论已审定 · 42/42 通过 · 转向 TR 决策'); render() },
    'approve-h08'() { S.trApproved = true; toast('H08 TR 出口已审定 · 发布请求已推送等待回执'); render() },
    'publish-success'() { S.releaseReceipt = true; toast('发布回执：SUCCEEDED · 已进入版本包'); render() },
    'approve-knowledge'() { S.knowledgeApproved = true; toast('H09 知识候选已入库 · 维护空间可检索命中'); render() },
    reset() {
      S.diagnosisConfirmed = false; S.fixDeployed = false; S.retestPassed = false; S.regressionApproved = false
      S.trApproved = false; S.releaseReceipt = false; S.knowledgeApproved = false
      toast('演示已重置为初始态：等待 TC-ALM-017 归因确认'); render()
    },
  }

  function dispatch(event) {
    if (event.target.classList.contains('modal-backdrop')) return closeModalNow()
    const el = event.target.closest('[data-action]')
    if (el && Object.hasOwn(ACTIONS, el.dataset.action)) ACTIONS[el.dataset.action](el)
  }
  return { render, dispatch, dispose }
}
