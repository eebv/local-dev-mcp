import {
  buildBrowserTypeExpression,
  chooseBrowserTab,
  evaluateInBrowserTab,
  listBrowserTabs
} from "../../utils/browser-client.js";

export async function browserTypeTool({
  selector,
  text,
  append = false,
  tab_id = "",
  url_contains = ""
}) {
  const tabs = await listBrowserTabs();
  const selected = chooseBrowserTab(tabs, { tab_id, url_contains });
  const result = await evaluateInBrowserTab(
    selected.webSocketDebuggerUrl,
    buildBrowserTypeExpression(selector, text, append)
  );

  return {
    ok: Boolean(result?.ok),
    tab: {
      id: selected.id,
      title: selected.title,
      url: selected.url
    },
    result
  };
}
