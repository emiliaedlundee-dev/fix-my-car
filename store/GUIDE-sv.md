# Så lägger ni ut Fix My Car på Google Play

En enkel guide, steg för steg. Ta det i lugn takt, ni behöver inte göra allt samma dag.

**Så här fungerar appen:** den är **gratis** att ladda ner och visar en liten reklamruta längst ner (från Google AdMob). Den som vill kan ta bort reklamen för alltid med ett engångsköp för **19 kr**.

**Det här behöver ni:**
- Ett Google-konto (Gmail). Använd samma konto till allt nedan.
- 25 US-dollar (ungefär 250 kr) som betalas en gång, med kort
- Legitimation (körkort, pass eller id-kort), Google vill kontrollera vem ni är
- En Android-telefon (Google kräver att kontot verifieras med en riktig telefon)
- Ett bankkonto som pengarna ska komma till
- Filerna i mappen `nyckel` som ni fått av Claude (uppladdningsnyckeln)

---

## Steg 1. Skapa utvecklarkontot
1. Gå till **play.google.com/console** och logga in med ert Google-konto.
2. Välj **Personligt konto** (For yourself).
3. Fyll i namn, adress och telefonnummer. Utvecklarnamnet syns i butiken, till exempel "Fix My Car" eller ert namn.
4. Betala 25 USD.
5. Ladda upp bild på legitimationen när Google ber om det. Det kan ta några dagar innan kontot är godkänt.
6. Installera appen **Google Play Console** på Android-telefonen och logga in. Det verifierar att ni har en riktig telefon.

## Steg 2. Skapa en betalningsprofil (för att få betalt för "Ta bort reklam")
1. I Play Console, klicka på **Inställningar** (Setup) i menyn till vänster, sedan **Betalningsprofil** (Payments profile).
2. Klicka **Skapa betalningsprofil** (Create payments profile).
3. Välj land **Sverige** och kontotyp **Individ** (Individual).
4. Fyll i namn och adress, exakt som på legitimationen.
5. Lägg till bankkontot: **IBAN** och **BIC/SWIFT** (står i internetbanken, ofta under kontoinformation).
6. Google skickar en liten testinsättning (några kronor) till kontot inom några dagar. Titta i internetbanken vilket belopp det var och skriv in det i Play Console för att bekräfta.
7. Google frågar också om ni är **näringsidkare** (trader) enligt EU:s regler. Tar ni betalt eller visar reklam räknas ni oftast som det. Då visas namn, adress, telefon och mejl på appens butikssida. Vill ni inte visa hemadressen kan ni fundera på en annan postadress.

Bra att veta:
- Google behåller 15 % av köpet. Av 19 kr får ni ungefär 15 kr efter moms och avgift.
- Pengarna betalas ut en gång i månaden när ni har tjänat ihop en minsta summa.
- Inkomsten ska deklareras. Fråga Skatteverket om ni är osäkra på hur.

