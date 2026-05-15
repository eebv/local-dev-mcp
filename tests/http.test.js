import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { httpRequestTool } from "../src/tools/network/http-request.js";

let server;
let port;

test.before(async () => {
  server = http.createServer((req, res) => {
    if (req.method === "GET" && req.url === "/hello") {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("hello-from-http-test");
      return;
    }

    if (req.method === "POST" && req.url === "/echo") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk.toString();
      });
      req.on("end", () => {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ received: body }));
      });
      return;
    }

    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not-found");
  });

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      port = server.address().port;
      resolve();
    });
  });
});

test.after(async () => {
  if (!server) return;
  await new Promise((resolve) => server.close(resolve));
});

test("http_request performs GET on allowed local host", async () => {
  const result = await httpRequestTool({
    url: `http://127.0.0.1:${port}/hello`
  });
  assert.equal(result.ok, true);
  assert.equal(result.status, 200);
  assert.match(result.body_text, /hello-from-http-test/);
});

test("http_request performs POST on allowed local host", async () => {
  const result = await httpRequestTool({
    url: `http://127.0.0.1:${port}/echo`,
    method: "POST",
    headers: {
      "content-type": "text/plain"
    },
    body: "payload-123"
  });
  assert.equal(result.ok, true);
  assert.equal(result.status, 200);
  assert.match(result.body_text, /payload-123/);
});
