import { works } from './works.js'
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
    id: 'jipinx', name: 'Jipinx', art: 'pixel', color: '#d5b9ff',
    field: 'Software & interactie',
    bio: 'Joham bouwt software onder de naam Jipinx. In Monkey Grove oefenen kinderen spelenderwijs met rekenen en taal. Yijing Explorer laat zien hoe de 64 hexagrammen van de I Tjing samenhangen. Met Protosim draai je de code van een microcontroller op je eigen computer.',
    links: [['jipinx.nl', 'https://jipinx.nl/'], ['GitHub', 'https://github.com/jklarenbeek'],
      ['LinkedIn', 'https://www.linkedin.com/in/jklarenbeek/']],
    topics: 'digitaal code ontwerp computer interactie programmeren game spel muziek educatie simulatie AVR firmware elektronica RP2040 RP2350',
  },
  {
    id: 'gemmaakt', name: 'Gemmaakt', art: 'patroon', color: '#ff9acc',
    field: 'Beeldende kunst & patronen',
    bio: 'Gemma Zuidervaart tekent wat ze meemaakt. Haar Jungle Drawings zijn geïnspireerd op haar reizen naar Iquitos in de Peruaanse Amazone. Voor Amsterdam Patterns vertaalde ze tien Amsterdamse woonplekken uit haar eigen leven naar een patroon dat van de muur het plafond op loopt.',
    links: [['Magical Egg', 'https://magicaleggonair.wixsite.com/mysite'], ['Instagram', 'https://www.instagram.com/gemma_zuidervaart/'],
      ['This Art Fair', 'https://thisartfair.com/artist/gemma-zuidervaart/'], ['Steemit', 'https://steemit.com/@gemmaakt'],
      ['LinkedIn', 'https://www.linkedin.com/in/gemma-zuidervaart-klarenbeek-b35b42182']],
    topics: 'patronen textiel kunst symmetrie Amsterdam Patterns installatie kant illustratie tekening',
  },
].map(maker => ({ ...maker, works: works[maker.art] }))

const index = createLexicalIndex(makers.map(({ id, name, field, bio, topics, works }) => {
  const terms = lexicalTerms([name, field, bio, topics, ...works.map(w => w.title)].join(' '))
  // Also find partial words as the visitor types a name or discipline.
  const prefixes = new Set(terms.flatMap(word => Array.from(word, (_, i) => word.slice(0, i + 1))))
  return { id, text: [...terms, ...prefixes].join(' ') }
}))

export function search(query) {
  const words = lexicalTerms(query)
  if (!words.length) return makers
  return index.rank(words.join(' ')).map(hit => makers.find(maker => maker.id === hit.id))
}
