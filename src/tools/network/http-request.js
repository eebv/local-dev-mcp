import { loadRootsConfig } from "../../utils/config.js";

const allowedMethods = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]);

function isAllowedHost(hostname) {
  const { allowed_request_hosts: rules = [] } = loadRootsConfig();
  const lower = String(hostname).toLowerCase();
  return rules.some((rule) => {
    const normalizedRule = String(rule).toLowerCase();
    return lower === normalizedRule || lower.startsWith(normalizedRule);
  });
}

function simplifyHeaders(headers) {
  const output = {};
  headers.forEach((value, key) => {
    output[key] = value;
  });
  return output;
}

export async function httpRequestTool({
  url,
  method = "GET",
  headers = {},
  body = "",
  timeout_ms = 15000,
  max_response_chars = 12000
}) {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
  }
  if (!isAllowedHost(parsed.hostname)) {
    throw new Error(`Host is outside allowed request hosts: ${parsed.hostname}`);
  }

  const upperMethod = String(method).toUpperCase();
  if (!allowedMethods.has(upperMethod)) {
    throw new Error(`Unsupported HTTP method: ${upperMethod}`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeout_ms);

  try {
    const response = await fetch(parsed, {
      method: upperMethod,
      headers,
      body: ["GET", "HEAD"].includes(upperMethod) ? undefined : body,
      signal: controller.signal
    });

    const rawText = await response.text();
    const truncated = rawText.length > max_response_chars;
    const responseText = truncated ? rawText.slice(0, max_response_chars) : rawText;

    return {
      ok: response.ok,
      url: parsed.toString(),
      method: upperMethod,
      status: response.status,
      status_text: response.statusText,
      headers: simplifyHeaders(response.headers),
      body_truncated: truncated,
      body_text: responseText
    };
  } catch (error) {
    if (error?.name === "AbortError") {
      return {
        ok: false,
        url: parsed.toString(),
        method: upperMethod,
        timeout: true,
        status: null,
        status_text: "timeout",
        headers: {},
        body_truncated: false,
        body_text: ""
      };
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
