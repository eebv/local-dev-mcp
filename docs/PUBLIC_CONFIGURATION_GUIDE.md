# Public Configuration Guide

这个仓库是一个**可公开上传版**，默认做了两件事：

1. 去掉本地个人环境路径
2. 用可运行的示例配置代替真实项目配置

## 1. `config/roots.json`

默认值：

```json
{
  "allowed_roots": ["__PROJECT_ROOT__"],
  "allowed_write_roots": ["__PROJECT_ROOT__"]
}
```

含义：

- `__PROJECT_ROOT__` 会在运行时自动替换为当前仓库根目录
- 所以仓库 clone 下来后，默认只能在仓库自身范围内读写

如果你要改成自己的工作区，请把它替换为你的真实路径，例如：

```json
{
  "allowed_roots": ["D:\\workspaces\\my-projects"],
  "allowed_write_roots": ["D:\\workspaces\\my-projects"]
}
```

## 2. `config/projects.json`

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

你需要至少修改这些：

- `name`
- `cwd`
- `start.file`
- `stop.file`
- `status.port`

## 3. 浏览器配置

默认浏览器调试地址：

- `http://127.0.0.1:9223`

你需要自己启动一个 Chrome/Chromium 实例，并带 remote debugging 参数，例如：

```powershell
chrome.exe --remote-debugging-port=9223 --user-data-dir="C:\\temp\\mcp-browser"
```

## 4. 示例文件

仓库里提供了：

- `config/roots.example.json`
- `config/projects.example.json`
- `scripts/example-project-start.cmd`
- `scripts/example-project-stop.cmd`

它们的作用是：

- 提供公开、可读、可修改的模板
- 避免把作者本地环境路径直接公开出去

## 5. 如果你想拿它直接做自己的本地版

建议流程：

1. clone 仓库
2. 先跑：
   - `npm install`
   - `npm run check`
   - `npm test`
3. 再按你的机器修改：
   - `config/roots.json`
   - `config/projects.json`
4. 启动浏览器调试端口
5. 启动 MCP：
   - `node main.js`
