# Mijn gezondheid online zetten

Neem altijd de nieuwste zip uit het gesprek met Claude. Je hebt toegang nodig tot het GitHub-project, het Vercel-project en Tess' iPhone.

## 1. Bestanden uploaden
1. Zet alles uit deze map in de hoofdmap van het GitHub-project, ook de mappen `api` en `eten`. Houd de bestandsnamen gelijk.
2. Staat er al een `vercel.json`? Voeg dan `functions` en `schedules` uit deze versie toe in plaats van het bestand te vervangen.
3. Wacht tot de deployment in Vercel klaar is. Mislukt die, dan blijft de oude versie online.

## 2. Meldingen aanzetten op de iPhone (eenmalig)
1. Laat het icoon op het beginscherm staan. De gegevens zijn aan dat icoon en dit webadres gekoppeld. Maak vooraf een back-up onderaan Dagboek.
2. Sluit de app en open hem opnieuw vanaf het beginscherm.
3. Tik op Vandaag bij Ochtendmelding op "Meldingen aanzetten" en daarna op "Code kopiëren".

## 3. Code in Vercel zetten (eenmalig)
1. Maak bij Settings, Environment Variables de variabele `MELDING_CODE` aan voor Production en plak de code erin. De code is geheim: zet hem niet in GitHub.
2. Kies bij Deployments voor Redeploy.
3. Test bij Observability, Schedules met "Run Schedule". De melding komt dan meteen.

De meldingen komen op dinsdag en donderdag rond 5:30 en op andere dagen rond 8:00 (tijdzone Amsterdam). Op het gratis Vercel-abonnement kan dat ruim tien minuten later worden.

Komt er niets? Kijk in Vercel bij Logs. Zet iemand de meldingen uit en weer aan, dan hoort daar een nieuwe code bij.

Bij latere updates is alleen stap 1 nodig.

## Het nieuwe icoon "Yes Tes" op de iPhone
Een iPhone ververst een bestaand icoon niet. Verwijder het oude icoon pas op het einde, want daarmee wis je ook de gegevens van die app.
1. Open de app met het oude icoon en maak onderaan Dagboek een back-up. Bewaar die in Bestanden.
2. Open het webadres in Safari en kies Deel, Zet op beginscherm. Houd de naam "Yes Tes".
3. Open het nieuwe icoon en kies onderaan Dagboek "Back-up terugzetten".
4. Controleer of alles er staat. Verwijder dan pas het oude icoon.
5. Gebruik je meldingen? Zet ze in de nieuwe app opnieuw aan en vervang de code in Vercel (stap 2 en 3).
