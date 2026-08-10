// src/components/Clock.tsx
const LOW_TIME_MS = 30_000

interface ClockProps {
  label: string
  remainingMs: number | null
  isActive: boolean
}

function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function Clock({ label, remainingMs, isActive }: ClockProps) {
  const isLow = remainingMs !== null && remainingMs <= LOW_TIME_MS
  const tone = isActive
    ? isLow
      ? 'bg-red-600 text-white'
      : 'bg-blue-600 text-white'
    : 'bg-neutral-800/80 text-neutral-400'

  return (
    <div className={`flex items-baseline justify-between rounded-lg px-3 py-2 transition-colors ${tone}`}>
      <span className="text-xs uppercase tracking-wide opacity-70">{label}</span>
      <span className="font-mono text-2xl font-semibold tabular-nums">
        {remainingMs === null ? '∞' : formatTime(remainingMs)}
      </span>
    </div>
  )
}
