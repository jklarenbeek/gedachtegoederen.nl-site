import { createLexicalIndex, lexicalTerms } from '@tangleai/core/lexical'

export const makers = [
  {
    id: 'klarenbeek-dros', name: 'Klarenbeek & Dros', art: 'groei', color: '#ff9462',
    field: 'Biodesign & materiaalonderzoek',
    bio: 'Eric Klarenbeek en Maartje Dros laten materialen groeien. Voor hun Mycelium Project printen ze vormen waarin schimmeldraden plantenresten aan elkaar binden. In hun Light Catchers valt het licht door dunne, gekleurde cellen van algen en zeewier.',
    links: [['dotunusual.com', 'https://dotunusual.com/']],
    topics: 'natuur paddenstoelen 3D ontwerp design licht kleur ruimte groei',
  },
  {
    id: 'stephan-schagen', name: 'Stephan Schagen', art: 'ruimte', color: '#d8e94d',
    field: 'Architectuur & landschap',
    bio: 'Voor Stephan begint een ontwerp met de geschiedenis van een plek. Hij leest de lijnen in het landschap en volgt ze tot in de details van een gebouw, een bankje of een verbinding tussen twee stukken hout.',
    links: [['stephanschagen.nl', 'https://stephanschagen.nl/']],
    topics: 'natuur ruimte bouwen cultuurhistorie materiaal hout omgeving',
  },
  {
    id: 'merel-karhof', name: 'Merel Karhof', art: 'wind', color: '#aebeff',
    field: 'Textiel & kinetisch ontwerp',
    bio: 'Bij Merel bepaalt het weer de lengte van een sjaal. De wieken van haar Wind Knitting Factory drijven een breimachine aan. Elke windvlaag breit een stukje verder. Zo kun je achteraf aan het textiel aflezen hoe hard het waaide.',
    links: [['merelkarhof.nl', 'https://www.merelkarhof.nl/']],
    topics: 'wind energie wol breien natuur kleur ritme design materiaal beweging patronen',
  },
  {
    id: 'dirk-jan-schrander', name: 'Dirk Jan Schrander', art: 'klank', color: '#ffbd58',
    field: 'Gitaarbouw & restauratie',
    bio: 'In zijn werkplaats in Krommenie bouwt Dirk Jan klassieke gitaren en flamencogitaren met de hand. Als gitarist luistert én voelt hij hoe een instrument reageert. Ook voor reparaties en restauraties kun je bij hem terecht.',
    links: [['dirkjanschrander.com', 'https://dirkjanschrander.com/']],
    topics: 'hout muziek klank geluid ritme gitaar bouwen snaren',
  },
  {
    id: 'tineke-ogink', name: 'Tineke Ogink', art: 'stem', color: '#ffb9cf',
    field: 'Zang, spel & presentatie',
    bio: 'Tineke zingt solo en meerstemmig, van folk tot soul en jazz. Als actrice stapt ze op festivals tussen het publiek voor interactief theater. Als presentator geeft ze het woord weer door.',
    links: [['tinekeogink.nl', 'https://www.tinekeogink.nl/']],
    topics: 'podium muziek stem geluid klank ritme performance acteren interactie',
  },
  {
    id: 'jipinx-gemmaakt', name: 'Jipinx & Gemmaakt', art: 'pixel', color: '#d5b9ff',
    field: 'Software & beeldende kunst',
    bio: 'Joham (Jipinx) maakt software, van de kassa in een theewinkel tot deze interactieve poster. Gemma Zuidervaart (Gemmaakt) vindt patronen in de stad. In Het Kanten Randje verweeft ze vormen uit Amsterdam en ideeën van architect Berlage in een doek van acht bij vijf meter.',
    links: [['Jipinx', 'https://jipinx.nl/'], ['Gemmaakt', 'https://magicaleggonair.wixsite.com/mysite'],
      ['This Art Fair', 'https://thisartfair.com/artist/gemma-zuidervaart/'], ['Instagram', 'https://www.instagram.com/gemma_zuidervaart/'],
      ['Steemit', 'https://steemit.com/@gemmaakt'], ['LinkedIn', 'https://www.linkedin.com/in/gemma-zuidervaart-klarenbeek-b35b42182']],
    topics: 'digitaal code ontwerp computer interactie programmeren patronen textiel kunst symmetrie Amsterdam Patterns',
  },
]

const index = createLexicalIndex(makers.map(({ id, name, field, bio, topics }) => {
  const terms = lexicalTerms([name, field, bio, topics].join(' '))
  // Also find partial words as the visitor types a name or discipline.
  const prefixes = new Set(terms.flatMap(word => Array.from(word, (_, i) => word.slice(0, i + 1))))
  return { id, text: [...terms, ...prefixes].join(' ') }
}))

export function search(query) {
  const words = lexicalTerms(query)
  if (!words.length) return makers
  return index.rank(words.join(' ')).map(hit => makers.find(maker => maker.id === hit.id))
}
