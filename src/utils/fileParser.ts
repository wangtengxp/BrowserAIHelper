import * as XLSX from 'xlsx'
import type { ParsedData } from '@/store/useFileStore'

/**
 * 解析 Excel 文件
 * @param file - Excel 文件对象
 * @returns 解析后的数据结构
 */
export async function parseExcel(file: File): Promise<ParsedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'array' })

        // 获取第一个工作表
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]

        // 转换为 JSON 格式
        const jsonData = XLSX.utils.sheet_to_json<Record<string, string | number | boolean>>(
          worksheet,
          { header: 1 }
        )

        if (jsonData.length === 0) {
          reject(new Error('Excel 文件为空'))
          return
        }

        // 第一行作为表头
        const headers = Object.values(jsonData[0]).map(String)
        const rows = jsonData.slice(1).map((row) => {
          const obj: Record<string, string | number | boolean> = {}
          headers.forEach((header, index) => {
            obj[header] = Object.values(row)[index] ?? ''
          })
          return obj
        })

        resolve({
          headers,
          rows,
          source: 'excel',
        })
      } catch (error) {
        reject(new Error(`Excel 解析失败: ${error instanceof Error ? error.message : '未知错误'}`))
      }
    }

    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsArrayBuffer(file)
  })
}

/**
 * 解析 Word 文件 (仅提取文本内容)
 * @param file - Word 文件对象
 * @returns 解析后的数据结构
 */
export async function parseWord(file: File): Promise<ParsedData> {
  // Word 文件解析需要额外处理
  // 由于 docx 是 zip 格式，我们可以尝试提取其中的文本
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer
        const uint8Array = new Uint8Array(arrayBuffer)

        // 简单解析：查找文本内容
        // 实际项目中建议使用 mammoth.js 库进行更完善的解析
        const text = new TextDecoder('utf-8').decode(uint8Array)

        // 提取可读文本 (简化版本)
        const cleanText = text
          .replace(/[^\u4e00-\u9fa5\u0020-\u007E\n]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()

        resolve({
          headers: ['内容'],
          rows: [{ 内容: cleanText }],
          source: 'word',
        })
      } catch (error) {
        reject(new Error(`Word 解析失败: ${error instanceof Error ? error.message : '未知错误'}`))
      }
    }

    reader.onerror = () => reject(new Error('文件读取失败'))
    reader.readAsArrayBuffer(file)
  })
}

/**
 * 根据文件类型自动选择解析器
 * @param file - 文件对象
 * @returns 解析后的数据结构
 */
export async function parseFile(file: File): Promise<ParsedData> {
  const extension = file.name.split('.').pop()?.toLowerCase()

  switch (extension) {
    case 'xlsx':
    case 'xls':
      return parseExcel(file)
    case 'docx':
    case 'doc':
      return parseWord(file)
    default:
      throw new Error(`不支持的文件类型: ${extension}`)
  }
}