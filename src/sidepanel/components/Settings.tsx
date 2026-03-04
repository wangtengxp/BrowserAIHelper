import { useState } from 'react'
import { useSettingsStore } from '@/store/useSettingsStore'
import { testConnection } from '@/services/llm'

export function Settings() {
  const { baseUrl, apiKey, model, setBaseUrl, setApiKey, setModel, reset } = useSettingsStore()
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null)

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setTestResult('error')
      return
    }

    setIsTesting(true)
    setTestResult(null)

    const success = await testConnection({ baseUrl, apiKey, model })
    setTestResult(success ? 'success' : 'error')
    setIsTesting(false)
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h2 className="text-sm font-medium text-gray-700 mb-4">模型配置</h2>

      <div className="space-y-4">
        {/* API Base URL */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            API 端点
          </label>
          <input
            type="url"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder="https://openrouter.ai/api/v1"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="mt-1 text-xs text-gray-400">
            支持 OpenAI 兼容格式，如 OpenRouter、本地模型等
          </p>
        </div>

        {/* API Key */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Model */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            模型名称
          </label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="anthropic/claude-sonnet-4"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="mt-1 text-xs text-gray-400">
            例如：anthropic/claude-sonnet-4、openai/gpt-4o
          </p>
        </div>

        {/* 测试结果 */}
        {testResult && (
          <div
            className={`p-2 rounded-lg text-xs ${
              testResult === 'success'
                ? 'bg-green-50 text-green-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {testResult === 'success' ? '连接成功！' : '连接失败，请检查配置'}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleTest}
            disabled={isTesting || !apiKey.trim()}
            className="flex-1 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isTesting ? '测试中...' : '测试连接'}
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            重置
          </button>
        </div>
      </div>
    </div>
  )
}