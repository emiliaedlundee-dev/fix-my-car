# Så lägger ni ut Fix My Car på Google Play

En enkel guide, steg för steg. Ta det i lugn takt, ni behöver inte göra allt samma dag.

**Det här behöver ni:**
- Ett Google-konto (Gmail)
- 25 US-dollar (ungefär 250 kr) som betalas en gång, med kort
- Legitimation (körkort, pass eller id-kort), Google vill kontrollera vem ni är
- En Android-telefon (Google kräver att kontot verifieras med en riktig telefon)
- Ett bankkonto som pengarna från försäljningen ska komma till
- Filerna i mappen `nyckel` som ni fått av Claude (uppladdningsnyckeln)

---

## Steg 1. Skapa utvecklarkontot
1. Gå till **play.google.com/console** och logga in med ert Google-konto.
2. Välj **Personligt konto** (For yourself).
3. Fyll i namn, adress och telefonnummer. Utvecklarnamnet syns i butiken, till exempel "Fix My Car" eller ert namn.
4. Betala 25 USD.
5. Ladda upp bild på legitimationen när Google ber om det. Det kan ta några dagar innan kontot är godkänt.
6. Installera appen **Google Play Console** på Android-telefonen och logga in. Det verifierar att ni har en riktig telefon.

## Steg 2. Skapa en betalningsprofil (för att få betalt)
Appen kostar 12 kr, så Google måste veta vart pengarna ska.
1. I Play Console, klicka på **Inställningar** (Setup) i menyn till vänster, sedan **Betalningsprofil** (Payments profile).
2. Klicka **Skapa betalningsprofil** (Create payments profile).
3. Välj land **Sverige** och kontotyp **Individ** (Individual).
4. Fyll i namn och adress, exakt som på legitimationen.
5. Lägg till bankkontot: **IBAN** och **BIC/SWIFT** (står i internetbanken, ofta under kontoinformation).
6. Google skickar en liten testinsättning (några kronor) till kontot inom några dagar. Titta i internetbanken vilket belopp det var och skriv in det i Play Console för att bekräfta.
7. Google frågar också om ni är **näringsidkare** (trader) enligt EU:s regler. Säljer ni en app räknas ni oftast som det. Då visas namn, adress, telefon och mejl på appens butikssida. Vill ni inte visa hemadressen kan ni fundera på en annan postadress.

Bra att veta:
- Google behåller 15 % av priset. Av 12 kr får ni alltså ungefär 10 kr, minus moms som Google själva betalar in.
- Pengarna betalas ut en gång i månaden när ni har tjänat ihop en minsta summa.
- Inkomsten ska deklareras. Fråga Skatteverket om ni är osäkra på hur.

## Steg 3. Lägg in uppladdningsnyckeln på GitHub (görs en gång)
Appen byggs automatiskt på GitHub. För att Google ska godta den måste den signeras med er nyckel.
1. Gå till **github.com/emiliaedlundee-dev/fix-my-car** och logga in.
2. Klicka **Settings** → **Secrets and variables** → **Actions**.
3. Klicka **New repository secret**.
   - Name: `ANDROID_KEYSTORE_BASE64`
   - Secret: öppna filen `keystore-base64.txt` i mappen `nyckel`, markera allt (Ctrl+A), kopiera och klistra in.
   - Klicka **Add secret**.
4. Klicka **New repository secret** igen.
   - Name: `ANDROID_KEYSTORE_PASSWORD`
   - Secret: lösenordet från filen `losenord.txt`.
   - Klicka **Add secret**.

**Spara nyckeln säkert!** Lägg en kopia av hela mappen `nyckel` på ett USB-minne eller i en privat molnmapp. Dela den aldrig med någon och lägg den aldrig i GitHub-projektet. Tappar ni bort den går det att be Google om en ny, men det tar några dagar.

