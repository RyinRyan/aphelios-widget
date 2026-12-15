import { createApp, h } from "vue";
import { createBoard, versions } from "./model.js";
import "./canvas.css";

const cards = import.meta.glob("./*/Card.vue", {
  eager: true,
  import: "default",
});
const board = createBoard();
const single = new URLSearchParams(location.search).get("widget");
createApp({
  render: () =>
    h("main", [
      h("header", [
        h("b", "iQuality  /  版本质量工作台"),
        h("span", "版本 QA · 模拟数据 · 刷新重置"),
        h(
          "select",
          {
            "aria-label": "演示版本",
            value: board.version,
            onChange: (e) => (board.version = e.target.value),
          },
          versions.map((v) => h("option", v)),
        ),
      ]),
      ...["products", "todo", "risk", "matrix", "desktops"]
        .filter((k) => !single || k === single)
        .map((k) =>
          h(cards["./" + k + "/Card.vue"], {
            board,
            key: k + board.version,
            class: single ? "wide" : k,
          }),
        ),
    ]),
}).mount("#app");
