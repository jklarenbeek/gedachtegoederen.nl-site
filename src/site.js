import { setupGallery, zoom } from './gallery.js'
import { createDomRenderer } from '@jarenjs/view'
import { metadata, pages, pathFor } from './pages.js'
import { home, panel, colors } from './views.js'
import { setupPoster } from './poster.js'

const state = { sound: false, symmetry: false, drawing: false, ink: colors[1], order: [0, 2, 3, 4, 1, 5, 6] }
const base = document.baseURI
document.querySelector('base').href = base
document.querySelector('#site').replaceChildren()
const dialog = document.querySelector('dialog')
const render = createDomRenderer(document.querySelector('#site'), { onEvent })
const renderPanel = createDomRenderer(document.querySelector('#panel'), { onEvent })
const byPath = new Map(pages.map(page => [new URL(pathFor(page.id), base).pathname, page]))
let active
let slides
let maker
let scrollBeforeExpand = 0

function updateHead(page) {
  const { label, url, tags, json } = metadata(page, document.documentElement.dataset.root)
  document.title = label
  document.querySelector('[rel=canonical]').href = url
  for (const [key, value] of Object.entries(tags)) {
    document.querySelector(`meta[${key.startsWith('og:') ? 'property' : 'name'}="${key}"]`).content = value
  }
  document.querySelector('[type="application/ld+json"]').textContent = json
}

function showSlide(step, comparing = false) {
  const count = maker.works.length
  slides.comparing = comparing
  slides.index = (slides.index + step + count) % count
  slides.direction = step < 0 ? 'backward' : 'onward'
  dialog.querySelector('.print')?.classList.remove('zoomed')
  const suffix = comparing ? '#vergelijk' : slides.index ? '#' + (slides.index + 1) : ''
  history.replaceState(null, '', location.pathname + location.search + suffix)
  renderPanel(panel(active.id, '', slides))
  note((pages.indexOf(active) + slides.index) % 7)
}

function toggleSize() {
  if (!slides.expanded) scrollBeforeExpand = dialog.scrollTop
  slides.expanded = !slides.expanded
  dialog.querySelector('.print')?.classList.remove('zoomed')
  dialog.classList.toggle('expanded', slides.expanded)
  renderPanel(panel(maker.id, '', slides))
  dialog.scrollTop = slides.expanded ? 0 : scrollBeforeExpand
  dialog.querySelector('.print, .comparison input').focus({ preventScroll: true })
}
setupGallery(dialog, showSlide)
dialog.addEventListener('keydown', event => {
  if (event.key === 'Escape' && slides.expanded) {
    event.preventDefault()
    return toggleSize()
  }
  if (!maker || event.target.matches('input') || event.altKey || event.metaKey || event.ctrlKey) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    showSlide(event.key === 'ArrowLeft' ? -1 : 1)
  }
})
let audio
function note(index, delay = 0) {
  if (!state.sound) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const tone = audio.createOscillator()
  const volume = audio.createGain()
  tone.type = ['sine', 'triangle', 'sine', 'triangle', 'sine', 'square', 'triangle'][index]
  tone.frequency.value = [261.63, 329.63, 392, 440, 523.25, 659.25, 783.99][index]
  const start = audio.currentTime + delay
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(index === 5 ? .028 : .11, start + .012)
  volume.gain.exponentialRampToValueAtTime(.0001, start + .68)
  tone.connect(volume).connect(audio.destination)
  tone.start(start)
  tone.stop(start + .7)
}

function navigate() {
  // Resolve the original hash links as well as clean, directly servable paths.
  const hash = location.hash.slice(1)
  const legacy = pages.find(p => p.id && (p.id === hash || hash.startsWith(p.id + '/') && p.item))
  if (legacy || hash === 'jipinx-gemmaakt') {
    const suffix = legacy && hash.slice(legacy.id.length + 1)
    history.replaceState(null, '', new URL(pathFor(legacy?.id ?? 'makers') + (suffix ? '#' + suffix : ''), base))
  }
  active = byPath.get(location.pathname.replace(/index\.html$/, '')) ?? pages[0]
  updateHead(active)
  maker = active.item
  const requested = Number(location.hash.slice(1)) - 1
  const comparing = Boolean(maker?.compare && location.hash === '#vergelijk')
  const index = comparing ? maker.works.length - 2 : maker?.works[requested] ? requested : 0
  slides = { index, expanded: false, direction: '', comparing }
  dialog.classList.remove('expanded')
  if (!active.id) {
    dialog.close()
    return
  }
  if (state.drawing) onEvent('done')
  renderPanel(panel(active.id, '', slides))
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  document.querySelector('#heading').focus({ preventScroll: true })
  if (maker) note(pages.indexOf(active) % 7)
}

document.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link || link.target || event.defaultPrevented || event.button || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey || link.origin !== location.origin ||
      !byPath.has(link.pathname)) return
  event.preventDefault()
  history.pushState(null, '', link.href)
  navigate()
})

function onEvent(action, event) {
  if (Number.isInteger(action.slide)) return showSlide(action.slide - slides.index)
  switch (action) {
    case 'compare': {
      showSlide(maker.works.length - 2 - slides.index, true)
      dialog.scrollTop = 0
      dialog.querySelector('.comparison input').focus({ preventScroll: true })
      return
    }
    case 'split':
      event.target.parentElement.style.setProperty('--split', event.target.value + '%')
      return
    case 'expand': return toggleSize()
    case 'zoom': return zoom(event)
    case 'prev': return showSlide(-1)
    case 'forward': return showSlide(1)
    case 'search': return renderPanel(panel('makers', event.target.value))
    case 'close':
      if (slides.expanded) return toggleSize()
      history.replaceState(null, '', base)
      return navigate()
    case 'audio':
      state.sound = !state.sound
      note(0)
      note(2, .11)
      break
    case 'shuffle': {
      const shuffled = [...state.order]
      // Permute the occupied slots, leaving no object in its old place.
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * i)
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      state.order = shuffled
      poster.resetPositions()
      shuffled.forEach((value, i) => note(value, i * .055))
      break
    }
    case 'draw': state.drawing = true; break
    case 'done': state.drawing = false; break
    case 'symmetry': state.symmetry = !state.symmetry; break
    case 'undo': return poster.undo()
    default: state.ink = action.ink
  }
  render(home(state))
}

render(home(state))
const poster = setupPoster(state, note)
window.addEventListener('popstate', navigate)
dialog.addEventListener('cancel', event => { event.preventDefault(); onEvent('close') })
dialog.addEventListener('click', event => {
  if (event.target === dialog) onEvent('close')
})
navigate()

const clock = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', timeStyle: 'medium' })
function updateTime() { document.querySelector('time').textContent = clock.format(new Date()) }
updateTime()
setInterval(updateTime, 1000)
