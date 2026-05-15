import fs from "node:fs";
import path from "node:path";
import {
  chooseBrowserTab,
  listBrowserTabs,
  sendBrowserCommand
} from "../../utils/browser-client.js";
import { assertWritablePath } from "../../utils/paths.js";

export async function browserScreenshotTool({
  output_file,
  format = "png",
  tab_id = "",
  url_contains = ""
}) {
  const tabs = await listBrowserTabs();
  const selected = chooseBrowserTab(tabs, { tab_id, url_contains });
  const safeOutput = assertWritablePath(output_file);
  fs.mkdirSync(path.dirname(safeOutput), { recursive: true });

  const payload = await sendBrowserCommand(
    selected.webSocketDebuggerUrl,
    "Page.captureScreenshot",
    { format }
  );

  const base64Data = payload?.result?.data;
  if (!base64Data) {
    throw new Error("Browser screenshot returned no data");
  }
  fs.writeFileSync(safeOutput, Buffer.from(base64Data, "base64"));

  return {
    ok: true,
    tab: {
      id: selected.id,
      title: selected.title,
      url: selected.url
    },
    output_file: safeOutput,
    format
  };
}
