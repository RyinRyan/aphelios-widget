import test from "node:test";
import assert from "node:assert/strict";
import { createBoard, versions } from "./model.js";

test("40 个作业，35 项待办，1 项预警，4 项正常", () => {
  const { rows } = createBoard();
  assert.equal(new Set(rows.map((t) => t.id)).size, 40);
  assert.deepEqual(
    [null, 0, 1, 2].map((l) => rows.filter((t) => t.level === l).length),
    [35, 0, 1, 4],
  );
});
test("同一版本保留修改，版本与独立画布互相隔离", () => {
  const board = createBoard();
  board.rows[0].level = 0;
  board.version = versions[1];
  assert.equal(board.rows[0].level, 2);
  board.version = versions[0];
  assert.equal(board.rows[0].level, 0);
  assert.equal(createBoard().rows[0].level, 2);
});
