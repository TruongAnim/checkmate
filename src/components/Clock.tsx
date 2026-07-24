// src/components/Clock.tsx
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
  return (
    <div className={`rounded px-3 py-2 font-mono text-lg ${isActive ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-300'}`}>
      <div className="text-xs uppercase tracking-wide opacity-70">{label}</div>
      {remainingMs === null ? '∞' : formatTime(remainingMs)}
    </div>
  )
}
