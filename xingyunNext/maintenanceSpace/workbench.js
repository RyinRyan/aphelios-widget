/* 维护空间 Widget 入口：组合公共副本与本空间模块，提供页面渲染与动作分发 */
import { createState } from './mockData.js'
import { createCommon } from './common.js'
import { createMaintenance } from './maintenance.js'
import baseCss from './base.css?inline'
import maintenanceCss from './maintenance.css?inline'

/* 样式随组件写入 Shadow DOM，各 Widget 相互隔离 */
export const css = baseCss + maintenanceCss

export function createWorkbench(view) {
  const S = createState()
  const { toast, openModal, closeModalNow, evidenceModal, dispose } = createCommon(S, view)
  const maintenance = createMaintenance({ S, toast, openModal })

  function render() {
    view.page = maintenance.renderMaint()
  }

  const ACTIONS = {
    noop() {},
    /* ---- 页内导航：五个页签 ---- */
    'maint-tab'(el) { S.maintTab = el.dataset.tab; render() },
    /* ---- 七步处理流 ---- */
    'mnt-start-wf'(el) {
      const id = el.dataset.issue || el.dataset.task
      const resume = id === S.wfIssue && S.wfStep > 0
      if (!resume) { S.wfIssue = id; S.wfStep = 0; S.wfConfirmed = false }
      S.maintTab = 'workflow'
      toast(resume ? `恢复 ${id} 处理现场 · 当前第 ${S.wfStep + 1}/7 步` : `已启动 ${id} 维护工作流 · 七步处理流就绪`); render()
    },
    'mnt-wf-next'(el) {
      if (S.wfStep === 3) {
        const chk = el.closest('.card').querySelector('input[type="checkbox"]')
        if (chk && !chk.checked) { toast('请先勾选确认声明'); return }
        S.wfConfirmed = true; toast('分析结论已确认，正在生成交付物')
      } else if (S.wfStep === 5) { toast('知识条目已抽取并发布（KB-2026-01125）') }
      else if (S.wfStep === 1) { toast('已启动历史网上问题与 DTS 检索') }
      else if (S.wfStep === 2) { toast('已完成相似案例融合分析') }
      else if (S.wfStep === 6) { toast('解决方案已挂载到产品版本、组件与特性') }
      if (S.wfStep === 4) { toast('分析报告已生成，可下载归档') }
      S.wfStep = Math.min(S.wfStep + 1, 6); render()
    },
    'mnt-wf-goto'(el) { S.wfStep = +el.dataset.step; render() },
    'mnt-wf-done'() { toast('问题处理流程已闭环'); S.maintTab = 'mhome'; render() },
    /* ---- 证据与弹窗 ---- */
    'open-upgrade-chain'() { maintenance.upgradeChainModal() },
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
