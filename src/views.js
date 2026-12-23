import { gallery, imagePath } from './gallery.js'
import { archive } from './archive.js'
import { h } from '@jarenjs/view'
import { makers, search } from './makers.js'

const paths = {
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  arrow: 'M5 19 19 5M5 5h14v14',
  next: 'M3 12h18m-8-8 8 8-8 8',
  close: 'M5 5l14 14M5 19 19 5',
  sound: 'M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4',
  silent: 'M2 11v2m4-4v6m4-9v12m4-8v4m4-6v8m4-5v2',
  pen: 'M4 15 16 3a1.8 1.8 0 0 1 2.5 0L21 5.5A1.8 1.8 0 0 1 21 8L9 20l-7 2ZM14 5l5 5M4 15l5 5',
  undo: 'M9 4 3 10l6 6M4 10h10q7 0 7 6t-7 6',
  tick: 'm3 13 6 6L21 5',
  shuffle: 'M2 5h2c6 0 9 14 15 14h3m-4-4 4 4-4 4M2 19h2q3 0 6-4m4-6q3-4 5-4h3m-4-4 4 4-4 4',
  pin: 'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search: 'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
}
const icon = name => h('svg', {
  viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor',
  'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': true,
}, h('path', { d: paths[name] }))

const art = maker => h('img', { src: 'art/' + maker.art + '.webp', alt: '', draggable: false })
const button = (action, label, ...children) => h('button', {
  on: { click: action }, 'aria-label': label, title: label, class: action,
}, ...children)

export const colors = ['#191915', '#1944ff', '#fc5727', '#ff64b9', '#77ac00']
export function home({ sound, drawing, ink, order, symmetry }) {
  return h('div', { class: 'poster' },
    h('header', {},
      h('a', { href: './', class: 'brand', 'aria-label': 'Gedachtegoederen' },
        h('img', { src: 'mark.svg', alt: '', width: 62, height: 62 })),
      h('nav', { 'aria-label': 'Hoofdnavigatie' },
        h('a', { href: 'makers/' }, 'Makers'),
        h('a', { href: 'stichting/' }, 'Over ons'),
        h('a', { href: 'archief/' }, 'Archief'),
        h('a', { href: 'contact/', class: 'contact pill' }, 'Contact', icon('arrow')))),
    h('main', {},
      h('div', { class: 'doodles', 'aria-hidden': true }),
      h('h1', {},
        h('span', { class: 'script' }, 'Stichting '),
        h('span', { class: 'line' }, 'Gedachte'),
        h('span', { class: 'line' }, 'goederen')),
      h('div', { class: 'objects', 'aria-label': 'Ateliers' }, makers.map((m, i) =>
        h('a', { key: m.id, href: m.id + '/', class: 'piece slot-' + order[i],
          draggable: false, 'data-art': m.art, 'data-number': i },
          h('div', { class: 'float' }, art(m)),
          h('span', { class: 'label' }, m.name, icon('arrow'))))),
      h('div', { class: 'hint', 'aria-hidden': true }, 'Klik of sleep'),
      h('canvas', { class: drawing ? 'active' : '', 'aria-label': 'Tekening' })),
    h('footer', {},
      h('a', { href: 'contact/', class: 'location' }, icon('pin'), 'Krommenie, NL', h('time', {})),
      h('div', { class: 'tools' }, drawing ? [
        ...colors.map((color, i) => h('button', {
          class: 'swatch', style: { background: color }, on: { click: { ink: color } },
          'aria-pressed': color === ink, 'aria-label': ['Zwart', 'Blauw', 'Oranje', 'Roze', 'Groen'][i],
        }, color === ink && icon('tick'))),
        h("button", { class: "symmetry", on: { click: "symmetry" }, "aria-label": "Symmetrisch tekenen", title: "Symmetrisch tekenen", "aria-pressed": symmetry }, h("img", { src: "mark.svg", alt: "", width: 23 })),
        button('undo', 'Ongedaan maken', icon('undo')),
        button('done', 'Klaar met tekenen', icon('tick')),
      ] : [
        button('shuffle', 'Hussel de makers', icon('shuffle'), 'Hussel'),
        button('draw', 'Teken op de poster', icon('pen')),
      ]),
      button('audio', sound ? 'Geluid uitzetten' : 'Geluid aanzetten',
        icon(sound ? 'sound' : 'silent'), sound ? 'Geluid aan' : 'Geluid uit')))
}

