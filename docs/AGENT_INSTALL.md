# Agent Install Guide

这个文件是给**其他 agent / 宿主**看的安装说明。目标是让另一个代理拿到仓库后，能直接把它挂进自己的 MCP 配置里。

## 1. 基础要求

- Node.js 18+
- Windows PowerShell（当前仓库默认按 Windows 开发工作流设计）
- 可选：
  - `rg`（ripgrep），用于更好的搜索体验
  - 一个开启 remote debugging 的 Chrome/Chromium，用于浏览器工具

## 2. 安装步骤

```powershell
git clone <your-repo-url>
cd local-dev-mcp
npm install
npm run check
npm test
```

## 3. 必改配置

### `config/roots.json`

默认只允许访问当前仓库根目录：

```json
{
  "allowed_roots": ["__PROJECT_ROOT__"],
  "allowed_write_roots": ["__PROJECT_ROOT__"]
}
```

如果要让 MCP 管理更大的工作区，请改成你的真实目录。

### `config/projects.json`

当前附带的是示例项目：

```json
{
  "name": "example-local-project",
  "cwd": "__PROJECT_ROOT__",
  "start": { "type": "cmd", "file": "scripts\\example-project-start.cmd" },
  "stop": { "type": "cmd", "file": "scripts\\example-project-stop.cmd" },
  "status": { "type": "port", "port": 3003 }
}
```

要替换成你自己的：

- 项目名
- 工作目录
- 启动脚本
- 停止脚本
- 状态检测端口

## 4. 浏览器工具前置条件

默认浏览器调试地址：

- `http://127.0.0.1:9223`

你需要自行启动浏览器，例如：

```powershell
chrome.exe --remote-debugging-port=9223 --user-data-dir="C:\\temp\\mcp-browser"
```

## 5. 启动 MCP

```powershell
node main.js
```

## 6. 挂到常见宿主

### Claude / Claude Code

在配置文件中加入一个 MCP server 条目，核心是：

```json
{
  "mcpServers": {
    "local-dev-mcp": {
      "command": "node",
      "args": ["<absolute-path-to-repo>\\main.js"]
    }
  }
}
```

### Codex CLI

```powershell
codex mcp add local-dev-mcp -- node <absolute-path-to-repo>\\main.js
```

## 7. 适合让 agent 先测什么

建议先测这 4 个：

1. `read_file`
2. `list_dir`
3. `search_files`
4. `run_powershell`

然后再测：

5. `http_request`
6. `browser_read`
7. `project_status`

## 8. 常见问题

### `Path is outside allowed roots`

说明 `config/roots.json` 没配到你的真实工作目录。

### `fetch failed`

如果出现在浏览器工具里，通常说明：

- `9223` 没启动
- 或浏览器 remote debugging 没开

### `Script not found`

说明 `config/projects.json` 里的项目脚本路径没改成你自己的。

## 9. 设计取向

这个 MCP 不是全权限桌面代理，而是一个**开发型、本地白名单优先、兼容弱工具模型的 MCP**。

所以它默认选择：

- 窄工具职责
- 白名单路径
- 白名单项目
- 低风险命令优先
- 写文件和补丁能力分离
