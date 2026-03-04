import { useCallback } from 'react'
import { useFileStore } from '@/store/useFileStore'

export function FileUpload() {
  const { setFile, setParsedData, isProcessing, setIsProcessing } = useFileStore()

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()

      const files = e.dataTransfer.files
      if (files.length === 0) return

      const file = files[0]
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ]

      if (!validTypes.includes(file.type)) {
        alert('请上传 Excel (.xlsx, .xls) 或 Word (.doc, .docx) 文件')
        return
      }

      setIsProcessing(true)
      try {
        setFile(file)
        // 文件解析逻辑将在 fileParser.ts 中实现
        // const data = await parseFile(file)
        // setParsedData(data)
      } catch (error) {
        console.error('文件解析失败:', error)
        alert('文件解析失败，请重试')
      } finally {
        setIsProcessing(false)
      }
    },
    [setFile, setParsedData, setIsProcessing]
  )

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setIsProcessing(true)
      try {
        setFile(file)
        // 文件解析逻辑将在 fileParser.ts 中实现
      } catch (error) {
        console.error('文件解析失败:', error)
        alert('文件解析失败，请重试')
      } finally {
        setIsProcessing(false)
      }
    },
    [setFile, setParsedData, setIsProcessing]
  )

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h2 className="text-sm font-medium text-gray-700 mb-3">上传数据文件</h2>

      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer"
      >
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="mt-2 text-sm text-gray-600">
          拖拽文件到此处，或
          <label className="text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
            <span>点击选择</span>
            <input
              type="file"
              className="hidden"
              accept=".xlsx,.xls,.doc,.docx"
              onChange={handleFileSelect}
            />
          </label>
        </p>
        <p className="mt-1 text-xs text-gray-500">支持 Excel, Word 文件</p>
      </div>

      {isProcessing && (
        <div className="mt-3 flex items-center justify-center text-sm text-blue-600">
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          正在处理...
        </div>
      )}
    </div>
  )
}