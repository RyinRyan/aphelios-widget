<script setup>
import { ref, shallowRef, reactive, onMounted, onBeforeUnmount } from 'vue'
import { createWorkbench } from './workbench.js'
import css from './workbench.css?inline'

const props = defineProps({
  editable: { type: Boolean, default: false },
  widgetWidth: { type: Number, default: 12 },
  widgetHeight: { type: Number, default: 10 },
})
const host = ref(null)
const root = shallowRef(null)
const view = reactive({ sidebar: '', topbar: '', page: '', modal: '', toast: '' })
const workbench = createWorkbench(view)

onMounted(() => {
  root.value = host.value.attachShadow({ mode: 'open' })
  workbench.render()
})
onBeforeUnmount(workbench.dispose)
</script>

<template>
  <div ref="host" class="xingyun-next-card"
    :style="{ width: '100%', height: '100%', minWidth: 0, minHeight: 0,
      aspectRatio: props.widgetWidth + ' / ' + props.widgetHeight }">
    <Teleport v-if="root" :to="root">
      <component :is="'style'" v-text="css" />
      <div class="workbench" :inert="props.editable" @click="workbench.dispatch">
        <div id="app">
          <aside class="sidebar" v-html="view.sidebar"></aside>
          <main class="main">
            <header class="topbar" v-html="view.topbar"></header>
            <div class="page-wrap"><div class="page" v-html="view.page"></div></div>
          </main>
        </div>
        <div v-html="view.modal"></div>
        <div class="toast" role="status" :class="{ show: view.toast }">{{ view.toast }}</div>
      </div>
    </Teleport>
  </div>
</template>
