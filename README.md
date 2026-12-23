# Stichting Gedachtegoederen

[Open de interactieve poster](https://jklarenbeek.github.io/gedachtegoederen.nl-site/)

De zeven voorwerpen zijn speciaal voor de poster gegenereerde illustraties, geen afbeeldingen van het werk van de makers. Via ieder voorwerp ga je naar een atelier. De makerslijst ondersteunt zoeken op naam, materiaal en vak. Met het potlood kun je tekenen. Het bloemsymbool herhaalt iedere lijn acht keer rond het midden. De tekening blijft in het geopende tabblad tot je herlaadt.

## Werk bekijken

Klik op een voorwerp voor een selectie van het werk. Veeg, kies een miniatuur of gebruik de pijltjestoetsen. De titel onder de foto opent de bron. Klik op een afdruk voor het volledige beeld, klik nogmaals om in te zoomen en sleep om details te bekijken. Escape sluit eerst de vergroting en daarna het profiel.

De galerijen tonen 36 foto's, tekeningen en schermafbeeldingen. [src/works.js](src/works.js) bevat de Nederlandse bijschriften, bronpagina’s en bekende naamsvermeldingen. [sources.json](sources.json) koppelt iedere lokale WebP aan de exacte bron of de live toepassing voor de drie schermafbeeldingen. De werken en foto's blijven van de oorspronkelijke rechthebbenden. De licentie van de repository geldt niet voor deze beelden.

Een link zoals [Jipinx · Yijing Explorer](https://jklarenbeek.github.io/gedachtegoederen.nl-site/#jipinx/2) verwijst naar de tweede afdruk van Jipinx. Houd de volgorde van de werken in stand om gedeelde links geldig te houden.

## Lokaal

Gebruik Node.js 24 en npm. Voer in de hoofdmap uit

```sh
git submodule update --init --depth 1 vendor/jarenjs vendor/tangleai
npm ci
npm run dev
```

Open [localhost:5173](http://127.0.0.1:5173/). De ontwikkelserver volgt wijzigingen in de JavaScript- en CSS-bronnen. Start hem opnieuw na een wijziging in public/.

## Onderhoud

- In [src/makers.js](src/makers.js) staan de profielen, zoektermen en portfoliolinks. De websites van de makers zijn de bronnen voor de teksten. Werk ook de eenvoudige HTML-versie in [public/index.html](public/index.html) bij als een link wijzigt.
- [src/archive.js](src/archive.js) vermeldt bronnen per gebeurtenis. Het eerste jaar in het archief is geen vastgestelde oprichtingsdatum. De oude website vermeldde de eerdere ateliers aan Oostzijde 355. De stichting leverde de huidige bezetting en verhuisdatum aan.
- JarenJS verzorgt de weergave en DOM-updates. TangleAI doorzoekt lokaal de profielen via de lexicale index van JarenJS. Geen API-sleutel of server nodig. De build leest de publieke exports uit de twee vastgezette submodules, zonder hun eigen ontwikkelomgevingen te installeren.
- De lettertypen Anton, DM Sans en Caveat worden lokaal geladen. De distributie bevat de licenties in licenses.txt.

## Testen en publiceren

```sh
npx playwright install chromium
npm test
```

De tests draaien op het subpad van GitHub Pages. Voor Firefox en WebKit installeer je ook die Playwright-browsers en gebruik je respectievelijk `ENGINE=firefox npm test` en `ENGINE=webkit npm test`.

Bij een push naar main bouwt [GitHub Actions](.github/workflows/pages.yml) de statische site met `npm run build`, test in drie browsers en publiceert uitsluitend dist/ via GitHub Pages. Handmatig publiceren kan ook met **Run workflow** op main. Het domein gedachtegoederen.nl staat los van deze preview.
