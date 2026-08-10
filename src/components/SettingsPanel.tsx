// src/components/SettingsPanel.tsx
import { useSettings } from '../settings/useSettings'
import { BOARD_THEMES } from '../settings/boardThemes'

interface ToggleProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1 text-sm text-neutral-300">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-blue-600' : 'bg-neutral-700'}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-4.5' : 'left-0.5'}`}
        />
      </button>
    </label>
  )
}

export function SettingsPanel() {
  const { settings, updateSettings } = useSettings()

  return (
    <div className="rounded-lg bg-neutral-900/70 p-3">
      <Toggle label="Sound" checked={settings.sound} onChange={(sound) => updateSettings({ sound })} />
      <Toggle
        label="Evaluation bar"
        checked={settings.showEvalBar}
        onChange={(showEvalBar) => updateSettings({ showEvalBar })}
      />
      <Toggle
        label="Show legal moves"
        checked={settings.showLegalMoves}
        onChange={(showLegalMoves) => updateSettings({ showLegalMoves })}
      />
      <div className="mt-2">
        <p className="mb-1 text-xs uppercase tracking-wide text-neutral-500">Board</p>
        <div className="grid grid-cols-4 gap-1.5">
          {BOARD_THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              title={theme.label}
              aria-label={`${theme.label} board`}
              aria-pressed={settings.boardTheme === theme.id}
              onClick={() => updateSettings({ boardTheme: theme.id })}
              className={`h-8 overflow-hidden rounded ring-offset-2 ring-offset-neutral-900 transition ${
                settings.boardTheme === theme.id ? 'ring-2 ring-blue-500' : 'ring-1 ring-white/10'
              }`}
            >
              <span className="flex h-full w-full">
                <span className="h-full w-1/2" style={{ backgroundColor: theme.light }} />
                <span className="h-full w-1/2" style={{ backgroundColor: theme.dark }} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
