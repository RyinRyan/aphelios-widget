<script setup>
import { ref } from "vue";
defineProps({
  desktop: Boolean,
  urls: { type: Object, default: () => ({}) },
  board: Object,
});
const catalog = {
  产品质量管理: [
    "质量策划",
    "质量评估2.0",
    "PI/RR评审服务",
    "TR电子流",
    "DCP电子流",
    "例外管理",
    "Fracas",
    "客满管理",
  ],
  设计质量: ["需求设计评估", "设计评审", "规格书审核"],
  开发质量: ["代码检视", "缺陷分析", "构建质量"],
  测试质量: ["测试策略", "测试执行", "回归分析"],
};
const lines = [
  "无线",
  "数通",
  "云核",
  "计算",
  "光产品线",
  "数存",
  "公开",
  "服务与软件",
].map((x) => x + " QA 桌面");
const active = ref("产品质量管理"),
  missing = ref("");
function visit(name, url) {
  missing.value = "";
  if (/^https?:\/\//i.test(url))
    window.open(url, "_blank", "noopener,noreferrer");
  else missing.value = name + " 暂未配置系统地址";
}
</script>
<template>
  <section class="iq">
    <div class="head">
      <h2>{{ desktop ? "产品线 QA 桌面" : "全产品集成入口" }}</h2>
      <small>演示入口</small>
    </div>
    <div v-if="!desktop" class="bar">
      <button
        v-for="(_, key) in catalog"
        :key="key"
        :aria-pressed="active === key"
        @click="
          active = key;
          missing = '';
        "
      >
        {{ key }}
      </button>
    </div>
    <div class="tiles">
      <button
        v-for="name in desktop ? lines : catalog[active]"
        :key="name"
        @click="visit(name, urls[name])"
      >
        <i>{{ name[0] }}</i>{{ name }}<span>↗</span>
      </button>
    </div>
    <p v-if="missing" role="status">{{ missing }}</p>
  </section>
</template>
<style scoped src="./card.css"></style>
