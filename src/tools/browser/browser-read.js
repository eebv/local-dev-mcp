import { chooseBrowserTab, evaluateInBrowserTab, listBrowserTabs } from "../../utils/browser-client.js";

export async function browserReadTool({
  tab_id = "",
  url_contains = "",
  include_html = false,
  max_text_chars = 12000,
  max_html_chars = 12000
}) {
  const tabs = await listBrowserTabs();
  const selected = chooseBrowserTab(tabs, { tab_id, url_contains });

  const expression = `(() => {
    const bodyText = document.body ? document.body.innerText || "" : "";
    const html = document.documentElement ? document.documentElement.outerHTML || "" : "";
    return {
      title: document.title || "",
      url: location.href,
      text: bodyText.slice(0, ${Number(max_text_chars)}),
      html: ${include_html ? `html.slice(0, ${Number(max_html_chars)})` : '""'}
    };
  })()`;

  const result = await evaluateInBrowserTab(selected.webSocketDebuggerUrl, expression);
  return {
    ok: true,
    tab: {
      id: selected.id,
      title: selected.title,
      url: selected.url
    },
    title: result?.title ?? "",
    url: result?.url ?? selected.url,
    text: result?.text ?? "",
    html: result?.html ?? ""
  };
}
