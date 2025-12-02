import { useEffect, useRef } from 'react'

const AnimatedBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    let scrollY = 0
    let animationFrameId: number
    const handleScroll = () => {
      scrollY = window.scrollY
    }
    window.addEventListener('scroll', handleScroll)

    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Isometric dot grid
      const spacing = 40
      const offsetX = (scrollY * 0.1) % spacing
      const offsetY = (scrollY * 0.1) % spacing
      
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)'
      ctx.lineWidth = 0.5
      
      // Check dark mode
      const isDark = document.documentElement.classList.contains('dark')
      const dotColor = isDark ? 'rgba(167, 139, 250, 0.08)' : 'rgba(99, 102, 241, 0.05)'
      const strokeColor = isDark ? 'rgba(167, 139, 250, 0.12)' : 'rgba(99, 102, 241, 0.08)'
      
      ctx.strokeStyle = strokeColor
      
      // Draw dots in isometric pattern
      for (let x = -spacing; x < canvas.width + spacing; x += spacing) {
        for (let y = -spacing; y < canvas.height + spacing; y += spacing) {
          const dotX = x + offsetX + (y % (spacing * 2) === 0 ? spacing / 2 : 0)
          const dotY = y + offsetY
          
          ctx.beginPath()
          ctx.arc(dotX, dotY, 1, 0, Math.PI * 2)
          ctx.fillStyle = dotColor
          ctx.fill()
        }
      }
      
      animationFrameId = requestAnimationFrame(drawGrid)
    }

    drawGrid()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('scroll', handleScroll)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.3 }}
    />
  )
}

export default AnimatedBackground

