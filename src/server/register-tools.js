import { z } from "zod";
import { readFileTool } from "../tools/filesystem/read-file.js";
import { listDirTool } from "../tools/filesystem/list-dir.js";
import { writeFileTool } from "../tools/filesystem/write-file.js";
import { applyPatchFileTool } from "../tools/filesystem/apply-patch-file.js";
import { searchFilesTool } from "../tools/search/search-files.js";
import { runPowerShellTool } from "../tools/shell/run-powershell.js";
import { tailFileTool } from "../tools/shell/tail-file.js";
import { projectStatusTool } from "../tools/project/project-status.js";
import { projectStartTool } from "../tools/project/project-start.js";
import { projectStopTool } from "../tools/project/project-stop.js";
import { httpRequestTool } from "../tools/network/http-request.js";
import { browserListTabsTool } from "../tools/browser/browser-list-tabs.js";
import { browserReadTool } from "../tools/browser/browser-read.js";
import { browserOpenTool } from "../tools/browser/browser-open.js";
import { browserClickTool } from "../tools/browser/browser-click.js";
import { browserTypeTool } from "../tools/browser/browser-type.js";
import { browserScreenshotTool } from "../tools/browser/browser-screenshot.js";
import { textResult } from "../utils/result.js";

export function registerTools(server) {
  server.registerTool(
    "read_file",
    {
      description: "读取工作区内的文本文件。适合代码、Markdown、日志与配置文件。",
      inputSchema: z.object({
        file_path: z.string().describe("需要读取的绝对路径")
      })
    },
    async (input) => textResult(readFileTool(input))
  );

  server.registerTool(
    "list_dir",
    {
      description: "列出目录内容，返回文件名、类型、大小、修改时间。",
      inputSchema: z.object({
        dir_path: z.string().describe("需要列出的绝对目录路径")
      })
    },
    async (input) => textResult(listDirTool(input))
  );

  server.registerTool(
    "write_file",
    {
      description: "在允许的写入根目录内直接写文件。适合生成或覆盖小中型文本文件。",
      inputSchema: z.object({
        file_path: z.string().describe("需要写入的绝对路径"),
        content: z.string().describe("完整文件内容"),
        create_dirs: z.boolean().optional().describe("若父目录不存在，是否自动创建"),
        mode: z.enum(["overwrite", "append"]).optional().describe("overwrite=覆盖，append=追加")
      })
    },
    async (input) => textResult(writeFileTool(input))
  );

  server.registerTool(
    "apply_patch_file",
    {
      description: "对单个已存在文件做结构化文本替换补丁。比 unified diff 更适合弱工具模型。",
      inputSchema: z.object({
        file_path: z.string().describe("需要打补丁的绝对路径"),
        dry_run: z.boolean().optional().describe("只计算补丁结果，不真正写回"),
        patches: z.array(
          z.object({
            old_text: z.string().describe("待替换的原文本"),
            new_text: z.string().describe("替换后的新文本"),
            replace_all: z.boolean().optional().describe("是否替换全部匹配")
          })
        ).describe("按顺序执行的补丁列表")
      })
    },
    async (input) => textResult(applyPatchFileTool(input))
  );

  server.registerTool(
    "search_files",
    {
      description: "在工作区目录内搜索文本，内部优先使用 ripgrep。",
      inputSchema: z.object({
        query: z.string().describe("搜索关键词或模式"),
        root_path: z.string().describe("搜索根目录"),
        file_glob: z.string().optional().describe("可选 glob，如 *.js")
      })
    },
    async (input) => textResult(await searchFilesTool(input))
  );

  server.registerTool(
    "run_powershell",
    {
      description: "执行低风险 PowerShell 命令。默认禁止明显破坏性命令。",
      inputSchema: z.object({
        command: z.string().describe("PowerShell 命令"),
        cwd: z.string().optional().describe("可选工作目录"),
        timeout_ms: z.number().int().positive().optional().describe("超时时间毫秒")
      })
    },
    async (input) => textResult(await runPowerShellTool(input))
  );

  server.registerTool(
    "tail_file",
    {
      description: "读取日志/文本文件尾部若干行。",
      inputSchema: z.object({
        file_path: z.string().describe("日志文件路径"),
        lines: z.number().int().positive().optional().describe("需要读取的尾部行数")
      })
    },
    async (input) => textResult(tailFileTool(input))
  );

  server.registerTool(
    "http_request",
    {
      description: "发起开发调试用途的 HTTP 请求。默认限制在 localhost / 内网开发主机范围。",
      inputSchema: z.object({
        url: z.string().describe("完整 URL"),
        method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"]).optional().describe("HTTP 方法"),
        headers: z.record(z.string(), z.string()).optional().describe("请求头"),
        body: z.string().optional().describe("请求体文本"),
        timeout_ms: z.number().int().positive().optional().describe("超时毫秒"),
        max_response_chars: z.number().int().positive().optional().describe("最多返回的响应文本长度")
      })
    },
    async (input) => textResult(await httpRequestTool(input))
  );

  server.registerTool(
    "browser_list_tabs",
    {
      description: "读取固定 9223 浏览器当前标签页列表。",
      inputSchema: z.object({})
    },
    async () => textResult(await browserListTabsTool())
  );

  server.registerTool(
    "browser_read",
    {
      description: "读取固定 9223 浏览器中的页面文本。默认读取第一个 page 标签，也可按 tab_id 或 url_contains 指定。",
      inputSchema: z.object({
        tab_id: z.string().optional().describe("可选标签 ID"),
        url_contains: z.string().optional().describe("可选 URL 关键字匹配"),
        include_html: z.boolean().optional().describe("是否附带裁剪后的 HTML"),
        max_text_chars: z.number().int().positive().optional().describe("最大文本长度"),
        max_html_chars: z.number().int().positive().optional().describe("最大 HTML 长度")
      })
    },
    async (input) => textResult(await browserReadTool(input))
  );

  server.registerTool(
    "browser_open",
    {
      description: "在固定 9223 浏览器中新开一个标签页。",
      inputSchema: z.object({
        url: z.string().describe("要打开的 URL")
      })
    },
    async (input) => textResult(await browserOpenTool(input))
  );

  server.registerTool(
    "browser_click",
    {
      description: "在固定 9223 浏览器中按 CSS selector 点击页面元素。",
      inputSchema: z.object({
        selector: z.string().describe("CSS 选择器"),
        tab_id: z.string().optional().describe("可选标签 ID"),
        url_contains: z.string().optional().describe("可选 URL 关键字匹配")
      })
    },
    async (input) => textResult(await browserClickTool(input))
  );

  server.registerTool(
    "browser_type",
    {
      description: "在固定 9223 浏览器中按 CSS selector 给输入元素填值。",
      inputSchema: z.object({
        selector: z.string().describe("CSS 选择器"),
        text: z.string().describe("要输入的文本"),
        append: z.boolean().optional().describe("是否追加到现有值后面"),
        tab_id: z.string().optional().describe("可选标签 ID"),
        url_contains: z.string().optional().describe("可选 URL 关键字匹配")
      })
    },
    async (input) => textResult(await browserTypeTool(input))
  );

  server.registerTool(
    "browser_screenshot",
    {
      description: "对固定 9223 浏览器当前页面截图并保存到本地文件。",
      inputSchema: z.object({
        output_file: z.string().describe("截图输出文件绝对路径"),
        format: z.enum(["png", "jpeg", "webp"]).optional().describe("截图格式"),
        tab_id: z.string().optional().describe("可选标签 ID"),
        url_contains: z.string().optional().describe("可选 URL 关键字匹配")
      })
    },
    async (input) => textResult(await browserScreenshotTool(input))
  );

  server.registerTool(
    "project_status",
    {
      description: "读取白名单项目当前状态。第一版支持按端口检测。",
      inputSchema: z.object({
        project_name: z.string().describe("项目名称")
      })
    },
    async (input) => textResult(await projectStatusTool(input))
  );

  server.registerTool(
    "project_start",
    {
      description: "启动白名单项目。仅允许配置文件中登记的项目。",
      inputSchema: z.object({
        project_name: z.string().describe("项目名称")
      })
    },
    async (input) => textResult(await projectStartTool(input))
  );

  server.registerTool(
    "project_stop",
    {
      description: "停止白名单项目。仅允许配置文件中登记的项目。",
      inputSchema: z.object({
        project_name: z.string().describe("项目名称")
      })
    },
    async (input) => textResult(await projectStopTool(input))
  );
}
