<script setup>
import { computed, ref } from "vue";
import { createBoard, groups, stages, levels } from "./model.js";
const props = defineProps({
  kind: String,
  board: { type: Object, default: createBoard },
});
const titles = {
  todo: "今日待办",
  risk: "版本风险概览",
  matrix: "版本作业全景",
};
const stage = ref(-1),
  level = ref(-1),
  dialog = ref(),
  task = ref(),
  result = ref(""),
  rating = ref(2);
const pending = computed(() =>
  props.board.rows.filter((t) => t.level === null),
);
const done = computed(() =>
  props.board.rows
    .filter((t) => t.level !== null)
    .sort((a, b) => a.level - b.level),
);
const visible = computed(() =>
  props.kind === "todo"
    ? pending.value.filter((t) => stage.value === -1 || t.stage === stage.value)
    : done.value.filter((t) => level.value === -1 || t.level === level.value),
);
function open(t) {
  task.value = t;
  result.value = t.result;
  rating.value = t.level ?? 2;
  dialog.value.showModal();
}
function save() {
  if (!result.value.trim()) return;
  Object.assign(task.value, {
    level: rating.value,
    result: result.value.trim(),
  });
  dialog.value.close();
}
</script>
<template>
  <section class="iq">
    <div class="head">
      <h2>{{ titles[kind] }}</h2>
      <small>{{ board.version }}</small>
    </div>
    <div v-if="kind === 'todo'" class="bar">
      <strong>{{ visible.length }} 项待处理</strong>
      <select v-model="stage" aria-label="里程碑">
        <option :value="-1">全部阶段</option>
        <option v-for="(s, i) in stages" :key="s" :value="i">{{ s }}</option>
      </select>
    </div>
    <div v-else-if="kind === 'risk'" class="bar">
      <button
        v-for="(l, i) in levels"
        :key="l"
        :data-risk="i"
        :aria-pressed="level === i"
        @click="level = level === i ? -1 : i"
      >
        {{ l }} <b>{{ done.filter((t) => t.level === i).length }}</b>
      </button>
    </div>
    <template v-else>
      <div class="bar">
        <strong>{{ done.length }} / {{ board.rows.length }} 已完成</strong>
        <progress :value="done.length" :max="board.rows.length" /><span
          >{{ pending.length }} 待执行</span
        >
      </div>
      <div class="scroll" tabindex="0" aria-label="按里程碑横向滚动作业矩阵">
        <table>
          <thead>
            <tr>
              <th>领域 / 阶段</th>
              <th v-for="s in stages" :key="s">{{ s }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(g, i) in groups" :key="g">
              <th><small v-if="i > 0 && i < 5">质量控制</small>{{ g }}</th>
              <td v-for="(s, j) in stages" :key="s">
                <button
                  v-for="t in board.rows.filter(
                    (x) => x.stage === j && x.group === i,
                  )"
                  :key="t.id"
                  :data-risk="t.level"
                  @click="open(t)"
                >
                  <small>{{ t.mode }} · {{ levels[t.level] || "待执行" }}</small
                  >{{ t.name }}
                  <small>{{ t.tool }} {{ t.goal }}</small>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <div v-if="kind !== 'matrix'" class="list">
      <button v-for="t in visible" :key="t.id" class="row" @click="open(t)">
        <span
          ><b>{{ t.name }}</b
          ><small
            >{{ stages[t.stage] }} · {{ groups[t.group] }} · {{ t.mode }}</small
          >
          <small v-if="t.result">{{ t.result }}</small></span
        >
        <em :data-risk="t.level">{{ levels[t.level] || "执行" }} ›</em>
      </button>
      <p v-if="!visible.length">当前筛选下暂无作业</p>
    </div>
    <dialog ref="dialog" aria-label="作业详情">
      <form v-if="task" @submit.prevent="save">
        <small
          >{{ board.version }} · {{ stages[task.stage] }} ·
          {{ groups[task.group] }}</small
        >
        <h2>{{ task.name }}</h2>
        <p>
          {{ task.mode }} · {{ task.tool }} · 目标 {{ task.goal || "未配置" }}
        </p>
        <label
          >风险判定
          <select v-model="rating">
            <option v-for="(l, i) in levels" :key="l" :value="i">
              {{ l }}
            </option>
          </select></label
        >
        <label
          >执行结果<textarea
            required
            maxlength="160"
            rows="3"
            v-model="result"
            placeholder="填写指标或问题说明"
          ></textarea>
        </label>
        <small>仅模拟记录，不会调用外部工具或 Agent。</small>
        <div class="bar">
          <button type="button" @click="dialog.close()">取消</button>
          <button class="primary" :disabled="!result.trim()">
            {{ task.level === null ? "模拟完成" : "更新评估" }}
          </button>
        </div>
      </form>
    </dialog>
  </section>
</template>
<style scoped src="./card.css"></style>
