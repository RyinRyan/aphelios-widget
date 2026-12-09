# 行云Next 端到端工作台 Widget

REQ-007 · 创建于 2026-12-08 · 更新于 2026-12-09

## 接入

按 todoCard 约定，index.js 默认导出 Vue 3 的 Card.vue。宿主提供 Vue 和有明确宽高的容器。组件不依赖 index.html、iframe 或全局事件。各实例在 Shadow DOM 内渲染，工作台内部使用原型的本地模板和演示数据，刷新后重置。请勿将未转义的接口数据直接传入 HTML 模板。

```vue
<script setup>
import XingyunNext from './xingyunNext/index.js'
</script>
<template>
  <div style="height: 800px">
    <XingyunNext :widget-width="12" :widget-height="10" :editable="false" />
  </div>
</template>
```

widgetWidth 和 widgetHeight 为网格列数与行数，设定首选宽高比，实际布局使用容器尺寸。editable 为 true 时禁用卡片内业务交互，便于宿主编辑布局。

## 运行与打包

在本目录执行 npm ci，然后执行 npm run dev 打开独立预览。index.html 仅负责挂载组件，不能直接双击预览。

npm run build 生成 dist/index.esm.js、manifest.json 和 assets/icon.svg。宿主需解析外部依赖 vue。manifest 中的发布者 RyinRyan 和默认 12 × 10 网格为演示配置，上架前需核实发布帐号并补充平台要求的截图。

## 验收

npm test 构建并在 jsdom 中加载清单指定的入口，检查双实例隔离、证据弹窗、团队/版本/维护空间、Harness 角色、编辑态、尺寸更新及卸载。未接入真实业务接口，未在 AgentSpace 上架验证。

2026-12-09 从单页演示改为独立 Vue 组件，所有文件限定在本目录。