## Steg 3. Skapa ett AdMob-konto (för reklamen)
1. Gå till **admob.google.com** och logga in med **samma** Google-konto.
2. Välj land **Sverige** och tidszon, godkänn villkoren. AdMob kan använda samma betalningsprofil som i steg 2.
3. Klicka **Appar → Lägg till app** (Apps → Add app). Välj **Android**. På frågan om appen redan finns i en butik: svara **Nej**. Appnamn: **Fix My Car**.
4. Nu får ni ett **app-id** som ser ut så här: `ca-app-pub-1234567890123456~1234567890` (med **~**).
5. Klicka **Annonsenheter → Lägg till annonsenhet → Banner** (Ad units → Add ad unit → Banner). Namn: **Banner**. Klicka **Skapa**.
6. Nu får ni ett **annonsenhets-id** som ser ut så här: `ca-app-pub-1234567890123456/1234567890` (med **/**).
7. **Skicka båda id:na till Claude**, så byter Claude ut testreklamen mot er riktiga reklam. Fram till dess visar appen Googles testreklam.
8. Samtyckesrutan (GDPR): klicka **Integritet och meddelanden → Europeiska regler** (Privacy & messaging → European regulations). Klicka **Skapa meddelande** (Create message), välj appen Fix My Car, språk **svenska** och **engelska**, och klicka **Publicera** (Publish). Det är den rutan som frågar användare i EU om samtycke till reklam.
9. När appen finns ute på Google Play (steg 9): gå till appen i AdMob och klicka **Länka till butik** (Add app store details), så att AdMob ser att det är er app.

Viktigt: klicka **aldrig** på er egen reklam, och be inte andra göra det. Då kan Google stänga AdMob-kontot.

## Steg 4. Lägg in uppladdningsnyckeln på GitHub (görs en gång)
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

## Steg 5. Bygg appfilen
1. På GitHub, klicka på fliken **Actions**.
2. Välj **Android app (Google Play)** till vänster och klicka **Run workflow** → **Run workflow**.
3. Vänta ungefär 5 minuter tills det blir en grön bock.
4. Klicka på körningen och scrolla ner till **Artifacts**. Ladda ner **fix-my-car-play-store**. Det är en zip-fil, packa upp den. Inuti finns filen som slutar på **.aab**. Den laddar ni upp till Google Play.
5. Vill ni testa appen på er egen telefon först? Ladda ner **fix-my-car-apk** och öppna .apk-filen på telefonen. (Köpet "Ta bort reklam" fungerar bara när appen är installerad från Google Play.)

Appen byggs också av sig själv varje gång något ändras på hemsidan, så den senaste versionen finns alltid under Actions.

## Steg 6. Skapa appen i Play Console
1. Klicka **Skapa app** (Create app).
2. Appnamn: `Fix My Car – Laga bilen själv`. Standardspråk: **Svenska**.
3. Välj **App** och **Gratis** (Free).
4. Kryssa i att ni följer reglerna och klicka **Skapa app**.

## Steg 7. Fyll i butikssidan och formulären
- Texterna finns i `listing-sv.md` (svenska) och `listing-en.md` (engelska). Kopiera och klistra in.
- Bilderna finns i mappen `images`: ikon, funktionsgrafik och skärmbilder.
- Alla svar på frågorna under **Appinnehåll** (App content), även reklam och datasäkerhet, finns i `svar-play-console.md`.

## Steg 8. Sluten test: 12 testare i 14 dagar
Nya personliga konton måste testa appen innan den får läggas ut för alla.
1. Samla minst **12 personer** med Android-telefon (familj, vänner, kollegor). Ta gärna 15 st för säkerhets skull. Ni behöver deras Gmail-adresser.
2. Gå till **Testa och släpp → Testning → Sluten testning** (Test and release → Testing → Closed testing) och skapa ett spår.
3. Lägg till testarnas mejladresser i en lista.
4. Ladda upp .aab-filen från steg 5 och skicka den till granskning. Granskningen tar oftast 1 till 3 dagar.
5. **Skapa köpet "Ta bort reklam"** (det går först när en version är uppladdad): **Tjäna pengar → Produkter → Produkter i appen** (Monetize → Products → In-app products) → **Skapa produkt**. Produkt-id: `remove_ads` (exakt så). Namn: Ta bort reklam. Pris: **19 kr**. Klicka **Spara** och **Aktivera**.
6. Vill ni att testarna ska kunna prova köpet utan att betala? Lägg in deras mejl under **Inställningar → Licenstestning** (Setup → License testing). Då betalar de med ett testkort och inga riktiga pengar dras.
7. Skicka testlänken till testarna. De ska gå med i testet, installera appen och **behålla den i 14 dagar i rad**. Be dem öppna den ibland.

## Steg 9. Ansök om att publicera för alla
1. När 14 dagar har gått blir knappen **Ansök om produktionsåtkomst** (Apply for production) klickbar på startsidan i Play Console.
2. Svara på frågorna om hur testet gick. Svara ärligt och utförligt, till exempel vad testarna tyckte och vad ni ändrade.
3. Google svarar oftast inom en vecka.
4. Sedan: **Produktion** → skapa en version → ladda upp senaste .aab → skicka till granskning. Klart!
5. Gör steg 3.9 (länka appen i AdMob).

## Uppdateringar senare
Varje ändring i appen bygger en ny .aab automatiskt (steg 5). Ladda upp den under **Produktion → Skapa ny version**. Numret räknas upp av sig självt.

## Efter publiceringen: begränsa gratisversionen på hemsidan
I dag finns appen helt gratis och utan reklam på hemsidan (emiliaedlundee-dev.github.io/fix-my-car). När Play-appen är ute kan vi till exempel:
- låta hemsidan bli en enkel sida med bilder och en knapp till Google Play, eller
- visa bara några få jobb gratis och resten med en upplåsningskod för 19 kr (samma pris som i appen).
Säg till när det är dags, så fixar Claude det. Observera att koden på GitHub är öppen för alla så länge projektet är publikt. Vill ni stänga den helt kan projektet göras privat. Då slutar den gratis hemsidan att fungera (med GitHubs gratiskonto), men appbygget fortsätter att fungera.

---

**Kom ihåg:** appen ska alltid visa att allt arbete sker på egen risk, och att man ska lämna bilen till en verkstad om man är osäker eller ny på bilar. Det står redan i appen och i butikstexten.
