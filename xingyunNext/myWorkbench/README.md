# 行云Next · 我的工作台 Widget

待我决策的阻断项（七步决策链）、按段分组的待办、关键事件与最近作业。REQ-008 · 本目录是可单独复制使用的独立 Widget。

## 接入

按 todoCard 约定，index.js 默认导出 Vue 3 的 Card.vue。宿主提供 Vue 和有明确宽高的容器。组件在 Shadow DOM 内渲染，自身不含侧栏和顶部栏，页面区铺满容器。页面中的身份、人员和业务数据均为演示样例，只保存在本组件实例的内存中，刷新后重置，不连接真实系统。请勿将未转义的接口数据直接传入 HTML 模板。

```vue
<script setup>
import MyWorkbench from './myWorkbench/index.js'
</script>
<template>
  <div style="height: 800px">
    <MyWorkbench :widget-width="12" :widget-height="10" :editable="false" />
  </div>
</template>
```

widgetWidth 和 widgetHeight 为网格列数与行数，设定首选宽高比，实际布局使用容器尺寸。editable 为 true 时禁用卡片内业务交互，便于宿主编辑布局。

## 运行、打包与验证

在本目录执行 npm ci，然后执行 npm run dev 打开独立预览（index.html 仅用于挂载组件，不能直接双击预览）。

- npm run build 生成 dist/index.esm.js、manifest.json 和 assets/icon.svg；宿主需解析外部依赖 vue。
- npm test 先构建，再在 jsdom 中加载清单指定的入口，检查双实例隔离、本 Widget 的主要交互、编辑态、尺寸更新及卸载。

manifest 中的发布者、名称和默认 12 × 10 网格为演示配置，上架前需核实。

## 公共代码

以下文件在同系列其他 Widget 目录中各有一份相同副本，修改后需同步：mockData.js、icons.js、common.js、base.css、Card.vue、index.js、vite.config.js、taskDetail.js、taskDetail.css。
