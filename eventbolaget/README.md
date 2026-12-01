# Eventbolaget – prototyp

Klickbar prototyp av en marknadsplats som kopplar ihop arrangörer med uthyrare av lokaler, teknik, montrar, catering och personal. Ingen backend: all data är exempeldata i `assets/eb.js` och sparas i webbläsarens localStorage, så att alla sidor delar samma demo.

| Sida | Roll |
|---|---|
| `index.html` | Publik webbplats: sök, kategorier, uthyrare, förfrågan, ansökan som uthyrare |
| `profil.html#<uthyrare>` | Publik profil för en uthyrare med prislista, tillgänglighet och omdömen |
| `mitt-event.html` | Arrangörens sida: jämför offerter och välj uthyrare |
| `uthyrare.html` | Uthyrarportal: förfrågningar, offerter, bokningar, kalender, utbud, profil, utbetalningar, meddelanden |
| `backoffice.html` | Eventbolagets backoffice: pipeline, förfrågningar, bokningar, uthyrare och ansökningar, kunder, ekonomi, inställningar |
| `logga-in.html` | Rollval för demon |

Demodatumet är 1 december 2026. Återställ demodatat under Inställningar i backoffice eller på inloggningssidan.
