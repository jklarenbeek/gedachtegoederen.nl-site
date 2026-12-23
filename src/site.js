import { setupGallery, zoom } from './gallery.js'
import { createDomRenderer } from '@jarenjs/view'
import { makers } from './makers.js'
import { home, panel, colors } from './views.js'
import { setupPoster } from './poster.js'

const state = { sound: false, symmetry: false, drawing: false, ink: colors[1], order: [0, 2, 3, 4, 1, 5, 6] }
const dialog = document.querySelector('dialog')
const render = createDomRenderer(document.querySelector('#site'), { onEvent })
const renderPanel = createDomRenderer(document.querySelector('#panel'), { onEvent })
const pages = ['makers', 'stichting', 'archief', 'contact', ...makers.map(m => m.id)]
const current = () => location.hash.slice(1).split('/')[0]
let slides
let maker
let scrollBeforeExpand = 0

function showSlide(step) {
  const count = maker.works.length
  slides.index = (slides.index + step + count) % count
  slides.direction = step < 0 ? 'backward' : 'onward'
  dialog.querySelector('.print').classList.remove('zoomed')
  const suffix = slides.index ? '/' + (slides.index + 1) : ''
  history.replaceState(null, '', '#' + maker.id + suffix)
  renderPanel(panel(maker.id, '', slides))
  note((makers.indexOf(maker) + slides.index) % makers.length)
}

function toggleSize() {
  if (!slides.expanded) scrollBeforeExpand = dialog.scrollTop
  slides.expanded = !slides.expanded
  dialog.querySelector('.print').classList.remove('zoomed')
  dialog.classList.toggle('expanded', slides.expanded)
  renderPanel(panel(maker.id, '', slides))
  dialog.scrollTop = slides.expanded ? 0 : scrollBeforeExpand
  dialog.querySelector('.print').focus({ preventScroll: true })
}
setupGallery(dialog, showSlide)
dialog.addEventListener('keydown', event => {
  if (!maker || event.altKey || event.metaKey || event.ctrlKey) return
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
  if (current() === 'jipinx-gemmaakt') history.replaceState(null, '', '#makers')
  const id = current()
  maker = makers.find(item => item.id === id)
  const requested = Number(location.hash.split('/')[1]) - 1
  slides = { index: maker?.works[requested] ? requested : 0, expanded: false, direction: '' }
  dialog.classList.remove('expanded')
  if (!pages.includes(id)) {
    dialog.close()
    return
  }
  if (state.drawing) onEvent('done')
  renderPanel(panel(id, '', slides))
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  document.querySelector('#heading').focus({ preventScroll: true })
  const index = makers.findIndex(m => m.id === id)
  if (index >= 0) note(index)
}

function onEvent(action, event) {
  if (Number.isInteger(action.slide)) return showSlide(action.slide - slides.index)
  switch (action) {
    case 'expand': return toggleSize()
    case 'zoom': return zoom(event)
    case 'prev': return showSlide(-1)
    case 'forward': return showSlide(1)
    case 'search': return renderPanel(panel('makers', event.target.value))
    case 'close':
      if (slides.expanded) return toggleSize()
      history.replaceState(null, '', location.pathname + location.search)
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
window.addEventListener('hashchange', navigate)
dialog.addEventListener('cancel', event => { event.preventDefault(); onEvent('close') })
dialog.addEventListener('click', event => {
  if (event.target === dialog) onEvent('close')
})
navigate()

const clock = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', timeStyle: 'medium' })
function updateTime() { document.querySelector('time').textContent = clock.format(new Date()) }
updateTime()
setInterval(updateTime, 1000)
