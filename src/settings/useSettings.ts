// src/settings/useSettings.ts
import { useContext } from 'react'
import { SettingsContext, type SettingsContextValue } from './SettingsProvider'

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext)
  if (!value) throw new Error('useSettings must be used inside a SettingsProvider')
  return value
}
