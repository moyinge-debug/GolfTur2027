# Arabella Ryder Cup 2027

Mobilvennlig PWA for golfturneringen 7.–11. april 2027. Appen har tre sider:
Forside, Spillere og Lag, og følger et Ryder Cup-inspirert rødt, blått og marineblått design.

Turneringen består av to lag med seks spillere på hvert lag og fem bekreftede
turneringsrunder. Øvrige runder vises som valgfrie eller sosiale runder.

## Kjør lokalt

Server filene fra prosjektmappen med en lokal HTTP-server, for eksempel:

```sh
python3 -m http.server 8000
```

Åpne `http://localhost:8000`. Service worker og installasjon som PWA krever
HTTPS eller localhost. Last appen inn én gang mens du er på nett for å bruke den
offline senere.

## Funksjoner

- Forsiden viser lagresultat, alle fem bekreftede turneringsrunder og valgfrie/sosiale runder.
- Spillersiden lar dere navngi de tolv spillerne, sette spillehandicap og fordele dem på Team Europa og Team USA.
- Lagsiden lar dere føre poeng for hver turneringsrunde og viser den samlede stillingen.

Data lagres lokalt i nettleseren og synkroniseres ikke automatisk mellom telefoner.
