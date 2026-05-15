import test from "node:test";
import assert from "node:assert/strict";
import { chooseBrowserTab } from "../src/utils/browser-client.js";

test("chooseBrowserTab returns first tab by default", () => {
  const tabs = [
    { id: "1", url: "https://a.com", title: "A", type: "page" },
    { id: "2", url: "https://b.com", title: "B", type: "page" }
  ];
  const selected = chooseBrowserTab(tabs, {});
  assert.equal(selected.id, "1");
});

test("chooseBrowserTab selects by tab_id", () => {
  const tabs = [
    { id: "1", url: "https://a.com", title: "A", type: "page" },
    { id: "2", url: "https://b.com", title: "B", type: "page" }
  ];
  const selected = chooseBrowserTab(tabs, { tab_id: "2" });
  assert.equal(selected.id, "2");
});

test("chooseBrowserTab selects by url_contains", () => {
  const tabs = [
    { id: "1", url: "https://a.com", title: "A", type: "page" },
    { id: "2", url: "https://b.com/hello", title: "B", type: "page" }
  ];
  const selected = chooseBrowserTab(tabs, { url_contains: "hello" });
  assert.equal(selected.id, "2");
});
