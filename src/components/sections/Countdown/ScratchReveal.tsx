import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'

interface ScratchRevealProps {
  children: ReactNode
  revealLabel?: string
}

export function ScratchReveal({
  children,
  revealLabel = 'Scratch to reveal',
}: ScratchRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const [revealed, setRevealed] = useState(false)

  const reveal = useCallback(() => {
    setRevealed(true)
  }, [])

  const drawSurface = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container || revealed) return

    const rect = container.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)

    const context = canvas.getContext('2d', { alpha: true })
    if (!context) return

    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.clearRect(0, 0, rect.width, rect.height)
    context.fillStyle = '#b98a46'
    context.fillRect(0, 0, rect.width, rect.height)

    const glow = context.createLinearGradient(0, 0, rect.width, rect.height)
    glow.addColorStop(0, 'rgba(255, 248, 219, 0.55)')
    glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)')
    glow.addColorStop(1, 'rgba(86, 39, 27, 0.22)')
    context.fillStyle = glow
    context.fillRect(0, 0, rect.width, rect.height)

    context.strokeStyle = 'rgba(255, 250, 222, 0.25)'
    context.lineWidth = 1
    for (let x = -rect.height; x < rect.width + rect.height; x += 18) {
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x + rect.height, rect.height)
      context.stroke()
    }

    context.fillStyle = '#fff9df'
    context.shadowColor = 'rgba(101, 37, 30, 0.35)'
    context.shadowBlur = 8
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.font = `600 ${Math.max(17, Math.min(24, rect.width * 0.055))}px Poppins, sans-serif`
    context.fillText(revealLabel, rect.width / 2, rect.height / 2)
  }, [revealed, revealLabel])

  useEffect(() => {
    if (revealed) return
    drawSurface()
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(drawSurface)
    observer.observe(container)
    return () => observer.disconnect()
  }, [drawSurface, revealed])

  const getPoint = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    }
  }

  const scratch = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const point = getPoint(event)
    if (!canvas || !context || !point) return

    event.preventDefault()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    context.save()
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.globalCompositeOperation = 'destination-out'
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.lineWidth = Math.max(28, canvas.clientWidth * 0.09)
    context.beginPath()
    if (lastPointRef.current) {
      context.moveTo(lastPointRef.current.x, lastPointRef.current.y)
      context.lineTo(point.x, point.y)
    } else {
      context.moveTo(point.x, point.y)
      context.lineTo(point.x + 0.01, point.y + 0.01)
    }
    context.stroke()
    context.restore()
    lastPointRef.current = point

  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true
    lastPointRef.current = null
    event.currentTarget.setPointerCapture(event.pointerId)
    scratch(event)
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    drawingRef.current = false
    lastPointRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (canvas) {
      const context = canvas.getContext('2d')
      context?.clearRect(0, 0, canvas.width, canvas.height)
    }
    reveal()
  }

  return (
    <div
      ref={containerRef}
      className={`invitation-scratch-reveal${revealed ? ' is-revealed' : ''}`}
    >
      <div className="invitation-scratch-content">{children}</div>
      {!revealed && (
        <canvas
          ref={canvasRef}
          className="invitation-scratch-canvas"
          aria-label={revealLabel}
          role="button"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={scratch}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              reveal()
            }
          }}
        />
      )}
    </div>
  )
}