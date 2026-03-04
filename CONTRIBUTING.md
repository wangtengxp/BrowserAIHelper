# Contributing Guide / 贡献指南

感谢你考虑为 AutoFill Agent 做贡献！

Thank you for considering contributing to AutoFill Agent!

---

## 如何贡献 / How to Contribute

### 报告 Bug / Reporting Bugs

如果你发现了 bug，请通过 [GitHub Issues](../../issues) 提交报告，包含以下信息：

If you find a bug, please report it via [GitHub Issues](../../issues) with the following information:

- 问题描述 / Description of the problem
- 复现步骤 / Steps to reproduce
- 预期行为 / Expected behavior
- 实际行为 / Actual behavior
- 浏览器版本 / Browser version
- 截图（如有）/ Screenshots (if any)

### 提交功能请求 / Submitting Feature Requests

欢迎提出新功能建议！请在 Issue 中详细描述：

New feature suggestions are welcome! Please describe in detail in an Issue:

- 功能描述 / Feature description
- 使用场景 / Use case
- 预期效果 / Expected outcome

### 提交代码 / Submitting Code

1. **Fork 仓库**
   ```bash
   git clone https://github.com/your-username/autofill-agent.git
   ```

2. **创建分支**
   ```bash
   git checkout -b feature/your-feature-name
   # 或
   git checkout -b fix/your-bug-fix
   ```

3. **安装依赖**
   ```bash
   npm install
   ```

4. **开发测试**
   ```bash
   npm run dev
   ```

5. **构建验证**
   ```bash
   npm run build
   ```

6. **提交代码**

   请遵循以下 commit 规范：

   Please follow these commit conventions:

   | 类型 | 说明 |
   |------|------|
   | `feat` | 新功能 / New feature |
   | `fix` | Bug 修复 / Bug fix |
   | `docs` | 文档更新 / Documentation update |
   | `style` | 代码格式调整 / Code style changes |
   | `refactor` | 重构 / Code refactoring |
   | `perf` | 性能优化 / Performance improvement |
   | `test` | 测试相关 / Test related |
   | `chore` | 构建/工具相关 / Build/tooling |

   示例 / Example:
   ```
   feat: add support for CSV file upload
   fix: resolve field detection issue in Shadow DOM
   docs: update installation guide
   ```

7. **推送并创建 PR**
   ```bash
   git push origin feature/your-feature-name
   ```

   然后在 GitHub 上创建 Pull Request。

---

## 代码规范 / Code Standards

### TypeScript

- 使用 TypeScript，避免 `any` 类型
- 为所有函数和变量添加类型注解
- 接口定义放在 `src/types/` 目录

### React

- 使用函数组件和 Hooks
- 组件命名使用 PascalCase
- Props 接口以 `Props` 结尾，如 `ButtonProps`

### 样式

- 使用 Tailwind CSS
- 遵循移动优先的响应式设计原则

### 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 变量 | camelCase | `userName` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| 函数 | camelCase | `handleSubmit` |
| 组件 | PascalCase | `FileUpload` |
| 文件 (组件) | PascalCase | `FileUpload.tsx` |
| 文件 (工具) | camelCase | `fileParser.ts` |

---

## 项目结构 / Project Structure

```
src/
├── sidepanel/        # 侧边栏 UI 组件
├── content/          # Content Script (DOM 操作)
├── services/         # 服务层 (API 调用等)
├── store/            # Zustand 状态管理
├── types/            # TypeScript 类型定义
└── utils/            # 工具函数
```

---

## 开发提示 / Development Tips

- 使用 `npm run dev` 启动开发服务器，支持热更新
- 修改 `manifest.json` 后需要重新构建
- Content Script 修改后需要刷新扩展

---

再次感谢你的贡献！

Thank you again for your contribution!