## Steg 4. Bygg appfilen
1. På GitHub, klicka på fliken **Actions**.
2. Välj **Android app (Google Play)** till vänster och klicka **Run workflow** → **Run workflow**.
3. Vänta ungefär 5 minuter tills det blir en grön bock.
4. Klicka på körningen och scrolla ner till **Artifacts**. Ladda ner **fix-my-car-play-store**. Det är en zip-fil, packa upp den. Inuti finns filen som slutar på **.aab**. Den laddar ni upp till Google Play.
5. Vill ni testa appen på er egen telefon först? Ladda ner **fix-my-car-apk** och öppna .apk-filen på telefonen.

Appen byggs också av sig själv varje gång något ändras på hemsidan, så den senaste versionen finns alltid under Actions.

## Steg 5. Skapa appen i Play Console
1. Klicka **Skapa app** (Create app).
2. Appnamn: `Fix My Car – Laga bilen själv`. Standardspråk: **Svenska**.
3. Välj **App** och **Betald** (Paid).
4. Kryssa i att ni följer reglerna och klicka **Skapa app**.
5. Gå till **Tjäna pengar → Apppris** (Monetize → App pricing) och sätt priset till **12 kr**.
   Viktigt: gör det här innan ni laddar upp något. En app som en gång varit gratis kan aldrig bli betald.

## Steg 6. Fyll i butikssidan och formulären
- Texterna finns i `listing-sv.md` (svenska) och `listing-en.md` (engelska). Kopiera och klistra in.
- Bilderna finns i mappen `images`: ikon, funktionsgrafik och skärmbilder.
- Alla svar på frågorna under **Appinnehåll** (App content) finns i `svar-play-console.md`.

## Steg 7. Sluten test: 12 testare i 14 dagar
Nya personliga konton måste testa appen innan den får läggas ut för alla.
1. Samla minst **12 personer** med Android-telefon (familj, vänner, kollegor). Ta gärna 15 st för säkerhets skull. Ni behöver deras Gmail-adresser.
2. Gå till **Testa och släpp → Testning → Sluten testning** (Test and release → Testing → Closed testing) och skapa ett spår.
3. Lägg till testarnas mejladresser i en lista.
4. Ladda upp .aab-filen från steg 4 och skicka den till granskning. Granskningen tar oftast 1 till 3 dagar.
5. Skicka testlänken till testarna. De ska gå med i testet, installera appen och **behålla den i 14 dagar i rad**. Be dem öppna den ibland.
6. Eftersom appen kostar pengar kan Google ta betalt 12 kr även av testarna. Om det händer kan ni återbetala dem under **Ordrar** (Order management) i Play Console.

## Steg 8. Ansök om att publicera för alla
1. När 14 dagar har gått blir knappen **Ansök om produktionsåtkomst** (Apply for production) klickbar på startsidan i Play Console.
2. Svara på frågorna om hur testet gick. Svara ärligt och utförligt, till exempel vad testarna tyckte och vad ni ändrade.
3. Google svarar oftast inom en vecka.
4. Sedan: **Produktion** → skapa en version → ladda upp senaste .aab → skicka till granskning. Klart!

## Uppdateringar senare
Varje ändring i appen bygger en ny .aab automatiskt (steg 4). Ladda upp den under **Produktion → Skapa ny version**. Numret räknas upp av sig självt.

## Efter publiceringen: begränsa gratisversionen på GitHub
I dag finns appen gratis på hemsidan (emiliaedlundee-dev.github.io/fix-my-car). När Play-appen är ute kan vi till exempel:
- låta hemsidan bli en enkel sida med bilder och en knapp till Google Play, eller
- visa bara några få jobb gratis på hemsidan.
Säg till när det är dags, så fixar Claude det. Observera att koden på GitHub är öppen för alla så länge projektet är publikt. Vill ni stänga den helt kan projektet göras privat. Då slutar den gratis hemsidan att fungera (med GitHubs gratiskonto), men appbygget fortsätter att fungera.

---

**Kom ihåg:** appen ska alltid visa att allt arbete sker på egen risk, och att man ska lämna bilen till en verkstad om man är osäker eller ny på bilar. Det står redan i appen och i butikstexten.
