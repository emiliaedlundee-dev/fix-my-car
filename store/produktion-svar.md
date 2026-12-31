# Svar till "Ansök om produktionsåtkomst" (Apply for production)

När de 14 testdagarna har gått blir knappen **Ansök om produktionsåtkomst** klickbar på startsidan i Play Console. Där ställs ungefär de här 10 frågorna i tre delar. Svaren nedan är på engelska, eftersom Googles granskare läser engelska. Kopiera dem rakt in.

**Ändra det som står inom [hakparenteser]** så att det stämmer med ert test. Svara ärligt. Google nekar oftare korta och allmänna svar, så låt gärna svaren vara långa och konkreta.

---

## Del 1. Om ert slutna test (About your closed test)

### 1. Hur hittade ni testare? (How did you recruit users for your closed test?)
> We invited friends, family and colleagues who drive and sometimes fix their own cars. We sent them the opt-in link by email and text message with short instructions on how to join, install the app and keep it for 14 days. [Change if you also used a group, a forum or a paid testing service.]

### 2. Hur lätt var det att hitta testare? (How easy was it to recruit testers?)
Välj det som stämmer, till exempel **Neither difficult nor easy** eller **Easy**.

### 3. Hur aktiva var testarna? (Describe the engagement you received from testers)
> [Number] testers joined and kept the app installed for the full 14 days. Most opened it several times a week. They picked their own car (brand, model, year, fuel and gearbox) and read the step-by-step guides for jobs they actually needed, for example changing wiper blades, bulbs, brake pads and engine oil. Some also tried the in-app purchase to remove ads with a test card, and switched between Swedish and English.

### 4. Sammanfatta feedbacken och hur ni samlade in den (Provide a summary of the feedback that you received. Include how you collected the feedback.)
> We collected feedback by talking to the testers, through messages and email, and by reading the Play Console pre-launch report and crash reports.
> The main feedback was:
> - The first test version crashed on start on some phones. We fixed it within a day.
> - Testers wanted more car models, including older and American cars.
> - They wanted the guides to fit their exact car (petrol, diesel, hybrid or electric, manual or automatic).
> - They wanted real photos of the cars and the parts, not only drawings.
> - Some photos showed people or only part of a car.
> - Search did not understand plural words, and choosing a year moved on too fast.
> [Add anything else your testers said.]

---

## Del 2. Om appen (About your app)

### 5. Vem är appen till för? (Who is the intended audience for your app?)
> Adult car owners (18+) who want to do simple maintenance and repairs on their own car and save money, from complete beginners to people with some experience. The app is in Swedish, English and Arabic.

### 6. Hur ger appen nytta? (Describe how your app provides value to the users)
> Fix My Car is a free step-by-step repair guide for cars. You pick your car (49 brands and over 850 models, by year, fuel and gearbox) and an area of the car, and get 141 common jobs with beginner-friendly steps, the tools you need, a sketch that shows where the part is, real photos of parts, a safety level and a link to matching YouTube videos. Notes adapt the guide to your car, and jobs that do not apply (for example an oil change on an electric car) are marked. Every guide has a clear safety warning, and jobs that need a workshop say so. The app needs no account and works offline.

### 7. Hur många installationer väntar ni er första året? (How many installs do you expect in your first year?)
Välj **0 – 1 000** (Under 1k) eller **1 000 – 10 000**. Gissa hellre för lågt än för högt.

---

## Del 3. Redo för produktion (Your production readiness)

### 8. Vad ändrade ni efter testet? (What changes did you make based on your closed test?)
> - Fixed the crash on start in the first test version, and turned code shrinking (R8) back on safely, checked in an emulator.
> - Added many more cars: from 16 to 49 brands and from about 300 to over 850 models, including older, electric and American cars, and BMW generations.
> - Made the guides fit each car: fuel and gearbox choice, notes for the chosen car, and warnings for jobs that do not apply.
> - Added real photos of car models and parts from Wikimedia Commons with credit, and an engine bay map with tappable points.
> - Reviewed every car photo by hand and replaced the ones that showed people or only part of a car.
> - Fixed the issues in the pre-launch report: search now understands plural words, choosing a year no longer skips the fuel and gearbox step, and a keyboard crash in the car picture is gone.
> - Added Arabic as a third language, with right-to-left layout.
> - Made the ad notice in the privacy policy and About page clearer.

### 9. Hur vet ni att appen är redo? (How did you decide that your app is ready for production?)
> The testers kept using the app for 14 days without crashes after the first fix, and the latest pre-launch report shows no crashes. We tested every guide page on several cars in all three languages with no errors. The ads, the consent dialog and the purchase to remove ads work in the test version. The app has a privacy policy, a clear disclaimer and a data safety form that matches the AdMob SDK.

### 10. Vad gjorde ni annorlunda den här gången? (What did you do differently this time?)
Visas bara om ni har fått nej förut. Annars hoppar ni över den.

---

## Efter att ni fått ja
1. Gå till **Testa och släpp → Produktion** (Test and release → Production) och tryck **Skapa ny version** (Create new release).
2. Ladda upp den senaste **.aab**-filen. Den finns under **Actions → Android app (Google Play)** på GitHub, i den översta gröna körningen, filen **fix-my-car-play-store** (en zip med .aab-filen i).
3. Skriv vad som är nytt (release notes), till exempel:
   - sv: "Första versionen: 49 bilmärken, över 850 modeller och 141 steg-för-steg-guider på svenska, engelska och arabiska."
   - en: "First release: 49 car brands, over 850 models and 141 step-by-step guides in Swedish, English and Arabic."
4. Välj länder (till exempel Sverige, eller alla), spara och skicka till granskning. Granskningen tar oftast några dagar.

Kolla också innan ni skickar:
- **Policy → Appinnehåll**: alla rutor ska vara gröna. Svaren finns i `svar-play-console.md`.
- **Butikssida**: texten i `listing-sv.md` och `listing-en.md` säger nu 49 bilmärken och över 850 modeller.
- **AdMob**: koppla appen i AdMob när den finns på Google Play, och fyll i betalningsuppgifter.
