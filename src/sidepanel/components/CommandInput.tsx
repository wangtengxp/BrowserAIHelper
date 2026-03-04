import { useState } from 'react'
import { useFileStore } from '@/store/useFileStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { callLLM } from '@/services/llm'
import { getActiveTab, getPageInfoInTab, sendToContentScript } from '@/utils/messaging'

export function CommandInput() {
  const [command, setCommand] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { parsedData } = useFileStore()
  const { isConfigured } = useSettingsStore()

  const handleSubmit = async () => {
    if (!command.trim()) {
      setError('请输入指令')
      return
    }

    if (!isConfigured()) {
      setError('请先在设置中配置 API')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // 1. 获取活动标签页
      const tab = await getActiveTab()
      if (!tab?.id) {
        throw new Error('未找到活动标签页')
      }

      // 2. 获取页面信息（使用 scripting API 直接执行）
      const pageInfoResult = await getPageInfoInTab(tab.id)
      if (!pageInfoResult.success || !pageInfoResult.data) {
        throw new Error(pageInfoResult.error || '无法获取页面信息')
      }

      // 3. 构建 prompt（如果有文件数据，包含在指令中）
      let enhancedCommand = command
      if (parsedData && parsedData.rows.length > 0) {
        enhancedCommand = `数据文件内容：
${JSON.stringify(parsedData.rows[0], null, 2)}

用户指令：${command}`
      }

      // 4. 调用 LLM 生成填充计划（JSON 格式）
      const fillPlan = await callLLM(enhancedCommand, pageInfoResult.data)

      // 5. 通过 content script 执行填充计划（绕过 CSP 限制）
      const execResult = await sendToContentScript(tab.id, {
        type: 'EXECUTE_FILL_PLAN',
        payload: fillPlan,
      })
      if (!execResult.success) {
        throw new Error(execResult.error || '脚本执行失败')
      }

      // 成功提示
      setCommand('')
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : '执行失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h2 className="text-sm font-medium text-gray-700 mb-3">输入填充指令</h2>

      <div className="space-y-3">
        <textarea
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="例如：在搜索框中输入「产品名称」，然后点击搜索按钮..."
          className="w-full h-24 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none placeholder:text-gray-400 disabled:bg-gray-100"
          disabled={isLoading}
        />

        {/* 错误提示 */}
        {error && (
          <div className="p-2 rounded-lg text-xs bg-red-50 text-red-700">
            {error}
          </div>
        )}

        {/* 文件数据提示 */}
        {parsedData && parsedData.rows.length > 0 && (
          <div className="p-2 rounded-lg text-xs bg-blue-50 text-blue-700">
            已加载 {parsedData.rows.length} 条数据（{parsedData.source}）
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">按 ⌘/Ctrl + Enter 提交</span>
          <button
            onClick={handleSubmit}
            disabled={!command.trim() || isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? '执行中...' : '执行填充'}
          </button>
        </div>
      </div>

      {/* 快捷指令模板 */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <h3 className="text-xs font-medium text-gray-500 mb-2">快捷指令</h3>
        <div className="flex flex-wrap gap-2">
          {[
            '自动填充所有表单',
            '填充姓名和电话',
            '填充地址信息',
          ].map((template) => (
            <button
              key={template}
              onClick={() => setCommand(template)}
              disabled={isLoading}
              className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              {template}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}