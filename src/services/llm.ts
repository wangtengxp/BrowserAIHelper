import { useSettingsStore } from '@/store/useSettingsStore'
import type { PageInfo, FillPlan } from '@/types'

/**
 * 构建页面信息的提示词部分
 */
function buildPageContextPrompt(pageInfo: PageInfo): string {
  let context = `当前页面信息：
- URL: ${pageInfo.url}
- 标题: ${pageInfo.title}`

  if (pageInfo.formFields && pageInfo.formFields.length > 0) {
    context += '\n\n页面表单字段：'
    pageInfo.formFields.forEach((field, index) => {
      context += `\n${index + 1}. ${field.label || field.name || field.id || '未命名字段'}`
      // 添加选择器信息
      const selectors = []
      if (field.id) selectors.push(`#${field.id}`)
      if (field.name) selectors.push(`[name="${field.name}"]`)
      context += ` (选择器: ${selectors.join(', ') || '无'}`
      context += `, 类型: ${field.type}`
      if (field.placeholder) {
        context += `, 提示: "${field.placeholder}"`
      }
      if (field.options && field.options.length > 0) {
        context += `, 选项: [${field.options.slice(0, 5).join(', ')}${field.options.length > 5 ? '...' : ''}]`
      }
      context += ')'
    })
  }

  return context
}

/**
 * 构建系统提示词
 */
function buildSystemPrompt(pageInfo: PageInfo): string {
  return `你是一个网页自动化助手。根据用户的指令生成表单填充操作的 JSON。

${buildPageContextPrompt(pageInfo)}

可用操作类型：
- setValue: 设置输入框的值 (需要 selector 和 value)
- click: 点击元素 (需要 selector)
- select: 选择下拉框选项 (需要 selector 和 value)
- check: 勾选复选框 (需要 selector)
- uncheck: 取消勾选 (需要 selector)
- focus: 聚焦元素 (需要 selector)
- blur: 失焦元素 (需要 selector)
- wait: 等待指定毫秒 (需要 value 为毫秒数)

选择器规则（按优先级）：
1. 优先使用 id 选择器: #elementId
2. 其次使用 name 属性: [name="fieldName"]
3. 使用 label 关联: label:has-text("标签文本") + 对应输入框
4. 使用语义化选择器: input[type="text"], button.submit 等

输出格式（仅输出 JSON，不要包含其他内容，不要使用 markdown 代码块）：
{
  "actions": [
    { "action": "setValue", "selector": "#search", "value": "搜索内容" },
    { "action": "click", "selector": "button[type='submit']" }
  ]
}

注意事项：
1. 每个操作必须包含 action 和 selector 字段
2. setValue 和 select 操作需要 value 字段
3. wait 操作的 value 是毫秒数
4. 可选的 delay 字段可以在操作前延迟
5. 直接输出 JSON，不要添加 \`\`\`json 等标记`
}

/**
 * 调用 LLM API
 */
export async function callLLM(userCommand: string, pageInfo: PageInfo): Promise<FillPlan> {
  const { baseUrl, apiKey, model } = useSettingsStore.getState()

  if (!apiKey) {
    throw new Error('请先在设置中配置 API Key')
  }

  const systemPrompt = buildSystemPrompt(pageInfo)

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userCommand },
      ],
      temperature: 0.1,
      max_tokens: 2000,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`API 调用失败: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('API 返回内容为空')
  }

  // 解析 JSON 响应
  return parseFillPlan(content)
}

/**
 * 从 LLM 响应中解析 FillPlan
 */
function parseFillPlan(content: string): FillPlan {
  // 移除可能的 markdown 代码块标记
  let cleaned = content.trim()
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7)
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3)
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3)
  }
  cleaned = cleaned.trim()

  try {
    const plan = JSON.parse(cleaned) as FillPlan
    if (!plan.actions || !Array.isArray(plan.actions)) {
      throw new Error('响应格式错误：缺少 actions 数组')
    }
    return plan
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new Error(`JSON 解析失败: ${err.message}\n原始响应: ${cleaned}`)
    }
    throw err
  }
}

/**
 * 测试 API 连接
 */
export async function testConnection(config: { baseUrl: string; apiKey: string; model: string }): Promise<boolean> {
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
      }),
    })
    return response.ok
  } catch {
    return false
  }
}