const external = (title, href) => h('a', { class: 'pill primary', href,
  ...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener' } : {}) }, title, icon('arrow'))
const map = 'https://www.google.com/maps/search/?api=1&query=Populierenlaan+46+1561+VB+Krommenie'
const title = text => h('h2', { id: 'heading', tabindex: '-1' }, text)

function directory(query) {
  const matches = search(query)
  return [
    title('Makers'),
    h('label', { class: 'search' }, icon('search'),
      h('input', { type: 'search', placeholder: 'Naam, vak of materiaal', maxlength: 60,
        'aria-label': 'Zoek makers', on: { input: 'search' } })),
    h('div', { class: 'results', 'aria-live': 'polite' }, matches.length ?
      matches.map(m => h('a', { key: m.id, href: m.id + '/' }, art(m),
        h('div', {}, m.name, h('small', {}, m.field)), icon('arrow'))) :
      h('p', {}, 'Niets gevonden. Probeer eens wind, gitaar of code.')),
  ]
}

function profile(maker, slides) {
  const i = makers.indexOf(maker)
  const next = makers[(i + 1) % makers.length]
  return [
    gallery(maker, slides, icon),
    h('div', { class: 'copy' },
      h('div', { class: 'signature' }, art(maker), h('small', {}, maker.field)),
      title(maker.name),
      h('p', {}, maker.bio),
      maker.id === 'jipinx' && h('div', { class: 'demos' }, maker.works.slice(0, 3).map(w =>
        h('a', { href: w.source, target: '_blank', rel: 'noopener' }, w.title, icon('arrow')))),
      h('div', { class: 'links' }, maker.links.map(([text, url]) => external(text, url))),
      h('div', { class: 'pages' }, h('a', { href: 'makers/' }, 'Alle makers'),
        h('a', { href: next.id + '/' }, 'Volgende', icon('next')))),
  ]
}

function about() {
  return [
    h('img', { class: 'seal', src: 'mark.svg', alt: '' }),
    title('De stichting'),
    h('p', {}, 'Ooit ging hier de schoolbel. Nu klinkt er een gitaar, zoemt er een printer en waait er af en toe een sjaal uit een breimachine.'),
    h('p', {}, 'Wij zijn de acht makers van Stichting Gedachtegoederen. In december 2025 verhuisden we van Zaandam naar de oude school aan de Populierenlaan in Krommenie. In de lokalen werken we ieder aan ons eigen vak. Op de gang komen we elkaar tegen.'),
    h('p', {}, 'We delen het gebouw met ', h('a', { href: 'https://www.gymmotivationforyou.nl/kickboksschool-zaanstad',
      target: '_blank', rel: 'noopener' }, 'Motivation For You ↗'), ', de kickboksschool van Mo.'),
    h('a', { href: 'makers/', class: 'pill primary' }, 'Ontmoet de makers', icon('next')),
  ]
}

function contact() {
  return [
    h('div', { class: 'stamp' }, '46'),
    title('Contact'),
    h('p', {}, 'Een vraag, een idee of zin om langs te komen? Stuur ons een mailtje.'),
    h('a', { class: 'email', href: 'mailto:info@gedachtegoederen.nl' }, 'info@gedachtegoederen.nl', icon('arrow')),
    h('address', {}, 'Stichting Gedachtegoederen', h('br'), 'Populierenlaan 46', h('br'), '1561 VB Krommenie'),
    external('Bekijk op de kaart', map),
  ]
}

export function panel(id, query, slides) {
  const maker = makers.find(m => m.id === id)
  const chapter = archive.find(entry => entry.id === id)
  const content = chapter ? historyPage(chapter, slides) : maker ? profile(maker, slides)
    : ({ makers: directory, stichting: about, archief: timeline, contact })[id](query)
  const className = chapter ? 'profile history' : maker ? 'profile' : id + '-page'
  return h('article', { key: id, class: className },
    button('close', slides?.expanded ? (chapter ? 'Terug naar verhaal' : 'Terug naar profiel') : 'Sluiten', icon('close')),
    ...content)
}

function timeline() {
  return [
    h('div', { class: 'album-title' }, title('Archief'), h('span', {}, 'Door de jaren heen')),
    h('div', { class: 'album' }, archive.map((item, i) =>
      h('a', { href: item.id + '/', style: { backgroundColor: item.color } },
        h('span', { class: 'snapshot' }, h('img', { src: imagePath(item, i === 0 ? 1 : 0), alt: '' })),
        h('strong', {}, item.year), h('span', {}, item.title, icon('arrow'))))),
  ]
}

function historyPage(item, slides) {
  const next = archive[(archive.indexOf(item) + 1) % archive.length]
  return [
    h('nav', { class: 'years', 'aria-label': 'Archief per jaar' },
      h('a', { href: 'archief/' }, 'Archief'),
      archive.map(({ year, id }) => h('a', { href: id + '/',
        'aria-current': item.id === id ? 'page' : undefined }, year))),
    gallery(item, slides, icon),
    h('div', { class: 'copy' },
      title(item.title),
      h('p', {}, item.story),
      item.note && h('p', {}, item.note),
      item.compare && button('compare', 'Vergelijk luchtfoto’s', icon('shuffle'), 'Vergelijk luchtfoto’s'),
      h('div', { class: 'demos' }, item.sources.map(([label, href]) =>
        h('a', { href, ...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener' } : {}) },
          label, icon('arrow')))),
      h('div', { class: 'pages' }, h('a', { href: 'archief/' }, 'Alle verhalen'),
        h('a', { href: next.id + '/' }, 'Naar ' + next.year, icon('next')))),
  ]
}
