import { h } from '@jarenjs/view'

// Ink paths behind the prints echo the materials in the seven ateliers.
const lines = {
  groei: 'M-10 73Q20 53 24 31T18 8Q0 24 33 30T68 24Q86 26 85 11T73 4Q64 18 105 27M76 111Q66 86 83 77T96 88Q88 95 85 66',
  ruimte: 'M-1 35H10V26H21V17H32V8H43V-1M59 106V92H70V82H81V72H92V62H103M-2 82L42 42',
  wind: 'M-4 28C20 37 34 3 19 3S0 34 26 39L71 73C106 100 102 57 86 70S100 91 103 86M78 -6Q77 24 104 26',
  klank: 'M-9 5Q15 60 51 24T115 23M-9 12Q15 67 51 31T115 30M-9 19Q15 74 51 38T115 37M62 105C78 94 105 71 88 64S70 88 109 88',
  stem: 'M-2 35L5 19L10 48L19 5L27 25L33 13L38 19L45 14M74 78L79 55L85 87L93 51L96 69L104 57',
  pixel: 'M-4 67H8V78H20V89H31M68 1V12H81V24H95V35H104M87 73H94V80H87ZM9 13H18V22H9Z',
  patroon: 'M10 100Q10 1 43 12Q15 50 4 25Q16 0 42 39Q-6 28 20 1M105 64Q65 55 70 88Q100 67 92 50Q64 68 94 95Q105 67 69 60',
}

export function imagePath(item, index) {
  const prefix = item.year ? 'archief/' + item.year : 'werk/' + item.art
  return prefix + '-' + (index + 1) + '.webp'
}

export function gallery(maker, { index, expanded, direction, comparing }, icon) {
  const { works, art, color } = maker
  const work = works[index]
  const src = i => imagePath(maker, i)
  const control = (action, label, glyph) => h('button', {
    class: action, 'aria-label': label, title: label, on: { click: action },
  }, icon(glyph))
  return h('section', { class: 'gallery', 'aria-label': maker.title ?? 'Werk van ' + maker.name,
    style: { backgroundColor: color } },
    h('svg', { class: 'ink', viewBox: '0 0 100 100', preserveAspectRatio: 'none',
      'aria-hidden': true, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.1,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, h('path', { d: lines[art] })),
    h('div', { class: 'stage' },
      control('prev', 'Vorig beeld', 'next'),
      comparing ? h('div', { class: 'comparison' },
        h('img', { src: src(index), alt: work.alt }),
        h('img', { src: src(index + 1), alt: works[index + 1].alt }),
        h('span', {}, '2016'), h('span', {}, String(maker.compare)),
        h('input', { type: 'range', min: 0, max: 100, 'aria-label': 'Grens tussen beide luchtfoto’s',
          on: { input: 'split' } })) :
      h('button', { class: 'print', 'aria-label': expanded ? 'Zoom wisselen' : 'Bekijk op groot formaat',
        on: { click: expanded ? 'zoom' : 'expand' } },
        h('span', { class: 'paper ' + direction, key: index },
          h('img', { class: 'photo', src: src(index), alt: work.alt, draggable: false }),
          h('span', { class: 'enlarge' }, icon(expanded ? 'search' : 'expand')))),
      control('forward', 'Volgend beeld', 'next')),
    h('div', { class: 'caption', 'aria-live': 'polite', 'aria-atomic': true },
      h('a', { href: work.source, target: '_blank', rel: 'noopener', title: 'Naar de bron' },
        comparing ? 'Schuif door de tijd' : work.title, icon('arrow')),
      h('small', {}, work.credit ?? maker.name)),
    h('div', { class: 'strip' }, works.map((item, i) =>
      h('button', { class: 'thumb', 'aria-pressed': i === index,
        'aria-label': (i + 1) + ' van ' + works.length + ' · ' + item.title,
        on: { click: { slide: i } } },
        h('img', { src: src(i), alt: '', draggable: false })))))
}

// One pointer stream for mouse, touch and pen. A tap opens a print. A drag
// turns the stack, or pans the enlarged detail without advancing it.
export function setupGallery(dialog, show) {
  // Fit each print to the original aspect ratio, keeping the controls still.
  dialog.addEventListener('load', event => {
    const photo = event.target
    if (!photo.matches('.photo')) return
    const ratio = photo.naturalWidth / photo.naturalHeight
    const print = photo.closest('.print')
    print.style.setProperty('--pw', Math.min(100, 100 * ratio / 1.28) + '%')
    print.style.setProperty('--ph', Math.min(100, 128 / ratio) + '%')
  }, true)
  let drag
  let swiped = false
  dialog.addEventListener('pointerdown', event => {
    const print = event.target.closest('.print')
    if (!print || !event.isPrimary || event.button !== 0) return
    const box = print.getBoundingClientRect()
    drag = { print, box, x: event.clientX, y: event.clientY }
    swiped = false
    print.setPointerCapture(event.pointerId)
  })
  dialog.addEventListener('pointermove', event => {
    if (!drag || !drag.print.hasPointerCapture(event.pointerId)) return
    const { print, box } = drag
    const dx = event.clientX - drag.x
    if (print.classList.contains('zoomed')) {
      if (Math.hypot(dx, event.clientY - drag.y) > 4) swiped = true
      pan(print, box, event)
    } else if (Math.abs(dx) > 8) {
      swiped = true
      print.style.transform = 'translateX(' + dx * .35 + 'px) rotate(' + dx / 25 + 'deg)'
    }
  })
  function finish(event) {
    if (!drag || !drag.print.hasPointerCapture(event.pointerId)) return
    const { print, x, y } = drag
    drag = null
    print.style.transform = ''
    const dx = event.clientX - x
    if (event.type === 'pointerup' && swiped && !print.classList.contains('zoomed')
        && Math.abs(dx) > Math.max(34, Math.abs(event.clientY - y))) {
      show(dx < 0 ? 1 : -1)
    }
  }
  dialog.addEventListener('pointerup', finish)
  dialog.addEventListener('pointercancel', finish)
  dialog.addEventListener('click', event => {
    if (swiped && event.detail && event.target.closest('.print')) {
      event.stopPropagation()
      swiped = false
    }
  }, true)
}

function pan(print, box, event) {
  const percent = n => Math.max(0, Math.min(100, n * 100)) + '%'
  print.style.setProperty('--origin', percent((event.clientX - box.left) / box.width)
    + ' ' + percent((event.clientY - box.top) / box.height))
}

export function zoom(event) {
  const print = event.target.closest('.print')
  if (event.detail) pan(print, print.getBoundingClientRect(), event)
  else print.style.setProperty('--origin', 'center')
  print.classList.toggle('zoomed')
}
