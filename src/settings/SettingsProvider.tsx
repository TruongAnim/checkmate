// src/settings/SettingsProvider.tsx
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadSettings, writeSettings, type Settings } from './settings'

export interface SettingsContextValue {
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings)

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }))
  }, [])

  // Persisting is a side effect, so it stays out of the state updater (React may run those twice).
  useEffect(() => {
    writeSettings(settings)
  }, [settings])

  const value = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
