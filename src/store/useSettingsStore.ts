import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface LLMConfig {
  baseUrl: string
  apiKey: string
  model: string
}

interface SettingsState extends LLMConfig {
  isConfigured: () => boolean
  setBaseUrl: (url: string) => void
  setApiKey: (key: string) => void
  setModel: (model: string) => void
  setConfig: (config: Partial<LLMConfig>) => void
  reset: () => void
}

const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1'
const DEFAULT_MODEL = 'anthropic/claude-sonnet-4'

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      baseUrl: DEFAULT_BASE_URL,
      apiKey: '',
      model: DEFAULT_MODEL,

      isConfigured: () => {
        const state = get()
        return !!state.apiKey && !!state.baseUrl && !!state.model
      },

      setBaseUrl: (baseUrl) => set({ baseUrl }),
      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model }),
      setConfig: (config) => set(config),
      reset: () => set({
        baseUrl: DEFAULT_BASE_URL,
        apiKey: '',
        model: DEFAULT_MODEL,
      }),
    }),
    {
      name: 'autofill-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
)