// 文件类型定义
export type FileType = 'excel' | 'word'

// 表单字段信息（用于传递给 LLM）
export interface FormFieldInfo {
  type: string
  name: string
  id: string
  label?: string
  placeholder?: string
  options?: string[] // 用于 select 元素
}

// 页面信息（用于构建提示词）
export interface PageInfo {
  url: string
  title: string
  formFields: FormFieldInfo[]
}

// 表单字段类型（内部使用，包含 DOM 元素引用）
export interface FormField {
  element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  type: string
  name: string
  id: string
  label?: string
  placeholder?: string
}

// 填充规则类型
export interface FillRule {
  fieldId: string
  fieldName: string
  value: string | number | boolean
  confidence: number
}

// 指令解析结果
export interface CommandResult {
  success: boolean
  message: string
  filledFields?: number
  errors?: string[]
}

// 消息类型 (用于 content script 通信)
export type MessageType =
  | 'PARSE_COMMAND'
  | 'FILL_FORM'
  | 'EXTRACT_FORM_FIELDS'
  | 'GET_PAGE_INFO'
  | 'EXECUTE_SCRIPT'
  | 'EXECUTE_FILL_PLAN'

export interface ChromeMessage<T = unknown> {
  type: MessageType
  payload?: T
}

export interface ChromeResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

// 填充操作类型
export type FillActionType =
  | 'setValue'      // 设置输入框值
  | 'click'         // 点击元素
  | 'select'        // 选择下拉框选项
  | 'check'         // 勾选复选框
  | 'uncheck'       // 取消勾选
  | 'focus'         // 聚焦元素
  | 'blur'          // 失焦元素
  | 'wait'          // 等待

export interface FillAction {
  action: FillActionType
  selector: string      // CSS 选择器
  value?: string | number | boolean  // 操作值
  delay?: number        // 延迟毫秒
}

export interface FillPlan {
  actions: FillAction[]
}

export interface FillResult {
  filledCount: number
  errors?: string[]
}