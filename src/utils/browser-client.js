import { loadRootsConfig } from "./config.js";

function getBrowserBaseUrl() {
  const config = loadRootsConfig();
  return config.browser_debug_base_url || "http://127.0.0.1:9223";
}

function normalizeTab(rawTab) {
  return {
    id: rawTab.id,
    type: rawTab.type,
    title: rawTab.title,
    url: rawTab.url,
    webSocketDebuggerUrl: rawTab.webSocketDebuggerUrl
  };
}

export async function listBrowserTabs() {
  const baseUrl = getBrowserBaseUrl();
  const response = await fetch(`${baseUrl}/json/list`);
  if (!response.ok) {
    throw new Error(`Failed to list browser tabs: ${response.status} ${response.statusText}`);
  }
  const tabs = await response.json();
  return tabs
    .map(normalizeTab)
    .filter((tab) => tab.type === "page");
}

export function chooseBrowserTab(tabs, { tab_id = "", url_contains = "" } = {}) {
  if (!Array.isArray(tabs) || tabs.length === 0) {
    throw new Error("No browser tabs available");
  }

  if (tab_id) {
    const direct = tabs.find((tab) => tab.id === tab_id);
    if (!direct) {
      throw new Error(`Browser tab not found: ${tab_id}`);
    }
    return direct;
  }

  if (url_contains) {
    const matched = tabs.find((tab) => String(tab.url).includes(url_contains));
    if (!matched) {
      throw new Error(`No browser tab URL contains: ${url_contains}`);
    }
    return matched;
  }

  return tabs[0];
}

export async function evaluateInBrowserTab(webSocketDebuggerUrl, expression, timeoutMs = 12000) {
  return sendBrowserCommand(
    webSocketDebuggerUrl,
    "Runtime.evaluate",
    {
      expression,
      returnByValue: true
    },
    timeoutMs
  ).then((payload) => payload?.result?.result?.value);
}

export async function sendBrowserCommand(webSocketDebuggerUrl, method, params = {}, timeoutMs = 12000) {
  if (!webSocketDebuggerUrl) {
    throw new Error("Missing webSocketDebuggerUrl on selected browser tab");
  }

  return await new Promise((resolve, reject) => {
    const ws = new WebSocket(webSocketDebuggerUrl);
    const timer = setTimeout(() => {
      try {
        ws.close();
      } catch {
        // ignore
      }
      reject(new Error("Browser evaluate timed out"));
    }, timeoutMs);

    ws.addEventListener("error", (event) => {
      clearTimeout(timer);
      reject(new Error(`Browser websocket error: ${event.type}`));
    });

    ws.addEventListener("open", () => {
      ws.send(JSON.stringify({
        id: 1,
        method,
        params
      }));
    });

    ws.addEventListener("message", (event) => {
      let payload;
      try {
        payload = JSON.parse(String(event.data));
      } catch {
        return;
      }

      if (payload.id !== 1) {
        return;
      }

      clearTimeout(timer);
      try {
        ws.close();
      } catch {
        // ignore
      }

      if (payload.error) {
        reject(new Error(`Browser evaluate failed: ${JSON.stringify(payload.error)}`));
        return;
      }
      resolve(payload);
    });
  });
}

export async function openBrowserUrl(url) {
  const baseUrl = getBrowserBaseUrl();
  const encoded = encodeURIComponent(url);
  let response = await fetch(`${baseUrl}/json/new?${encoded}`, { method: "PUT" });
  if (!response.ok) {
    response = await fetch(`${baseUrl}/json/new?${encoded}`);
  }
  if (!response.ok) {
    throw new Error(`Failed to open browser URL: ${response.status} ${response.statusText}`);
  }
  return normalizeTab(await response.json());
}

export function buildBrowserClickExpression(selector) {
  const encodedSelector = JSON.stringify(selector);
  return `(() => {
    const el = document.querySelector(${encodedSelector});
    if (!el) {
      return { ok: false, reason: "selector_not_found", selector: ${encodedSelector} };
    }
    el.click();
    return { ok: true, selector: ${encodedSelector}, tag: el.tagName };
  })()`;
}

export function buildBrowserTypeExpression(selector, text, append = false) {
  const encodedSelector = JSON.stringify(selector);
  const encodedText = JSON.stringify(text);
  return `(() => {
    const el = document.querySelector(${encodedSelector});
    if (!el) {
      return { ok: false, reason: "selector_not_found", selector: ${encodedSelector} };
    }
    const target = el;
    const nextValue = ${append ? "(target.value || '') + " + encodedText : encodedText};
    target.focus();
    target.value = nextValue;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, selector: ${encodedSelector}, value: target.value };
  })()`;
}
