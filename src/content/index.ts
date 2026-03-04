import type { FillPlan, FillAction, ChromeMessage, ChromeResponse, FillResult } from '@/types'

// Content script 加载完成日志
console.log('[AutoFill] Content script 已加载')

/**
 * 执行单个填充操作
 */
function executeAction(action: FillAction): { success: boolean; error?: string } {
  try {
    const element = document.querySelector(action.selector)
    if (!element) {
      return { success: false, error: `未找到元素: ${action.selector}` }
    }

    switch (action.action) {
      case 'setValue':
        if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
          element.value = String(action.value ?? '')
          element.dispatchEvent(new Event('input', { bubbles: true }))
          element.dispatchEvent(new Event('change', { bubbles: true }))
        } else {
          return { success: false, error: `元素不是输入框: ${action.selector}` }
        }
        break

      case 'click':
        if (element instanceof HTMLElement) {
          element.click()
        } else {
          return { success: false, error: `元素不可点击: ${action.selector}` }
        }
        break

      case 'select':
        if (element instanceof HTMLSelectElement) {
          element.value = String(action.value ?? '')
          element.dispatchEvent(new Event('change', { bubbles: true }))
        } else {
          return { success: false, error: `元素不是下拉框: ${action.selector}` }
        }
        break

      case 'check':
        if (element instanceof HTMLInputElement && element.type === 'checkbox') {
          element.checked = true
          element.dispatchEvent(new Event('change', { bubbles: true }))
        } else {
          return { success: false, error: `元素不是复选框: ${action.selector}` }
        }
        break

      case 'uncheck':
        if (element instanceof HTMLInputElement && element.type === 'checkbox') {
          element.checked = false
          element.dispatchEvent(new Event('change', { bubbles: true }))
        } else {
          return { success: false, error: `元素不是复选框: ${action.selector}` }
        }
        break

      case 'focus':
        if (element instanceof HTMLElement) {
          element.focus()
        } else {
          return { success: false, error: `元素无法聚焦: ${action.selector}` }
        }
        break

      case 'blur':
        if (element instanceof HTMLElement) {
          element.blur()
        } else {
          return { success: false, error: `元素无法失焦: ${action.selector}` }
        }
        break

      case 'wait':
        // wait 操作在 executeFillPlan 中处理，这里不需要做什么
        break

      default:
        return { success: false, error: `未知操作类型: ${action.action}` }
    }

    return { success: true }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : '操作执行失败' }
  }
}

/**
 * 执行填充计划
 */
async function executeFillPlan(plan: FillPlan): Promise<ChromeResponse<FillResult>> {
  const errors: string[] = []
  let filledCount = 0

  for (const action of plan.actions) {
    // 处理延迟
    if (action.delay && action.delay > 0) {
      await new Promise(resolve => setTimeout(resolve, action.delay))
    }

    // wait 操作本身就是延迟
    if (action.action === 'wait') {
      await new Promise(resolve => setTimeout(resolve, (action.value as number) || 0))
      continue
    }

    const result = executeAction(action)
    if (result.success) {
      filledCount++
    } else {
      errors.push(result.error ?? '未知错误')
    }
  }

  return {
    success: errors.length === 0,
    data: { filledCount, errors: errors.length > 0 ? errors : undefined },
    error: errors.length > 0 ? errors.join('; ') : undefined,
  }
}

// 监听来自 sidepanel 的消息
chrome.runtime.onMessage.addListener(
  (message: ChromeMessage, _sender, sendResponse: (response: ChromeResponse) => void) => {
    if (message.type === 'EXECUTE_FILL_PLAN') {
      executeFillPlan(message.payload as FillPlan)
        .then(sendResponse)
        .catch(error => sendResponse({
          success: false,
          error: error instanceof Error ? error.message : '执行填充计划失败',
        }))
      return true // 保持消息通道开启，用于异步响应
    }
  }
)