# Stichting Gedachtegoederen

[Open de interactieve poster](https://jklarenbeek.github.io/gedachtegoederen.nl-site/)

De zeven voorwerpen zijn speciaal voor de poster gegenereerde illustraties, geen afbeeldingen van het werk van de makers. Via ieder voorwerp ga je naar een atelier. De makerslijst ondersteunt zoeken op naam, materiaal en vak. Met het potlood kun je tekenen. Het bloemsymbool herhaalt iedere lijn acht keer rond het midden. De tekening blijft in het geopende tabblad tot je herlaadt.

## Werk bekijken

Klik op een voorwerp voor een selectie van het werk. Veeg, kies een miniatuur of gebruik de pijltjestoetsen. De titel onder de foto opent de bron. Klik op een afdruk voor het volledige beeld, klik nogmaals om in te zoomen en sleep om details te bekijken. Escape sluit eerst de vergroting en daarna het profiel.

De galerijen tonen 36 foto's, tekeningen en schermafbeeldingen. [src/works.js](src/works.js) bevat de Nederlandse bijschriften, bronpagina’s en bekende naamsvermeldingen. [sources.json](sources.json) koppelt iedere lokale WebP aan de exacte bron of de live toepassing voor de drie schermafbeeldingen. De werken en foto's blijven van de oorspronkelijke rechthebbenden. De licentie van de repository geldt niet voor deze beelden.

Een link zoals [Jipinx · Yijing Explorer](https://jklarenbeek.github.io/gedachtegoederen.nl-site/jipinx/#2) verwijst naar de tweede afdruk van Jipinx. Houd de volgorde van de werken in stand om gedeelde links geldig te houden.

## Beeldarchief

De [vijf verhalen](https://jklarenbeek.github.io/gedachtegoederen.nl-site/archief/) hebben samen 19 beelden. Het jaartal op een kaart is het jaar van het verhaal. Bekijk het bijschrift bij de afdruk voor de datering en de bron van het beeld. In [src/archive.js](src/archive.js) staan de verhalen, in [sources.json](sources.json) de originele bestanden per jaar en volgnummer. Voor de studie Onderweg komt het kaartbeeld uit de linkerhelft van pagina 86 van de pdf.

De luchtfoto’s van Beeldmateriaal Nederland via PDOK (CC BY) gebruiken per plek hetzelfde kader van 240 bij 160 meter in EPSG:28992, gecentreerd op de BAG-adrespunten. Vergelijk [Zaandam in 2016 en 2024](https://jklarenbeek.github.io/gedachtegoederen.nl-site/archief/2008/#vergelijk) en [Krommenie in 2016 en 2025](https://jklarenbeek.github.io/gedachtegoederen.nl-site/archief/2025/#vergelijk). Ook voor archiefbeelden en afgeleide deelkaarten blijven de rechten bij de oorspronkelijke rechthebbenden. Bronvermelding alleen geeft geen gebruiksrecht.

## Vindbaarheid en delen

De build maakt met JarenJS voor iedere route een HTML-bestand met de zichtbare inhoud, een canonical, Open Graph, X-kaart en JSON-LD. De beschrijvingen staan in [src/pages.js](src/pages.js). De oude links met een hekje blijven werken. Deel de nieuwe paden voor een eigen voorbeeld per profiel en verhaal. Een volgnummer na het hekje selecteert een afdruk binnen die pagina.

De standaardwaarde voor SITE_URL is de GitHub Pages-preview. Stel bij verhuizing naar een eigen domein SITE_URL op de volledige publieke basis-URL in tijdens de build. Controleer dan ook robots.txt aan de hoofdmap van het domein. Op GitHub Pages staat de site in een submap en bepaalt het hoofddomein welk robots.txt-bestand geldt. De sitemap staat in [sitemap.xml](https://jklarenbeek.github.io/gedachtegoederen.nl-site/sitemap.xml).

Na een wijziging aan de omslagbeelden of titels genereer je de JPEG-bestanden in public/delen opnieuw met `npm run build && node cards.js` met Playwright Chromium geïnstalleerd. Neem de afbeeldingen mee in de commit. De volgende build kopieert ze naar dist/.

## Lokaal

Gebruik Node.js 24 en npm. Voer in de hoofdmap uit

```sh
git submodule update --init --depth 1 vendor/jarenjs vendor/tangleai
npm ci
npm run dev
```

Open [localhost:5173](http://127.0.0.1:5173/). De ontwikkelserver volgt wijzigingen in de JavaScript- en CSS-bronnen. Start hem opnieuw na een wijziging in public/ of om de statische HTML opnieuw te genereren.

## Onderhoud

- In [src/makers.js](src/makers.js) staan de profielen, zoektermen en portfoliolinks. De websites van de makers zijn de bronnen voor de teksten. De statische pagina’s worden met dezelfde gegevens opgebouwd.
- [src/archive.js](src/archive.js) vermeldt bronnen per gebeurtenis. Het eerste jaar in het archief is geen vastgestelde oprichtingsdatum. De oude website vermeldde de eerdere ateliers aan Oostzijde 355. De stichting leverde de huidige bezetting en verhuisdatum aan.
- JarenJS verzorgt de weergave en DOM-updates. TangleAI doorzoekt lokaal de profielen via de lexicale index van JarenJS. Geen API-sleutel of server nodig. De build leest de publieke exports uit de twee vastgezette submodules, zonder hun eigen ontwikkelomgevingen te installeren.
- De lettertypen Anton, DM Sans en Caveat worden lokaal geladen. De distributie bevat de licenties in licenses.txt.

## ZIP voor de hostingprovider

Voer na de lokale installatie in de hoofdmap uit

```sh
npm run package
```

Dit bouwt de actuele website in een lege tijdelijke map voor `https://gedachtegoederen.nl/`, ook als `SITE_URL` anders staat ingesteld. De preview in `dist/` blijft intact. Het ZIP-bestand verschijnt in de hoofdmap van het project, bijvoorbeeld `gedachtegoederen.nl-v1.2.1.zip`.

De bestandsnaam volgt de versie in `package.json`. Een volgende build met dezelfde versie vervangt die ZIP. Voor een nieuw versienummer kun je eerst `npm version patch --no-git-tag-version` uitvoeren. Oudere versies blijven bewaard.

Stuur de ZIP naar de provider. Laat de provider de bestaande site eerst veiligstellen en daarna de ZIP rechtstreeks in de webroot uitpakken, met `index.html` op het hoogste niveau. De provider heeft alleen statische hosting met HTTPS nodig.

## Testen en publiceren

```sh
npx playwright install chromium
npm test
```

De tests draaien op het subpad van GitHub Pages. Voor Firefox en WebKit installeer je ook die Playwright-browsers en gebruik je respectievelijk `ENGINE=firefox npm test` en `ENGINE=webkit npm test`.

Bij een push naar main bouwt [GitHub Actions](.github/workflows/pages.yml) de statische site met `npm run build`, test in drie browsers en publiceert uitsluitend dist/ via GitHub Pages. Handmatig publiceren kan ook met **Run workflow** op main. Het domein gedachtegoederen.nl staat los van deze preview.
