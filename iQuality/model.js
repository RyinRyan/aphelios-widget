import { reactive } from "vue";

export const stages = [
  "立项",
  "RP/PDCP",
  "PI Planning / TR3",
  "迭代出口",
  "PI出口 / TR5",
  "RR / ADCP",
  "中期审视 / 结项",
  "生命周期",
];
export const groups = [
  "质量策划",
  "流程合规审核",
  "过程质量评估",
  "交付件审核",
  "合同质量评估",
  "质量改进",
];
export const levels = ["阻断", "预警", "正常"];
export const versions = [
  "V300R021C10",
  "V300R021C09",
  "V300R021C08",
  "V300R021C07",
];

function seed() {
  const rows = [];
  function add(group, stages, name, tool, mode = "AI", goal = "", result = "") {
    for (const stage of String(stages))
      rows.push({
        id: rows.length + 1,
        group,
        stage: Number(stage),
        name,
        tool,
        mode,
        goal,
        level: result ? (group === 3 ? 1 : 2) : null,
        result,
      });
  }
  add(0, 0, "历史经验典型问题管理", "eproject", "AI", "不重犯", "0 · 基线内");
  add(0, 0, "质量策略与目标制定", "eproject", "IT+AI", "", "100% 达成");
  add(0, 0, "策划导入分析", "eproject", "IT+AI", "", "变更率 3.2%");
  add(0, 0, "合同签署审核", "PPM", "IT");
  add(0, 1, "策略与目标分解", "eproject", "IT");
  add(0, 1, "专项 / 领域 / 特性策划", "eproject", "IT+AI");
  add(0, 7, "RR 后缺陷去除率", "BUBI", "AI", "92%");
  add(1, 0, "OBP 过程合规审核", "OBP", "AI", "", "100% 合规");
  add(1, 3, "过程监控与度量分析", "BUBI", "IT+AI", "0 风险");
  add(1, 3, "问题单合规审核", "Fracas");
  add(1, 6, "OBP 过程合规审核", "OBP");
  add(
    2,
    12,
    "需求设计过程质量评估",
    "eproject",
    "AI",
    "分解 100% · 变更率 <10%",
  );
  add(2, 2345, "策划闭环评估", "eproject", "IT+AI", "100%");
  add(2, 3, "迭代评估", "评估 App", "IT+AI", "5 星");
  add(2, 3, "代码检视", "代码检视", "AI", "100% 闭环");
  add(2, 4, "产品缺陷评估", "Fracas", "AI", "0 阻塞");
  add(2, 45, "质量评估（QAB）", "QAB", "IT");
  add(2, 5, "下游问题分析", "Fracas", "AI", "30%");
  add(2, 7, "GA 后致命严重问题", "BUBI", "IT+AI", "全量 30% · 未关闭 50%");
  add(3, 0, "OBP 交付件审核", "OBP", "AI", "", "82% · 规格书 Rev2 未提交");
  add(3, 12, "需求设计合规审核", "eproject", "AI", "≥80%");
  add(3, 16, "OBP 交付件审核", "OBP");
  add(3, 2, "测试策略方案审核", "测试策略");
  add(4, 6, "合同一次评估", "PPM", "IT");
  add(4, 7, "合同二次评估", "PPM", "IT");
  [
    "短板进展",
    "六西格玛",
    "质量回溯",
    "QCC",
    "海纳",
    "TRIZ",
    "FMEA",
    "共性问题分析改进",
  ].forEach((name, i) =>
    add(
      5,
      i,
      name,
      "改进平台",
      i ? "IT+AI" : "AI",
      ["100% 闭环", "系统性质量改进", "不重犯"][i],
    ),
  );
  return rows.sort((a, b) => a.group - b.group || a.stage - b.stage);
}

export function createBoard() {
  const data = Object.fromEntries(versions.map((v) => [v, seed()]));
  return reactive({
    version: versions[0],
    get rows() {
      return data[this.version];
    },
  });
}
