import { createDomRenderer } from '@jarenjs/view'
import { makers } from './makers.js'
import { home, panel, colors } from './views.js'
import { setupPoster } from './poster.js'

const state = { sound: false, symmetry: false, drawing: false, ink: colors[1], order: [0, 2, 3, 4, 1, 5] }
const dialog = document.querySelector('dialog')
const render = createDomRenderer(document.querySelector('#site'), { onEvent })
const renderPanel = createDomRenderer(document.querySelector('#panel'), { onEvent })
const pages = ['makers', 'stichting', 'archief', 'contact', ...makers.map(m => m.id)]
const current = () => location.hash.slice(1)
let audio
function note(index, delay = 0) {
  if (!state.sound) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const tone = audio.createOscillator()
  const volume = audio.createGain()
  tone.type = ['sine', 'triangle', 'sine', 'triangle', 'sine', 'square'][index]
  tone.frequency.value = [261.63, 329.63, 392, 440, 523.25, 659.25][index]
  const start = audio.currentTime + delay
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(index === 5 ? .028 : .11, start + .012)
  volume.gain.exponentialRampToValueAtTime(.0001, start + .68)
  tone.connect(volume).connect(audio.destination)
  tone.start(start)
  tone.stop(start + .7)
}

function navigate() {
  const id = current()
  if (!pages.includes(id)) {
    dialog.close()
    return
  }
  if (state.drawing) onEvent('done')
  renderPanel(panel(id, ''))
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  document.querySelector('#heading').focus({ preventScroll: true })
  const index = makers.findIndex(m => m.id === id)
  if (index >= 0) note(index)
}

function onEvent(action, event) {
  switch (action) {
    case 'search': return renderPanel(panel('makers', event.target.value))
    case 'close':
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
      for (let i = 5; i > 0; i--) {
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
