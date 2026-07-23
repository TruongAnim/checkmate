interface ToneStep {
  frequency: number
  startOffsetMs: number
  durationMs: number
}

let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  if (audioContext.state === 'suspended') {
    void audioContext.resume()
  }
  return audioContext
}

function playTones(steps: ToneStep[]) {
  const ctx = getAudioContext()
  const now = ctx.currentTime
  for (const step of steps) {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = step.frequency
    const startTime = now + step.startOffsetMs / 1000
    const endTime = startTime + step.durationMs / 1000
    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.exponentialRampToValueAtTime(0.2, startTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(startTime)
    oscillator.stop(endTime)
  }
}

export function playMoveSound() {
  playTones([{ frequency: 440, startOffsetMs: 0, durationMs: 80 }])
}

export function playCaptureSound() {
  playTones([{ frequency: 330, startOffsetMs: 0, durationMs: 100 }])
}

export function playCheckSound() {
  playTones([
    { frequency: 660, startOffsetMs: 0, durationMs: 90 },
    { frequency: 660, startOffsetMs: 120, durationMs: 90 },
  ])
}

export function playGameEndSound() {
  playTones([
    { frequency: 523, startOffsetMs: 0, durationMs: 120 },
    { frequency: 392, startOffsetMs: 150, durationMs: 120 },
    { frequency: 262, startOffsetMs: 300, durationMs: 200 },
  ])
}
