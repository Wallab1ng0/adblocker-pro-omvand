# AdBlocker™ Pro (Omvänd Edition)

En parodi på en reklamblockerare som gör **raka motsatsen**. Slår du på den fylls sidan med
påhittade svenska annonser, många med skoltema. Lidel bjuder på gratis energidryck till alla med
elevkort (vid köp av ett 24-pack), Kontorsgiganten säljer en grafräknare för 89:- som räknar rätt
i 9 av 10 fall, och Studielån Express lånar ut till skollunchen med 4 899 % ränta.

**▶ [Prova demosidan](https://wallab1ng0.github.io/adblocker-pro-omvand/)** ·
**⬇ [Ladda ner Chrome-tillägget (.zip)](https://github.com/Wallab1ng0/adblocker-pro-omvand/releases/latest/download/adblocker-pro-omvand.zip)**

Projektet finns i två former som använder **samma annonser och samma motor**:

1. **Chrome-tillägget** (mappen `extension/`) kör kaoset på vilken webbplats som helst.
2. **Demosidan** (`index.html`) är en lugn mindfulness-blogg, *Zen-Bladet*, med en
   kontrollpanel högst upp. Den passar bra att visa upp på en skärm.

## Chrome-tillägget

### Installera

1. [Ladda ner zip-filen](https://github.com/Wallab1ng0/adblocker-pro-omvand/releases/latest/download/adblocker-pro-omvand.zip)
   och packa upp den. Om du har klonat repot kan du istället använda mappen `extension`.
2. Gå till `chrome://extensions`.
3. Slå på **Utvecklarläge** uppe till höger.
4. Klicka på **Läs in okomprimerat tillägg** och välj den uppackade mappen (den som innehåller
   `manifest.json`).
5. Surfa till valfri sida, till exempel svt.se. Klicka på den röda skölden i verktygsfältet
   (fäst den med pusselbiten om den inte syns) och slå på skyddet.

Om en flik redan var öppen när du installerade tillägget behöver du ladda om den.
Tillägg kan inte köras på `chrome://`-sidor eller i Chrome Web Store.

### Popupen

| Kontroll | Vad den gör |
| --- | --- |
| **Skyddet på/av** | Startar och pausar annonsflödet i alla flikar. Redan öppna annonser stannar kvar. |
| **Skyddsnivå** | *Lagom* (en annons var 2,2:e sekund), *Kaos* (var 0,8:e sekund) eller *Härdsmälta* (var 0,3:e sekund). |
| **Hydra-X** | Stänger du en annons öppnas två nya. |
| **Rymnings-X** | Stängningskrysset hoppar undan från muspekaren, upp till fyra gånger per annons. |
| **Ljud** | Retroljud skapade direkt i webbläsaren. De startar först efter att du klickat på sidan (webbläsarens regler). |
| **+1 annons** | Skapar en annons direkt i fliken. |
| **Panik-rensa** | Stänger av allt och tar bort alla annonser i alla flikar. |
| **Blockerade totalt** | Räknas negativt, förstås. Samma siffra visas på ikonen. |

Annonserna ritas i en Shadow DOM, så webbplatsens egen CSS påverkar dem inte. De går att dra runt.
Flikar i bakgrunden skapar inga nya annonser förrän du tittar på dem.

### Filer

| Fil | Innehåll |
| --- | --- |
| `manifest.json` | Manifest V3. Behörigheten `storage` räcker; content scripts körs på alla sidor. |
| `ads.js` | Alla 21 annonser och banderollen i nederkant: text, SVG-bilder och vad knapparna gör. |
| `ads.css` | Annonsernas utseende. |
| `adchaos.js` | Motorn: skapar, placerar och tar bort annonser, Hydra-X, Rymnings-X, studs, ljud. |
| `content.js` | Kopplar motorn till sidan och lyssnar på inställningarna i `chrome.storage`. |
| `background.js` | Räknar "Blockerade" utan att flikar skriver över varandra och visar siffran på ikonen. |
| `popup.html` / `popup.css` / `popup.js` | Kontrollpanelen. |
| `icons/` | Ikoner i 16, 32, 48 och 128 px. |

## Annonserna

Annonserna är gjorda för att likna riktiga annonser, inte en AI-demo. De har etiketten "Annons",
AdChoices-ikon, ett litet grått kryss, standardstorlekar (300×250, 728×90, 320×100), prisbubblor i
matbutiksstil och finstilt text. De använder systemtypsnitt och nästan inga emojis.

| Annons | Typ |
| --- | --- |
| Lidel: gratis energidryck* till alla med elevkort | Butiksannons |
| Kontorsgiganten: grafräknare TX-84 Plus, 89:- | Butiksannons |
| Kontorsgiganten: Back to school, upp till −70 % | Leaderboard 728×90 |
| Studielån Express: låna till skollunchen | Snabblån med "högkostnadskredit"-varning |
| Uppsatsfix: hela uppsatsen på 4 sekunder | Sökannons |
| "Du kanske också gillar" | Native-annonser |
| Studentmössan.se: mössa på avbetalning | Videoannons som aldrig går att hoppa över på riktigt |
| Cookie-banner med 84 912 partner | "Neka alla" går inte att träffa |
| skolplattan.se vill visa aviseringar | Båda knapparna säger "Tillåt" |
| Skolplattan: schemaändring, frånvaro, inlämning | App-notis |
| Öppna i appen Skolplattan (1,2 ★) | App-banner |
| Skolshoppen: lyckohjul (Ledig fredag, Extra läxa, Kvarsittning …) | Interaktiv |
| Studentflak 2027 | Studsar runt skärmen |
| Fyndhörnan: begagnad gympapåse | Nedräkning som aldrig tar slut |
| Smartest.se: klarar du högskoleprovet? | Quiz |
| Studie-Bertil, studievägledare (bot) | Chattwidget |
| Suddis & Co: hitta rätt kryss | Tre kryss, alla är fällor |
| Säkerhetsvarning: Måndag.dll | Falsk virusvarning |
| Dagens 1 000 000:e besökare | Enkätbluff |
| Fynd-Hallen: vatten i pulverform | Butiksannons |
| AdBlocker™ Pro Premium | Tillägget gör reklam för sig självt |

Alla företag och produkter är påhittade parodier.

**Lägga till en annons:** lägg ett nytt objekt i listan `ADS` i `extension/ads.js` och dess stil i
`extension/ads.css`. Använd inga `style="…"`-attribut i annonsernas HTML, eftersom vissa sajter
blockerar dem. Den nya annonsen syns både i tillägget och på demosidan.

## Demosidan

Öppna `index.html` i en webbläsare. Det räcker att dubbelklicka på filen. Mappen `extension/` måste
ligga bredvid, eftersom sidan hämtar annonserna därifrån.

Kontrollerna i verktygsfältet fungerar som i popupen. Knappen **🧩 Chrome-tillägg** visar hur
tillägget installeras.

Sidan fungerar utan internet tack vare den förgenererade `tailwind.css`. Med internet laddas också
Google Fonts och Tailwinds CDN som reserv.

### Generera om `tailwind.css`

Lägger du till nya Tailwind-klasser i `index.html` fungerar de direkt när du är online. För att de
ska fungera offline, generera om filen, till exempel med
[Tailwind CLI v3](https://v3.tailwindcss.com/docs/installation):

```
npx tailwindcss@3 --content ./index.html -o tailwind.css --minify
```

## Publicera en ny version

1. Höj `version` i `extension/manifest.json`.
2. Bygg zippen (`manifest.json` ska ligga direkt i den, inte i en undermapp):
   ```
   Compress-Archive -Path .\extension\* -DestinationPath .\adblocker-pro-omvand.zip -Force
   ```
3. Skapa en ny release på GitHub och ladda upp filen med exakt namnet `adblocker-pro-omvand.zip`.
   Då pekar nedladdningslänkarna automatiskt på den senaste versionen.

Demosidan publiceras med GitHub Pages direkt från grenen `main`, så den uppdateras vid varje push.

## Ansvarsfriskrivning

Allt är parodi. Inga riktiga produkter säljs, inga lån beviljas och ingen data samlas in.
