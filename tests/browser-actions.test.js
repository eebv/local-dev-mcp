import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBrowserClickExpression,
  buildBrowserTypeExpression
} from "../src/utils/browser-client.js";

test("buildBrowserClickExpression embeds selector", () => {
  const expression = buildBrowserClickExpression("#submit-btn");
  assert.match(expression, /submit-btn/);
  assert.match(expression, /querySelector/);
  assert.match(expression, /click/);
});

test("buildBrowserTypeExpression embeds selector and value", () => {
  const expression = buildBrowserTypeExpression("#name", "hello world", false);
  assert.match(expression, /#name/);
  assert.match(expression, /hello world/);
  assert.match(expression, /dispatchEvent/);
});
