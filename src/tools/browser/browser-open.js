import { openBrowserUrl } from "../../utils/browser-client.js";

export async function browserOpenTool({ url }) {
  const tab = await openBrowserUrl(url);
  return {
    ok: true,
    tab: {
      id: tab.id,
      title: tab.title,
      url: tab.url
    }
  };
}
