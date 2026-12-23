import { makers } from './makers.js'
import { archive } from './archive.js'
import { imagePath } from './gallery.js'

const name = 'Stichting Gedachtegoederen'
const description = 'Acht makers delen een oude school aan de Populierenlaan 46 in Krommenie. Ontdek hun werk en de geschiedenis van Stichting Gedachtegoederen.'
const summaries = {
  'klarenbeek-dros': 'Eric Klarenbeek en Maartje Dros laten materialen groeien. Bekijk hun ontwerpen met mycelium, algen en zeewier.',
  'stephan-schagen': 'Architect Stephan Schagen leest het landschap en de geschiedenis van een plek. Bekijk zijn gebouwen en experimenten met leemstenen.',
  'merel-karhof': 'Hoe lang wordt een sjaal als de wind bepaalt hoe snel je breit? Ontdek de Wind Knitting Factory en ander werk van Merel Karhof.',
  'dirk-jan-schrander': 'Kijk binnen bij Dirk Jan Schrander in Krommenie, waar hij klassieke gitaren en flamencogitaren bouwt, repareert en restaureert.',
  'tineke-ogink': 'Tineke Ogink zingt, speelt en presenteert. Bekijk haar op het podium en tussen het publiek, van meerstemmige zang tot interactief theater.',
  jipinx: 'Joham maakt als Jipinx interactieve software. Probeer Monkey Grove, verken de I Tjing met Yijing Explorer of simuleer een microcontroller in Protosim.',
  gemmaakt: 'Gemma Zuidervaart maakt als Gemmaakt tekeningen en ruimtelijke patronen. Bekijk Jungle Drawings, Amsterdam Patterns en ander werk.',
  2006: 'Wat maakt een plek openbaar? Bekijk de onderzoekskaart van Workshopping Bucharest en straatbeelden van Boekarest uit april 2006.',
  2008: 'Bekijk de fabrieken langs de Zaan en vergelijk luchtfoto’s van Oostzijde 355 in Zaandam, het vroegere adres van Gedachtegoederen.',
  2014: 'Een perron aan de Zaan en een luchtverbinding naar het ziekenhuis. Bekijk het ontwerp van Gedachtegoederen voor station Zaandam Kogerveld.',
  2023: 'Fiets langs de Pixelpoort in Zaandam. Bekijk hoe tekeningen van Zaankanters een tegelwand werden en hoe die er na de restauratie uitziet.',
  2025: 'Van Zaandam naar de Wethouder Jan Blankenschool in Krommenie. Bekijk het schoolplein, de bouwtekeningen en luchtfoto’s van de Populierenlaan.',
}

export const pages = [
  { id: '', title: 'Makers in Krommenie', description },
  { id: 'makers', title: 'Makers', description: 'Bekijk het werk van Klarenbeek & Dros, Stephan Schagen, Merel Karhof, Dirk Jan Schrander, Tineke Ogink, Jipinx en Gemmaakt.' },
  { id: 'stichting', title: 'Over de stichting', description: 'Van een fabriek in Zaandam naar de oude school in Krommenie. Maak kennis met de acht makers die hier sinds december 2025 hun ateliers delen.' },
  { id: 'contact', title: 'Contact en adres', description: 'Neem contact op met Stichting Gedachtegoederen en bekijk de route naar de ateliers aan de Populierenlaan 46, 1561 VB Krommenie.' },
  { id: 'archief', title: 'Beeldarchief', description: 'Blader door de geschiedenis van Gedachtegoederen. Bekijk de Pixelpoort, de fabriek in Zaandam en de oude school in Krommenie.' },
  ...makers.map(item => ({ id: item.id, title: item.name, description: summaries[item.id], item })),
  ...archive.map(item => ({ id: item.id, title: item.year + ' · ' + item.title, description: summaries[item.year], item })),
]

export const pathFor = id => id ? id + '/' : './'

export function metadata(page, root) {
  const { id, title, description, item } = page
  const url = new URL(pathFor(id), root).href
  const label = id ? title + ' | ' + name : name + ' — ' + title
  const image = new URL('delen/' + (id || 'home').replace('/', '-') + '.jpg', root).href
  const alt = item ? title + ' · ' + item.works[0].alt : label
  const organization = {
    '@type': 'Organization', '@id': root + '#stichting', name, url: root,
    email: 'info@gedachtegoederen.nl',
    address: { '@type': 'PostalAddress', streetAddress: 'Populierenlaan 46',
      postalCode: '1561 VB', addressLocality: 'Krommenie', addressCountry: 'NL' },
  }
  const webpage = {
    '@type': ({ makers: 'CollectionPage', archief: 'CollectionPage', contact: 'ContactPage', stichting: 'AboutPage' })[id] ?? 'WebPage',
    name: label, url, description, inLanguage: 'nl-NL', image,
    isPartOf: { '@id': root + '#website' }, publisher: { '@id': organization['@id'] },
  }
  if (item) webpage.associatedMedia = item.works.map((work, i) => ({
    '@type': 'ImageObject', contentUrl: new URL(imagePath(item, i), root).href,
    caption: work.title, creditText: work.credit ?? item.name,
  }))
  return {
    label, url,
    tags: {
      description, 'og:title': label, 'og:type': 'website', 'og:site_name': name,
      'og:locale': 'nl_NL', 'og:description': description, 'og:url': url, 'og:image': image,
      'og:image:type': 'image/jpeg', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': alt,
      'twitter:card': 'summary_large_image', 'twitter:title': label, 'twitter:description': description,
      'twitter:image': image, 'twitter:image:alt': alt,
    },
    json: JSON.stringify({ '@context': 'https://schema.org', '@graph': [organization,
      { '@type': 'WebSite', '@id': root + '#website', name, url: root, inLanguage: 'nl-NL' }, webpage] }).replaceAll('<', '\\u003c'),
  }
}
