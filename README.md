# local-dev-mcp

一个偏开发工作流的本地 MCP 服务，重点服务于：

- 读文件
- 列目录
- 搜索代码
- 执行低风险 PowerShell
- 查看日志
- 调本地 HTTP 接口
- 读取/操作已开启调试端口的浏览器
- 控制白名单项目的启动/停止/状态

这个仓库的设计目标是：

- **只读优先**
- **高风险操作后置**
- **兼容不同质量的宿主模型/中转模型**
- **通过白名单和窄工具职责提高稳定性**

## 当前工具

- `read_file`
- `list_dir`
- `write_file`
- `apply_patch_file`
- `search_files`
- `run_powershell`
- `tail_file`
- `http_request`
- `browser_list_tabs`
- `browser_read`
- `browser_open`
- `browser_click`
- `browser_type`
- `browser_screenshot`
- `project_status`
- `project_start`
- `project_stop`

## 兼容性设计

这个项目默认按“中转模型较多、工具调用能力参差不齐”来设计，所以第一版有几个明确取向：

- 工具职责尽量窄，避免一个工具做太多隐式动作
- 工具结果统一返回稳定 JSON 文本，减少不同模型对复杂结构的误解
- 文件/目录/搜索/日志/项目状态分开，便于弱工具模型逐步调用
- 写文件与补丁分开：
  - `write_file` 适合整文件写入
  - `apply_patch_file` 适合结构化查找替换
- HTTP 请求单独收口为 `http_request`
- 浏览器能力固定依赖一个已开启调试端口的 Chrome 实例
- 项目控制只走白名单，避免模型直接执行任意启动/停止脚本
- `run_powershell` 默认阻止明显破坏性命令

## 目录

- `config/roots.json`：允许访问的路径根
- `config/projects.json`：白名单项目表
- `config/*.example.json`：通用示例配置
- `src/server/`：MCP server 入口
- `src/tools/`：各工具模块
- `tests/`：测试
- `docs/PUBLIC_CONFIGURATION_GUIDE.md`：公开版配置说明
- `docs/AGENT_INSTALL.md`：给其他 agent / 宿主的快速安装说明

## 启动

```powershell
node main.js
```

或双击：

- `启动.bat`

## 测试

```powershell
npm test
```

```powershell
npm run check
```

## 默认配置如何工作

仓库内默认使用了占位路径：

- `__PROJECT_ROOT__`

程序会在运行时把它替换为当前仓库根目录，所以你 clone 下来后，**即使不改配置也能先跑通基础测试**。

### 你应该配置的位置

1. `config/roots.json`
   - 控制允许读写的根路径
   - 默认值只允许当前仓库目录
   - 如果你想让它管理更大的工作区，请把这里改成你的实际工作目录

2. `config/projects.json`
   - 控制白名单项目
   - 当前仓库附带的是示例项目：
     - `example-local-project`
   - 你需要把它改成你自己的项目路径、启动脚本和停止脚本

3. 浏览器调试端口
   - 默认配置为：
     - `http://127.0.0.1:9223`
   - 你需要自行启动一个开启 remote debugging 的 Chrome/Chromium

更详细说明见：

- [`docs/PUBLIC_CONFIGURATION_GUIDE.md`](docs/PUBLIC_CONFIGURATION_GUIDE.md)
- [`docs/AGENT_INSTALL.md`](docs/AGENT_INSTALL.md)

## 注意

- 第一版不提供**无边界任意写文件**
- 当前读写范围默认限制在当前仓库根目录
- `run_powershell` 默认阻止明显破坏性命令
- `project_*` 只允许调用 `config/projects.json` 白名单中的项目
- 浏览器工具依赖一个已开启调试端口的浏览器实例

## 已完成的真实验证

当前已做真实 MCP 协议级验证：

- `read_file`
- `list_dir`
- `search_files`
- `run_powershell`
- `tail_file`
- `write_file`
- `apply_patch_file`
- `http_request`
- `project_status`
- `project_start`
- `browser_list_tabs`
- `browser_read`
- `browser_open`
- `browser_click`
- `browser_type`
- `browser_screenshot`

浏览器交互闭环已实测通过：

- 打开测试页
- 输入文本
- 点击按钮
- 读回页面结果
- 本地落盘截图

## `http_request`

适合：

- 本地接口调试
- 健康检查
- 开发环境 API 探测

当前边界：

- 只支持 `http/https`
- 默认限制到：
  - `localhost`
  - `127.0.0.1`
  - 常见内网段
- 适合开发环境，不把它做成无边界代理

## 浏览器工具

### `browser_list_tabs`

读取调试端口下当前标签页列表。

### `browser_read`

读取页面文本，支持：

- 默认第一个 page 标签
- 按 `tab_id`
- 按 `url_contains`

### `browser_open`

在浏览器中新开标签页。

### `browser_click`

按 CSS selector 点击元素。

### `browser_type`

按 CSS selector 给输入框/文本域填值。

### `browser_screenshot`

对当前标签页截图并保存到本地文件。

## 写入类工具

### `write_file`

适合：

- 新建文件
- 整体覆盖
- 直接追加

输入核心字段：

- `file_path`
- `content`
- `create_dirs`
- `mode`：`overwrite | append`

### `apply_patch_file`

适合：

- 对已存在文件做小范围修改
- 结构化查找替换
- 比 unified diff 更适合弱工具模型

输入核心字段：

- `file_path`
- `patches`
  - `old_text`
  - `new_text`
  - `replace_all`
- `dry_run`

## 公开仓库说明

这个目录是一个**可公开上传版**：

- 不包含本地工作区续接文件
- 不包含你个人机器上的绝对路径
- 不包含真实项目绑定路径
- 用示例配置和占位说明代替本地私有环境
