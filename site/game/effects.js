// Short, non-musical sound effects generated on the device after a gesture.
const sounds = {
  jump: ['sine', 320, 780, 0.105], double: ['sine', 480, 1290, 0.145],
  spring: ['triangle', 180, 1120, 0.19], star: ['sine', 1640, 2020, 0.135],
  win: ['triangle', 410, 1700, 0.36], fall: ['triangle', 360, 82, 0.29],
  land: ['sine', 110, 38, 0.052], spawn: ['sine', 400, 550, 0.09]
}

export function makeSounds() {
  let audio
  function unlock() {
    try {
      audio ??= new AudioContext()
      if (audio.state === 'suspended') audio.resume().catch(() => {})
    } catch { /* Audio is optional in restricted browsers. */ }
  }
  function play(event) {
    if (!audio || audio.state !== 'running' || !sounds[event]) return
    const [type, start, end, duration] = sounds[event]
    const oscillator = audio.createOscillator()
    const volume = audio.createGain()
    const now = audio.currentTime
    oscillator.type = type
    oscillator.frequency.setValueAtTime(start, now)
    oscillator.frequency.exponentialRampToValueAtTime(end, now + duration)
    volume.gain.setValueAtTime(0, now)
    volume.gain.linearRampToValueAtTime(event === 'star' ? 0.045 : 0.085, now + 0.006)
    volume.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    oscillator.connect(volume).connect(audio.destination)
    oscillator.start(now)
    oscillator.stop(now + duration)
  }
  return { unlock, play }
}

export function burst(particles, state, event) {
  const shine = ['star', 'win', 'double', 'spring'].includes(event)
  const count = event === 'win' ? 42 : shine ? 10 : 6
  for (let i = 0; i < count; i++) {
    const vx = (Math.random() - 0.5) * (event === 'win' ? 170 : 85)
    const vy = Math.random() * (event === 'win' ? -140 : -62)
    particles.push({ x: state.x, y: Math.min(state.y, 255) - (shine ? 6 : 1), vx, vy,
      size: 1 + (i % 2), life: event === 'win' ? 1 : 0.21 + Math.random() * 0.22,
      shine: shine && i % 3 === 0,
      color: shine ? ['#fff58b', '#ffab69', '#fff5ee'][i % 3] : '#f9eafa' })
  }
}

export function age(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life -= dt
    if (p.life <= 0) particles.splice(i, 1)
    else {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 204 * dt
    }
  }
}
