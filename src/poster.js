export function setupPoster(state, note) {
  const pieces = [...document.querySelectorAll('.piece')]
  const canvas = document.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const strokes = []
  let activeStroke

  function paint(stroke, from = 0) {
    const { width, height } = canvas.getBoundingClientRect()
    ctx.strokeStyle = stroke.color
    ctx.lineWidth = width < 650 ? 3 : 5
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.save()
    ctx.translate(width / 2, height / 2)
    const copies = stroke.symmetry ? 8 : 1
    for (let i = 0; i < copies; i++) {
      ctx.beginPath()
      for (let j = from; j < stroke.points.length; j++) {
        const [x, y] = stroke.points[j]
        ctx.lineTo(x * width, y * height)
        if (j === 0) ctx.lineTo(x * width + .01, y * height)
      }
      ctx.stroke()
      ctx.rotate(Math.PI * 2 / copies)
    }
    ctx.restore()
  }

  function redraw() {
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = canvas.offsetWidth * scale
    canvas.height = canvas.offsetHeight * scale
    ctx.scale(scale, scale)
    for (const stroke of strokes) paint(stroke)
  }
  new ResizeObserver(redraw).observe(canvas)
  function addPoint(event) {
    const box = canvas.getBoundingClientRect()
    activeStroke.points.push([(event.clientX - box.left) / box.width - .5,
      (event.clientY - box.top) / box.height - .5])
    paint(activeStroke, Math.max(0, activeStroke.points.length - 2))
  }
  canvas.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    activeStroke = { color: state.ink, symmetry: state.symmetry, points: [] }
    strokes.push(activeStroke)
    addPoint(event)
  }
  canvas.onpointermove = event => {
    if (activeStroke && canvas.hasPointerCapture(event.pointerId)) addPoint(event)
  }
  canvas.onlostpointercapture = () => { activeStroke = null }

  for (const piece of pieces) {
    let drag
    let moved = false
    piece.onpointerenter = event => {
      if (event.pointerType === 'mouse') note(Number(piece.dataset.number))
    }
    piece.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.metaKey) return
      moved = false
      const box = piece.getBoundingClientRect()
      drag = { startX: event.clientX, startY: event.clientY,
        x: box.x + box.width / 2, y: box.y + box.height / 2 }
      piece.setPointerCapture(event.pointerId)
    }
    piece.onpointermove = event => {
      if (!drag || !piece.hasPointerCapture(event.pointerId)) return
      const dx = event.clientX - drag.startX
      const dy = event.clientY - drag.startY
      if (!moved && Math.hypot(dx, dy) < 6) return
      moved = true
      piece.classList.add('dragging')
      const box = piece.parentElement.getBoundingClientRect()
      const left = Math.min(box.width - 45, Math.max(45, drag.x + dx - box.left))
      const top = Math.min(box.height - 70, Math.max(70, drag.y + dy - box.top))
      piece.style.left = left / box.width * 100 + '%'
      piece.style.top = top / box.height * 100 + '%'
    }
    piece.onlostpointercapture = () => {
      drag = null
      piece.classList.remove('dragging')
    }
    piece.onclick = event => {
      if (moved && event.detail) event.preventDefault()
      moved = false
    }
  }

  return {
    undo() { strokes.pop(); redraw() },
    resetPositions() {
      for (const piece of pieces) piece.removeAttribute('style')
    },
  }
}
