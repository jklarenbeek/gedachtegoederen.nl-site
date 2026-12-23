const workshop = 'https://bukresh.blogspot.com/2006/04/workshopping-bucharest.html'
const city = 'https://bukresh.blogspot.com/2006/04/traffic-toned-windows-and-identity.html'
const onderweg = 'https://s3.eu-central-1.amazonaws.com/bna-downloads/documents/Onderweg_2015.pdf#page='
const news = 'https://zaanstad.nieuws.nl/actueel/pixelpoort-in-fietstunnel-provincialeweg-in-ere-hersteld'
const school = 'https://zaans-industrieel-erfgoed.nl/pages_3/selectie%20wederopbouw.pdf#page=34'
const pixel = 'https://dotunusual.com/#pixelpoort'
const aerial = 'https://www.pdok.nl/ogc-webservices/-/article/luchtfoto-landelijke-voorziening-beeldmateriaal'

function print(title, alt, credit, source) {
  return { title, alt, credit, source }
}

// Both orthophotos use the same RD bounding box, centred on the BAG address.
function pair(address, year, alt) {
  return [year, 2016].map(date => print(address + ' · ' + date,
    alt + ' in ' + date, 'Beeldmateriaal Nederland via PDOK · CC BY', aerial))
}

export const archive = [
  {
    year: '2006', title: 'Een week in Boekarest', art: 'ruimte', color: '#ffa8c7',
    story: 'Wat maakt een plek openbaar? Voor Workshopping Bucharest wilden ontwerpers samen met architect Wim Cuyvers de openbare ruimte van Boekarest onderzoeken. Bij het plan van Maartje Dros en Anne Heinsbroek staat een kaart met onderzoekslijnen dwars door de stad. Stichting Gedachtegoederen staat in het jaarverslag van het Stimuleringsfonds voor Architectuur als aanvrager.',
    note: 'De kaart komt uit het onderzoeksplan. De straatfoto’s laten Boekarest diezelfde maand zien.',
    works: [
      print('Dwars door Boekarest', 'Onderzoekskaart van Boekarest met een raster van rode lijnen', 'Maartje Dros & Anne Heinsbroek · 2006', workshop),
      print('De stad als reclamebord', 'Uitzicht over een drukke straat met een gevelhoge reclame in Boekarest', 'felix · Bükreş Blog · april 2006', city),
      print('Een garage op straat', 'Een witte opvouwbare garage tussen de bomen in Drumul Taberei', 'felix · Bükreş Blog · april 2006', city),
    ],
    sources: [['Bükreş Blog', workshop], ['Jaarverslag 2006', 'https://catalogus.boekman.nl/pub/JS/SR02-2006.pdf#page=14']],
  },
  {
    year: '2008', title: 'Een fabriek vol makers', art: 'klank', color: '#ffac62',
    story: 'Langs de Zaan kregen oude fabrieken nieuwe bestemmingen. Tussen de pakhuizen en fabriekspanden in het rapport Cultuur Impuls ISV duikt onze naam op. Het fabriekspand van Gedachtegoederen was toen al in gebruik als culturele broedplaats.',
    note: 'Onze ateliers aan de Oostzijde lagen ingeklemd tussen de straat en het water. Zoek nummer 355 midden op de luchtfoto.',
    compare: 2024,
    works: [
      print('De Oostzijde vanaf de Zaan', 'Zwart-witfoto van de fabrieksgebouwen langs de Oostzijde in Zaandam', 'Wim de Jong · Gemeentearchief Zaanstad · ongedateerd', 'https://www.deorkaan.nl/erfgoedpartijen-willen-mazzoni-gebouw-en-verffabriek-evert-koning-behouden/'),
      print('Het Hilkocomplex · 2010', 'Fabrieksgevels en de hoge schoorsteen van Hilko aan de Zaan', 'Archief Cees Kingma · Zaans Industrieel Erfgoed', 'https://zaans-industrieel-erfgoed.nl/pages_4/schoorstenen_in_de_zaanstreek.html'),
      ...pair('Oostzijde 355', 2024, 'De oude locatie in Zaandam van boven, met links de Zaan en rechts de weg'),
    ],
    sources: [['Parels Rijgen Zaanstad', 'https://catalogus.boekman.nl/pub/P10-0186.pdf#page=11']],
  },
  {
    year: '2014', title: 'Een station aan het water', art: 'wind', color: '#91d6f8',
    story: 'Draai de perrons van Zaandam Kogerveld eens om. Ineens stap je uit aan de Zaan. In de ontwerpstudie Onderweg stelden Stephan Schagen, Dingeman Deijs, Eric Klarenbeek en Maartje Dros dat voor onder de naam Gedachtegoederen. Ze tekenden zelfs een verbinding door de lucht naar het ziekenhuis.',
    works: [
      print('Station Zaandam Kogerveld', 'Stationsingang aan de overkant van de weg tussen bomen en fietsen', 'Theo Baart · BNA Onderzoek', onderweg + 83),
      print('Zicht op de Zaan · 1930', 'Historisch vogelperspectief op de bocht in de Zaan', 'Uit Onderweg · BNA Onderzoek', onderweg + 85),
      print('De perrons omgeklapt', 'Kaarten en doorsneden van de bestaande situatie en het voorstel voor het station', 'Gedachtegoederen · ontwerpstudie', onderweg + 86),
    ],
    sources: [['Onderweg · BNA Onderzoek', onderweg + 85], ['Stephan Schagen', 'stephan-schagen/']],
  },
  {
    year: '2023', title: 'De Pixelpoort hersteld', art: 'pixel', color: '#d8e94d',
    story: 'Van dichtbij zie je losse tegeltjes. Van een afstand verschijnt een Zaanse zeemeermin. Voor de fietstunnel langs de Provincialeweg in Zaandam brachten Reinder Bakker, Hester van Dijk, Maartje Dros en Eric Klarenbeek tekeningen van Zaankanters samen. In juli 2023 was de tegelwand na een restauratie weer compleet.',
    works: [
      print('Weer heel · juli 2023', 'Een fietser passeert de herstelde kleurrijke tegelwand van de Pixelpoort', 'Gemeente Zaanstad via Zaanstad Nieuws', news),
      print('Molen van tegels', 'Een Zaanse molen opgebouwd uit vierkante tegels langs het fietspad', 'Klarenbeek & Dros · Overtreders W', pixel),
      print('Door de tunnel', 'Tegelfiguren in de tunnel met een voorbijflitsende fietser', 'Klarenbeek & Dros · Overtreders W', pixel),
      print('Kleur langs het fietspad', 'Fietsers langs een reeks figuren in de Pixelpoort', 'Klarenbeek & Dros · Overtreders W', pixel),
    ],
    sources: [['Zaanstad Nieuws', news], ['Zaanse Kunstwerken', 'https://www.zaansekunstwerken.eu/kunstwerken/zaandam-1'], ['Klarenbeek & Dros', 'klarenbeek-dros/']],
  },
  {
    year: '2025', title: 'Van fabriek naar school', art: 'ruimte', color: '#b5baff',
    story: 'In december 2025 verruilden we Oostzijde 355 in Zaandam voor de oude Wethouder Jan Blankenschool aan de Populierenlaan 46 in Krommenie. In Zaandam deelden we de plek ook met Victorine Pasman, Sara Bjarland, James Beckett en Martijn Hendriks. In Krommenie kwamen Joham en Gemma erbij.',
    note: 'Architect H. Bunders tekende de school. Het bouwdossier van 31 mei 1955 laat zelfs de trapleuning zien.',
    compare: 2025,
    works: [
      print('Op het schoolplein', 'De Wethouder Jan Blankenschool met klimrek en schoolplein in Krommenie', 'Zaans Industrieel Erfgoed · ongedateerd', school),
      print('De gevels · bouwdossier 1955', 'Geveltekeningen met rijen ramen van de school aan de Populierenlaan', 'H. Bunders · OA-0205, dossier 2334', school),
      print('De trap · bouwdossier 1955', 'Bouwtekening van de traptreden en de leuning in de school', 'H. Bunders · OA-0205, dossier 2334', school),
      ...pair('Populierenlaan 46', 2025, 'Het schoolgebouw met het plein en de omringende straten in Krommenie van boven'),
    ],
    sources: [['Bouwdossier en foto', school], ['De makers van nu', 'makers/']],
  },
].map(item => ({ ...item, id: 'archief/' + item.year }))
