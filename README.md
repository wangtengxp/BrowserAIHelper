# AutoFill Agent

<p align="center">
  <strong>智能表单自动填充助手 | Intelligent Form Auto-Fill Assistant</strong>
</p>

<p align="center">
  <a href="#简介">中文</a> | <a href="#introduction">English</a>
</p>

---

## 简介

AutoFill Agent 是一款智能 Chrome 扩展，通过自然语言指令自动填充网页表单。支持上传 Excel/Word 文件解析数据，使用 LLM (OpenAI API 兼容) 理解用户意图并生成填充操作。

### 核心功能

- 🗣️ **自然语言控制** - 用自然语言描述你想填充的内容，AI 自动理解并执行
- 📁 **文件数据导入** - 支持 Excel (.xlsx/.xls) 和 Word (.docx/.doc) 文件上传
- 🤖 **LLM 驱动** - 兼容 OpenAI API 格式的各种大语言模型
- ⚡ **侧边栏 UI** - Chrome 原生侧边栏，不遮挡页面内容
- 🎯 **智能定位** - 自动识别页面表单字段并匹配合适的选择器

---

## 功能特性

| 功能 | 描述 |
|------|------|
| 自然语言填充 | 输入"填写姓名张三，邮箱test@example.com"即可自动填充 |
| 文件数据填充 | 上传 Excel 文件，引用数据自动填充表单 |
| 多种操作类型 | 支持输入、点击、选择、勾选等操作 |
| 自定义 API | 支持配置任意 OpenAI API 兼容的服务端点 |

---

## 安装方法

### 从源码构建

1. **克隆仓库**
   ```bash
   git clone https://github.com/your-username/autofill-agent.git
   cd autofill-agent
   ```

2. **安装依赖**
   ```bash
   npm install
   # 或
   pnpm install
   ```

3. **构建扩展**
   ```bash
   npm run build
   ```

4. **加载到 Chrome**
   - 打开 Chrome，访问 `chrome://extensions/`
   - 开启右上角「开发者模式」
   - 点击「加载已解压的扩展程序」
   - 选择项目的 `dist` 目录

---

## 使用指南

### 基本配置

首次使用需要配置 LLM API：

1. 点击扩展图标打开侧边栏
2. 点击右上角 ⚙️ 设置按钮
3. 配置以下参数：
   - **API 地址**: 默认为 OpenRouter (`https://openrouter.ai/api/v1`)
   - **API Key**: 你的 API 密钥
   - **模型**: 默认为 `anthropic/claude-sonnet-4`

4. 点击「测试连接」验证配置是否正确
5. 保存设置

### 快速开始

1. **打开目标网页** - 导航到需要填充表单的页面
2. **打开侧边栏** - 点击扩展图标
3. **输入指令** - 在输入框中描述填充操作，例如：
   ```
   把姓名填成张三，邮箱填成 zhangsan@example.com
   ```
4. **执行填充** - 点击「执行」按钮，AI 会自动定位字段并填充

### 文件上传

支持上传 Excel 文件作为数据源：

1. 点击「上传文件」按钮
2. 选择 .xlsx 或 .xls 文件
3. 文件解析后，可在指令中引用数据：
   ```
   用第一行数据填写表单
   ```

---

## 技术架构

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Sidepanel     │     │  Content Script │     │    LLM API      │
│   (React UI)    │────▶│  (DOM 操作)      │     │  (OpenAI 兼容)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       ▲                       │
        │                       │                       │
        ▼                       │                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Zustand Store  │     │  Chrome Message │     │   Fill Plan     │
│  (状态管理)      │     │  (消息通信)      │     │   (填充计划)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### 工作流程

1. 用户在侧边栏输入自然语言指令
2. 扩展提取当前页面的表单字段信息
3. 构建包含页面上下文的提示词发送给 LLM
4. LLM 返回结构化的填充操作计划 (FillPlan)
5. Content Script 执行填充操作

---

## 开发指南

### 环境要求

- Node.js >= 18
- npm >= 9 或 pnpm >= 8

### 开发命令

```bash
# 开发模式 (热更新)
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 生成图标
npm run generate-icons
```

### 项目结构

