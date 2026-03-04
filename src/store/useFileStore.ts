import { create } from 'zustand'

export interface ParsedData {
  headers: string[]
  rows: Record<string, string | number | boolean>[]
  source: 'excel' | 'word'
}

interface FileState {
  file: File | null
  parsedData: ParsedData | null
  isProcessing: boolean
  setFile: (file: File | null) => void
  setParsedData: (data: ParsedData | null) => void
  setIsProcessing: (status: boolean) => void
  reset: () => void
}

export const useFileStore = create<FileState>((set) => ({
  file: null,
  parsedData: null,
  isProcessing: false,
  setFile: (file) => set({ file }),
  setParsedData: (parsedData) => set({ parsedData }),
  setIsProcessing: (isProcessing) => set({ isProcessing }),
  reset: () => set({ file: null, parsedData: null, isProcessing: false }),
}))