import { useEffect, useRef } from 'react'

const radius = 152
const duration = 620

function animate(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  let width = 0,
    height = 0,
    step = 23
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0
  let power = 0,
    target = 0,
    wave = 0
  let frame = 0,
    last = 0
  let wavePower = 1

  // Redraw only the grid cells around the previous and current light.
  function paint(left: number, upper: number, right: number, lower: number, time: number) {
    left = Math.max(0, Math.floor(left / step) * step)
    upper = Math.max(0, Math.floor(upper / step) * step)
    right = Math.min(width, Math.ceil(right / step) * step)
    lower = Math.min(height, Math.ceil(lower / step) * step)
    if (left >= right || upper >= lower) return
    context.save()
    context.beginPath()
    context.rect(left, upper, right - left, lower - upper)
    context.clip()
    context.clearRect(left, upper, right - left, lower - upper)
    const phase = wave ? Math.min(1, Math.max(0, time - wave) / duration) : 0
    const strength = wave ? (1 - phase) * wavePower : power
    if (strength > 0) {
      const light = context.createRadialGradient(x, y, 0, x, y, radius)
      light.addColorStop(0, '#9f7aff')
      light.addColorStop(1, '#7040e400')
      context.globalAlpha = strength * 0.14
      context.fillStyle = light
      context.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
    }
    for (let a = left + step / 2; a < right; a += step) {
      for (let b = upper + step / 2; b < lower; b += step) {
        const dx = x - a,
          dy = y - b
        const distance = Math.sqrt(dx * dx + dy * dy)
        const falloff = Math.max(0, 1 - (wave ? Math.abs(distance - phase * radius) / 40 : distance / radius))
        const influence = strength * falloff * falloff * (3 - 2 * falloff)
        const pull = ((wave ? -6 : 8) * influence) / Math.max(19, distance)
        context.fillStyle = influence > 0.55 ? '#e6d9ff' : influence > 0.1 ? '#b194ff' : '#baafff'
        context.globalAlpha = 0.17 + influence * 0.81
        context.beginPath()
        context.arc(a + dx * pull, b + dy * pull, 0.92 + 1.3 * influence, 0, Math.PI * 2)
        context.fill()
      }
    }
    context.restore()
  }
  function tick(time: number) {
    frame = 0
    const ease = 1 - Math.exp(-Math.min(60, time - last) / 58)
    last = time
    const oldX = x,
      oldY = y
    x += (tx - x) * ease
    y += (ty - y) * ease
    power += (target - power) * ease
    if (Math.abs(target - power) < 0.005) power = target
    if (Math.abs(tx - x) + Math.abs(ty - y) < 0.3) {
      x = tx
      y = ty
    }
    if (wave && time - wave >= duration) wave = 0
    const margin = radius + 42
    paint(
      Math.min(x, oldX) - margin,
      Math.min(y, oldY) - margin,
      Math.max(x, oldX) + margin,
      Math.max(y, oldY) + margin,
      time,
    )
    if (wave || power !== target || x !== tx || y !== ty) schedule()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect()
    if (bounds.width === width && bounds.height === height) return
    width = bounds.width
    height = bounds.height
    step = width < 760 ? 20 : 23
    const scale = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.setTransform(scale, 0, 0, scale, 0, 0)
    paint(0, 0, width, height, performance.now())
  }
  function track(event: PointerEvent) {
    const touch = event.pointerType === 'touch'
    if (!event.isPrimary || (touch && event.type !== 'pointerdown')) return
    const element = event.target
    if (!(element instanceof Element) || element.closest('dialog, header, .dock')) {
      leave()
      return
    }
    // A fixed canvas uses the same coordinate space as the pointer, even during scroll.
    tx = event.clientX
    ty = event.clientY
    if (!power && !wave) {
      x = tx
      y = ty
    }
    const strength = element.closest('.intro, h2, h3, p, li, button, a, textarea') ? 0.55 : 1
    wave = touch ? performance.now() : 0
    wavePower = strength
    target = touch ? 0 : strength
    schedule()
  }
  function leave() {
    if (target) {
      target = 0
      schedule()
    }
  }
  function visibility() {
    if (!document.hidden) return
    cancelAnimationFrame(frame)
    frame = wave = target = power = 0
    paint(x - radius - 42, y - radius - 42, x + radius + 42, y + radius + 42, performance.now())
  }
  document.addEventListener('visibilitychange', visibility)
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  window.addEventListener('pointermove', track, { passive: true })
  window.addEventListener('pointerdown', track, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  window.addEventListener('blur', leave)
  resize()
  return {
    track,
    stop() {
      document.removeEventListener('visibilitychange', visibility)
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', track)
      window.removeEventListener('pointerdown', track)
      document.documentElement.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
    },
  }
}

export function MagneticDots() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let active: ReturnType<typeof animate> | undefined
    const limited = document.documentElement.classList.contains('light-motion')
    function stop() {
      active?.stop()
      active = undefined
      canvas.width = 0
      canvas.classList.remove('interactive')
      window.removeEventListener('pointermove', start)
      window.removeEventListener('pointerdown', start)
    }
    // The CSS grid is enough until the first pointer interaction.
    function start(event: PointerEvent) {
      if (!event.isPrimary || (event.pointerType === 'touch' && event.type !== 'pointerdown')) return
      if (!(event.target instanceof Element) || event.target.closest('dialog, header, .dock')) return
      stop()
      const context = canvas.getContext('2d')
      if (!context) return
      active = animate(canvas, context)
      canvas.classList.add('interactive')
      active.track(event)
    }
    function update() {
      stop()
      if (motion.matches || limited) return
      window.addEventListener('pointermove', start, { passive: true })
      window.addEventListener('pointerdown', start, { passive: true })
    }
    update()
    motion.addEventListener('change', update)
    return () => {
      stop()
      motion.removeEventListener('change', update)
    }
  }, [])
  return <canvas className="dot-grid" aria-hidden="true" ref={ref} />
}