```
autofill-agent/
├── src/
│   ├── sidepanel/           # 侧边栏 UI
│   │   ├── App.tsx          # 主组件
│   │   ├── main.tsx         # 入口文件
│   │   └── components/      # UI 组件
│   │       ├── CommandInput.tsx  # 指令输入
│   │       ├── FileUpload.tsx    # 文件上传
│   │       └── Settings.tsx      # 设置面板
│   ├── content/             # Content Script
│   │   └── index.ts         # DOM 操作逻辑
│   ├── services/            # 服务层
│   │   └── llm.ts           # LLM API 调用
│   ├── store/               # 状态管理
│   │   ├── useFileStore.ts  # 文件状态
│   │   └── useSettingsStore.ts  # 设置状态
│   ├── types/               # TypeScript 类型
│   │   └── index.ts
│   └── utils/               # 工具函数
│       ├── fileParser.ts    # 文件解析
│       └── messaging.ts     # 消息通信
├── public/
│   └── icons/               # 扩展图标
├── manifest.json            # Chrome 扩展配置
├── vite.config.ts           # Vite 配置
└── package.json
```

### 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.x | UI 框架 |
| TypeScript | 5.x | 类型安全 |
| Vite | 7.x | 构建工具 |
| CRXJS | 2.x | Chrome 扩展支持 |
| Zustand | 5.x | 状态管理 |
| Tailwind CSS | 4.x | 样式 |
| xlsx | 0.18.x | Excel 解析 |

---

## 常见问题

### Q: 支持哪些 LLM 服务？

A: 只要兼容 OpenAI API 格式 (`/chat/completions` 端点) 的服务都可以使用，包括：
- OpenAI
- OpenRouter
- Azure OpenAI
- 本地部署的模型 (如 Ollama、vLLM 等)

### Q: 为什么某些字段无法填充？

A: 可能的原因：
1. 页面动态加载，字段尚未出现
2. 字段位于 iframe 中
3. 页面使用了 Shadow DOM
4. 选择器无法正确定位

### Q: 数据安全吗？

A: 所有数据仅在本地处理，API Key 存储在浏览器 localStorage 中。填充指令会发送到配置的 LLM API 端点，请确保信任你的 API 服务商。

---

## 贡献指南

欢迎提交 Issue 和 Pull Request！

详见 [CONTRIBUTING.md](./CONTRIBUTING.md)

---

## 许可证

[MIT License](./LICENSE)

---

---

# Introduction

AutoFill Agent is an intelligent Chrome extension that automatically fills web forms using natural language instructions. It supports uploading Excel/Word files for data parsing and uses LLM (OpenAI API compatible) to understand user intent and generate fill operations.

### Core Features

- 🗣️ **Natural Language Control** - Describe what you want to fill in natural language
- 📁 **File Data Import** - Support for Excel (.xlsx/.xls) and Word (.docx/.doc) file uploads
- 🤖 **LLM Powered** - Compatible with various LLMs that support OpenAI API format
- ⚡ **Sidebar UI** - Native Chrome sidebar, doesn't block page content
- 🎯 **Smart Targeting** - Automatically identifies form fields and generates appropriate selectors

---

## Installation

### Build from Source

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/autofill-agent.git
   cd autofill-agent
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load into Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked"
   - Select the `dist` directory of the project

---

## Usage

### Initial Setup

Configure your LLM API on first use:

1. Click the extension icon to open the sidebar
2. Click the ⚙️ settings button in the top right
3. Configure the following:
   - **API URL**: Default is OpenRouter (`https://openrouter.ai/api/v1`)
   - **API Key**: Your API key
   - **Model**: Default is `anthropic/claude-sonnet-4`

4. Click "Test Connection" to verify
5. Save settings

### Quick Start

1. **Open target page** - Navigate to a page with a form to fill
2. **Open sidebar** - Click the extension icon
3. **Enter instruction** - Describe your fill operation, for example:
   ```
   Fill name with "John" and email with "john@example.com"
   ```
4. **Execute** - Click the "Execute" button, AI will locate fields and fill them

### File Upload

Upload Excel files as data source:

1. Click the "Upload File" button
2. Select a .xlsx or .xls file
3. After parsing, reference the data in your instructions:
   ```
   Fill the form with data from the first row
   ```

---

## FAQ

### Q: Which LLM services are supported?

A: Any service compatible with OpenAI API format (`/chat/completions` endpoint), including:
- OpenAI
- OpenRouter
- Azure OpenAI
- Locally deployed models (Ollama, vLLM, etc.)

### Q: Why can't some fields be filled?

A: Possible reasons:
1. Dynamic page loading, field not yet appeared
2. Field is inside an iframe
3. Page uses Shadow DOM
4. Selector cannot correctly locate the element

### Q: Is my data secure?

A: All data is processed locally. API keys are stored in browser localStorage. Fill instructions are sent to your configured LLM API endpoint - please ensure you trust your API provider.

---

## Contributing

Issues and Pull Requests are welcome!

See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

---

## License

[MIT License](./LICENSE)