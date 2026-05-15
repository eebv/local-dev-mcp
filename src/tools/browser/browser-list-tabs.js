import { listBrowserTabs } from "../../utils/browser-client.js";

export async function browserListTabsTool() {
  const tabs = await listBrowserTabs();
  return {
    ok: true,
    count: tabs.length,
    tabs: tabs.map((tab) => ({
      id: tab.id,
      title: tab.title,
      url: tab.url
    }))
  };
}
