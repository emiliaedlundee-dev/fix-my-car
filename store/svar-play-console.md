# Svar till formulären i Play Console

Play Console ställer en massa frågor under **Policy → Appinnehåll** (App content). Här är svaren för Fix My Car: **gratis app med reklam (Google AdMob) och ett engångsköp "Ta bort reklam" för 19 kr**. Frågorna visas på engelska i Play Console, därför står de engelska orden inom parentes.

## Integritetspolicy (Privacy policy)
https://emiliaedlundee-dev.github.io/fix-my-car/privacy.html

## Appåtkomst (App access)
**Alla funktioner är tillgängliga utan särskild åtkomst** (All functionality is available without special access). Appen har ingen inloggning.

## Annonser (Ads)
**Ja, appen innehåller annonser** (Yes, my app contains ads).

## Innehållsklassificering (Content rating)
- E-post: edlund1@live.se
- Kategori: **Referens, nyheter eller utbildning** (Reference, News, or Educational)
- Våld, sexuellt innehåll, svordomar, droger, alkohol, tobak: **Nej** på allt
- Hasardspel / spel om pengar (Gambling): **Nej**
- Kan användare prata med varandra eller dela innehåll (Users can interact or exchange content): **Nej**
- Delar appen användarens plats (Shares location): **Nej**
- Kan man köpa digitala saker i appen (Digital purchases): **Ja** (köpet "Ta bort reklam")
- Är appen en webbläsare eller sökmotor (Web browser or search engine): **Nej**. YouTube-knappen öppnar YouTube i en egen app.
- Förväntat resultat: **PEGI 3 / Alla åldrar**, med märkningen "Köp i appen".

## Målgrupp (Target audience)
Välj **18 år och äldre** (18 and over). Appen handlar om att laga bilar, och då gäller inte Googles extra regler för reklam i appar för barn.
Fråga "Kan appen locka barn?" (Appeal to children): **Nej**.

## Annons-id (Advertising ID)
Använder appen annons-id? **Ja**. Syfte: **Annonser eller marknadsföring** (Advertising or marketing).

## Datasäkerhet (Data safety)
Reklamen från Google AdMob samlar in viss data. Därför ska ni svara så här:

1. Samlar appen in eller delar någon av de obligatoriska datatyperna? **Ja**
2. Krypteras all data under överföring? **Ja**
3. Kan användare be om att data raderas? **Nej** (vi har ingen egen data om användarna. Google hanterar reklamdatan.)
4. Kryssa i de här datatyperna:

| Datatyp i Play Console | Insamlad | Delad | Syfte (kryssa i alla tre) | Valfri? |
| --- | --- | --- | --- | --- |
| Plats → **Ungefärlig plats** (Approximate location) | Ja | Ja | Annonser, Analys, Bedrägeriförebyggande | Nej, krävs |
| Appaktivitet → **Appinteraktioner** (App interactions) | Ja | Ja | Annonser, Analys, Bedrägeriförebyggande | Nej, krävs |
| Appinfo och prestanda → **Kraschloggar** och **Diagnostik** | Ja | Ja | Annonser, Analys, Bedrägeriförebyggande | Nej, krävs |
| Enhets-id eller andra id → **Enhets-id eller andra id** (Device or other IDs) | Ja | Ja | Annonser, Analys, Bedrägeriförebyggande | Nej, krävs |

Syftena heter på engelska *Advertising or marketing*, *Analytics* och *Fraud prevention, security, and compliance*. Behandlas datan tillfälligt (Ephemeral)? **Nej**.

Allt annat (namn, mejl, kontakter, bilder, hälsa och så vidare): **samlas inte in**.

Köpet "Ta bort reklam" sköts helt av Google Play, så det behöver inte fyllas i som insamlad data.

Källa: Googles egen lista för AdMob, https://developers.google.com/admob/android/privacy/play-data-disclosure

## Nyhetsapp (News app): **Nej**
## Covid-19-app: **Nej**
## Myndighetsapp (Government app): **Nej**
## Finansiella funktioner (Financial features): **Appen har inga finansiella funktioner**
## Hälsa (Health): **Appen har inga hälsofunktioner**

## Pris (Monetize → App pricing)
**Gratis** (Free).

## Produkt i appen (Monetize → Products → In-app products)
| Fält | Värde |
| --- | --- |
| Produkt-id (Product ID) | `remove_ads` (exakt så, kan inte ändras sen) |
| Namn | Ta bort reklam |
| Beskrivning | Tar bort reklamen i appen för alltid. |
| Pris | 19 kr (SEK 19.00) |
| Typ | Engångsköp (One-time product), inte prenumeration |

## Butiksinställningar (Store settings)
- Apptyp: **App**
- Kategori: **Bilar och fordon** (Auto & Vehicles)
- Kontaktmejl: edlund1@live.se
- Webbplats: https://emiliaedlundee-dev.github.io/fix-my-car/

## Bilder att ladda upp (finns i mappen `store/images`)
| Vad | Fil | Storlek |
| --- | --- | --- |
| Appikon | `play-icon-512.png` | 512 × 512 |
| Funktionsgrafik (Feature graphic) | `feature-graphic-sv.png` / `feature-graphic-en.png` | 1024 × 500 |
| Skärmbilder telefon (2–8 st) | `screenshot-sv-1.png` … `screenshot-sv-7.png` och `screenshot-en-…` | 1080 × 1920 |

Mappen `raw-sv` och `raw-en` har samma skärmbilder utan text runt om, om ni hellre vill använda dem.
