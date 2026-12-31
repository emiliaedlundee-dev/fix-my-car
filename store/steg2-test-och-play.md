# Fix My Car steg 2: testa köp, abonnemang och Bluetooth innan riktiga kunder

Den nya versionen ligger på testgrenen `claude/autodiagnos`. Den är inte ute på hemsidan eller i Google Play än.

Gör stegen i den här ordningen. Ingenting når riktiga kunder förrän du själv släpper versionen i produktion (steg 6).

## 1. Ändra priset på "Ta bort reklam" till 59 kr

1. Öppna Play Console och välj Fix My Car.
2. Gå till **Tjäna pengar med Play → Produkter → Produkter i appen**.
3. Öppna **remove_ads**.
4. Ändra priset till **59 SEK** och tryck **Spara**.

Appen hämtar priset från Google Play. Det står "59 kr" bara om priset inte kan hämtas.

## 2. Skapa verkstadsabonnemanget (149 kr i månaden)

1. Gå till **Tjäna pengar med Play → Produkter → Prenumerationer** och tryck **Skapa prenumeration**.
2. Fyll i:
   - **Produkt-id:** `workshop` (exakt så, med små bokstäver; det går inte att ändra senare)
   - **Namn:** Fix My Car för verkstäder
3. Tryck **Lägg till basabonnemang** och fyll i:
   - **Basabonnemangs-id:** `monthly`
   - **Typ:** Förnyas automatiskt
   - **Faktureringsperiod:** 1 månad
   - **Pris:** 149 SEK
4. **Aktivera** basabonnemanget.

Om id:na inte är exakt `workshop` och `monthly` hittar appen inte abonnemanget.

## 3. Lägg till testare för köp (gratis testköp)

1. Gå till **Inställningar → Licenstestning** (i Play Console, inte i appen).
2. Lägg till Google-kontot (Gmail) på telefonen som du testar med.
3. Välj **Licenssvar: RESPOND_NORMALLY**.

Licenstestare betalar inte. De får välja ett testkort när de köper. Testabonnemang förnyas ungefär var 5:e minut i stället för varje månad och avslutas av sig själva efter några förnyelser.

## 4. Ladda upp en testversion till intern testning

1. Jag bygger en ny .aab från testgrenen när du säger till. Ladda inte upp den i produktion.
2. Gå till **Testa och släpp → Testning → Intern testning**, skapa en ny utgåva och ladda upp .aab-filen.
3. Lägg till dig själv som testare och installera appen via testlänken.

Play Console frågar om de nya behörigheterna (Bluetooth). Svaren finns i avsnitt 7 nedan.

## 5. Testa i telefonen (bocka av)

**Reklam och "Ta bort reklam"**
- [ ] Reklambannern syns längst ned.
- [ ] "Ta bort reklamen för 59 kr" visar rätt pris.
- [ ] Köp med testkortet. Reklamen försvinner.
- [ ] Avinstallera och installera igen. Tryck "Återställ köp". Reklamen ska vara borta.

**Verkstadsabonnemang**
- [ ] Startsidan → "För verkstäder" visar 149 kr per månad.
- [ ] Starta abonnemanget med testkortet. Verkstadsläget öppnas.
- [ ] Skapa en arbetsorder och en kundrapport.
- [ ] "Inställningar → Hantera abonnemang" öppnar Google Play. Säg upp där.
- [ ] När testabonnemanget har gått ut (efter några minuter) är verkstadsläget låst igen.

**OBD2-läsare** (du behöver en ELM327-läsare, ofta 100 till 300 kr)
- [ ] Parkoppla läsaren i telefonens Bluetooth-inställningar (PIN 1234 eller 0000).
- [ ] Slå på tändningen. AutoDiagnos → Läs av bilen → Parkopplad läsare.
- [ ] Felkoderna, motorlampan och "Beredskap för avgaskontroll" visas.
- [ ] Om något inte fungerar, öppna **Teknisk logg**, ta en skärmbild och skicka den till mig.
- [ ] Har du en Bluetooth LE-läsare? Testa "Bluetooth LE-läsare" också.
- [ ] Radera felkoder bara på en bil där felet är åtgärdat.

**Min bil, besiktning och felkoder**
- [ ] Spara bilen, lägg till en reparation och en påminnelse. Stäng appen helt och öppna igen. Allt ska finnas kvar.
- [ ] Kopiera säkerhetskopian och klistra in den i ett mejl till dig själv.

## 6. Släpp till alla

När allt ovan fungerar säger du till mig. Då:
1. slår jag ihop testgrenen med huvudversionen (hemsidan uppdateras),
2. bygger en ny .aab,
3. och du laddar upp den i **Produktion**.

## 7. Svar i Play Console

**Appinnehåll → Datasäkerhet:** svaren ändras inte.
- Bilar, historik, kunder och arbetsordrar sparas bara i telefonen och skickas inte från den, så de räknas inte som "insamlade".
- Bluetooth-data stannar i telefonen.
- Reklamen (AdMob) och köpen (Google Play) är samma som förut.

**Behörigheter, om Play frågar:**
- *Bluetooth (BLUETOOTH_CONNECT, BLUETOOTH_SCAN):* "Används för att ansluta till en OBD2-läsare som användaren själv väljer, för att läsa felkoder från bilen."
- *Plats (bara Android 11 och äldre):* "Krävs av Android för att söka efter Bluetooth-enheter på äldre versioner. Appen använder eller sparar inte platsen."

**Butikstexten:** när versionen är ute kan vi lägga till AutoDiagnos, felkoder, Min bil och besiktningshjälp i beskrivningen. Säg till, så skriver jag förslag.
