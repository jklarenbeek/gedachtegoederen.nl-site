// The order of each series also identifies the original file in sources.json.
const installation = 'https://magicaleggonair.wixsite.com/mysite/copy-of-amsterdam-patterns'
const stage = 'https://www.tinekeogink.nl/performance'
const wind = 'https://www.merelkarhof.nl/work/wind-knitting-factory'
const bricks = 'https://stephanschagen.nl/projecten/Hembrugstenen%20Leemstenen%20Zaandam.html'

function work(title, alt, source, credit) {
  return { title, alt, source, credit }
}

export const works = {
  groei: [
    work('Manta', 'Zonlicht valt over een antracietkleurige stoel, geprint met zeewier uit de Noordzee.', 'https://dotunusual.com/#mantachair', 'Klarenbeek & Dros × Weedware'),
    work('Growing Facade', 'Een wandreliëf van gegroeide myceliumpanelen in München.', 'https://dotunusual.com/#growingfacade'),
    work('Diatom Glass', 'Een groep mondgeblazen groene vazen van algenglas.', 'https://dotunusual.com/#diatomglass'),
    work('Growing Facade II', 'Handen passen rechte en gebogen panelen op een rond houten frame.', 'https://dotunusual.com/#growingfacade'),
    work('Zeewier op hennep', 'Het licht schijnt door met zeewier beschilderde gordijnen op een terrazzo vloer.', 'https://dotunusual.com/#seaweedcurtains'),
  ],
  ruimte: [
    work('Nieuwe Kerkstraat', 'De houten uitbouw van een Amsterdamse benedenwoning, gezien vanuit de tuin.', 'https://stephanschagen.nl/projecten/Nieuwe%20Kerkstraat%20tiny%20stadsvilla.html'),
    work('Kijken in de Grond', 'Een open ladekast met bodemmonsters en kaarten op de IABR.', 'https://stephanschagen.nl/projecten/kijken-in-de-grond-installatie.html', 'Stephan Schagen & Thommas van Nus'),
    work('Westzijde, Zaandam', 'Architectuurmodel van een winkel met vier appartementen aan de Westzijde.', 'https://stephanschagen.nl/projecten/Appartementen%20Westzijde%20Zaandam.html'),
    work('Hembrugstenen', 'Een installatie van aan de wind gedroogde aardestenen op het Hembrugterrein.', bricks, 'Studio Stephan Schagen, Chrith, BIND & Kijken in de Grond'),
    work('Van aarde tot steen', 'Werktafel met grond en geperste aardestenen tijdens de workshop op het Hembrugterrein.', bricks, 'Studio Stephan Schagen, Chrith, BIND & Kijken in de Grond'),
  ],
  wind: [
    work('Windworks × Kvadrat', 'Een opstelling van eiken banken en krukken met rood en paars gestoffeerde zittingen.', 'https://www.merelkarhof.nl/work/windworks-furniture-kvadrat-variation'),
    work('Wind Knitting Factory', 'Een kleine windmolen aan een balkon breit een lange blauwe sjaal.', wind),
    work('Onder de wieken', 'Blauwe wol loopt door de ronde breimachine van de Wind Knitting Factory.', wind),
    work('Windworks Furniture', 'Een verzameling houten stoelen met gekleurde, door de wind gebreide bekleding.', 'https://www.merelkarhof.nl/work/windworks-furniture'),
    work('Bubbled Matter', 'Glazen luchtbellen stapelen zich op een spiegelend roze vlak.', 'https://www.merelkarhof.nl/work/bubbled-matter', 'Merel Karhof · Foto Floor Knaapen'),
  ],
  klank: [
    work('In de werkplaats', 'Dirk Jan bespeelt een gitaar aan zijn werkbank.', 'https://dirkjanschrander.com/'),
    work('Barbero 1951', 'Detail van het rozet en het etiket van de replica van de flamencogitaar van Sabicas.', 'https://dirkjanschrander.com/gitaar/flamenco-double-top/'),
    work('De klankkast', 'De gebogen houten rug van een gitaar in aanbouw op de werkbank.', 'https://dirkjanschrander.com/'),
    work('Naar Hermann Hauser', 'De houtverbinding tussen hals en rug van een klassieke gitaar.', 'https://dirkjanschrander.com/gitaar/hermann-hauser-classic-guitar/'),
    work('Aan de werkbank', 'Een blik in het atelier met handgereedschap en hout.', 'https://dirkjanschrander.com/'),
  ],
  stem: [
    work('The Midnight Diamonds', 'Tineke zingt en wijst het publiek in, tegen een blauwe achtergrond.', stage, 'Tineke Ogink · Foto Jostijn Ligtvoet'),
    work('Tanz der Vampire', 'Tineke als Sarah, in een rode jurk tegenover de vampier.', stage),
    work('We Will Rock You', 'Tineke rechts op het podium als Scaramouche, naast een busje.', stage),
    work('Sister Act', 'Tineke als Maria Roberta, tweede van links, tussen de andere nonnen.', stage),
    work('The Midnight Diamonds', 'Vier zangeressen op het podium in paars en blauw licht.', stage),
  ],
  pixel: [
    work('Monkey Grove', 'Een aapje op het eiland van een 3D-avontuur met reken-, taal- en muziekpuzzels.', 'https://jklarenbeek.github.io/monkeygrove/'),
    work('Yijing Explorer', 'De lijnen van een hexagram veranderen één voor één in de interactieve I Tjing.', 'https://jklarenbeek.github.io/yijingjs/'),
    work('Protosim', 'De startpagina van de simulator voor AVR- en RP2-firmware.', 'https://jklarenbeek.github.io/protosim/'),
    work('ProtoCircuit', 'De schakeling van Two-core square dance in de editor van het elektronicalab.', 'https://jipinx.nl/producten/protocircuit', 'Jipinx · Joham'),
    work('LabelOps', 'Opmaak van een etiket in de ontwerpomgeving van LabelOps.', 'https://jipinx.nl/producten/labelops', 'Jipinx · Joham'),
    work('ShopOps', 'Het kassascherm van een winkel met gekleurde toetsen per product.', 'https://jipinx.nl/producten/shopops', 'Jipinx · Joham'),
  ],
  patroon: [
    work('Jungle Drawings', 'Een kleurrijk gezicht vol getekende figuren, geïnspireerd op Iquitos in Peru.', 'https://magicaleggonair.wixsite.com/mysite/winkelwagen'),
    work('Amsterdam Patterns', 'Witte vormen, ontleend aan plattegronden van Amsterdamse woningen, lopen over de muur.', installation, 'Gemmaakt · Gemma Zuidervaart'),
    work('Het Kanten Randje', 'Een detail van het bedrukte doek op de tafel uit de Beurs van Berlage.', 'https://thisartfair.com/artist/gemma-zuidervaart/', 'Gemmaakt · This Art Fair'),
    work('Stad in patronen', 'Gemma bij een lang doek met herhaalde patronen aan de muur.', installation, 'Gemmaakt · Gemma Zuidervaart'),
    work('Amsterdam Patterns', 'Het witte reliëf loopt van de wand door op het plafond van de installatie.', installation),
  ],
}
