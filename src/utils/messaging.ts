import type { PageInfo, FormFieldInfo, ChromeMessage, ChromeResponse } from '@/types'

/**
 * 获取当前活动标签页
 * 使用 lastFocusedWindow: true 获取用户正在浏览的窗口（而非 sidepanel 窗口）
 */
export async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true })
    return tab ?? null
  } catch {
    return null
  }
}

/**
 * 在目标 tab 中执行脚本并返回结果
 * 使用 chrome.scripting.executeScript API，绕过 content script 加载时序问题
 *
 * 注意：func 会被序列化为字符串在目标页面执行，因此：
 * 1. 闭包变量不可用 - 必须通过 args 参数传递
 * 2. 构建压缩后变量名会变化 - 不要在 func 内引用外部变量
 */
export async function executeInTab<T>(
  tabId: number,
  func: () => T
): Promise<{ success: boolean; data?: T; error?: string }>;
export async function executeInTab<T, A extends unknown[]>(
  tabId: number,
  func: (...args: A) => T,
  args: A
): Promise<{ success: boolean; data?: T; error?: string }>;
export async function executeInTab<T, A extends unknown[]>(
  tabId: number,
  func: (...args: A) => T,
  args?: A
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func,
      args: args ?? ([] as unknown as A),
    })
    return { success: true, data: result.result as T | undefined }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '执行脚本失败',
    }
  }
}

/**
 * 在目标页面执行脚本代码
 * 通过 args 参数安全地传递代码字符串到目标页面上下文
 */
export async function executeScriptInTab(
  tabId: number,
  code: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func: (scriptCode: string) => {
        try {
          const fn = new Function(scriptCode)
          fn()
          return { executed: true }
        } catch (err) {
          return { executed: false, error: err instanceof Error ? err.message : '脚本执行失败' }
        }
      },
      args: [code],
    })

    if (result.result?.executed === false) {
      return { success: false, error: result.result.error }
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '执行脚本失败',
    }
  }
}

/**
 * 页面信息提取函数（在目标页面上下文中执行）
 */
function extractPageInfoInContext(): PageInfo {
  // 提取表单字段
  const fields: FormFieldInfo[] = []

  // 查找元素关联 label
  function findLabel(el: HTMLElement): string | undefined {
    if (el.id) {
      const label = document.querySelector(`label[for="${el.id}"]`)
      if (label) return label.textContent?.trim() || undefined
    }
    const parentLabel = el.closest('label')
    if (parentLabel) return parentLabel.textContent?.trim() || undefined
    const prevSibling = el.previousElementSibling
    if (prevSibling?.tagName === 'LABEL') return prevSibling.textContent?.trim() || undefined
    const ariaLabel = el.getAttribute('aria-label')
    if (ariaLabel) return ariaLabel
    return undefined
  }

  // 获取所有输入元素
  const inputs = document.querySelectorAll<HTMLInputElement>('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"])')
  const selects = document.querySelectorAll<HTMLSelectElement>('select')
  const textareas = document.querySelectorAll<HTMLTextAreaElement>('textarea')

  inputs.forEach((el) => {
    fields.push({
      type: el.type || 'text',
      name: el.name || '',
      id: el.id || '',
      label: findLabel(el),
      placeholder: el.placeholder || undefined,
    })
  })

  selects.forEach((el) => {
    const options = Array.from(el.options).map((opt) => opt.text)
    fields.push({
      type: 'select',
      name: el.name || '',
      id: el.id || '',
      label: findLabel(el),
      options,
    })
  })

  textareas.forEach((el) => {
    fields.push({
      type: 'textarea',
      name: el.name || '',
      id: el.id || '',
      label: findLabel(el),
      placeholder: el.placeholder || undefined,
    })
  })

  return {
    url: window.location.href,
    title: document.title,
    formFields: fields,
  }
}

/**
 * 获取目标页面的信息
 */
export async function getPageInfoInTab(tabId: number): Promise<{ success: boolean; data?: PageInfo; error?: string }> {
  return executeInTab(tabId, extractPageInfoInContext)
}

/**
 * 发送消息到 content script
 */
export async function sendToContentScript<T>(
  tabId: number,
  message: ChromeMessage
): Promise<ChromeResponse<T>> {
  try {
    const response = await chrome.tabs.sendMessage(tabId, message)
    return response as ChromeResponse<T>
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '发送消息失败',
    }
  }
}

