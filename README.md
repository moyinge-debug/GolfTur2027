# Arabella Golf Mallorca 2027

Mobilvennlig PWA for golfreisen 7.–11. april 2027. Appen er laget uten eksterne
avhengigheter og lagrer spiller-, score- og bookingdata lokalt i nettleseren.

## Kjør lokalt

Server filene fra prosjektmappen med en lokal HTTP-server, for eksempel:

```sh
python3 -m http.server 8000
```

Åpne `http://localhost:8000`. Service worker og installasjon som PWA krever
HTTPS eller localhost. Last appen inn én gang mens du er på nett for å bruke den
offline senere.

## Funksjoner

- Program med dagsfilter, flytider, tee-times og bookingstatus.
- Hull-for-hull-føring, nettoresultater, lagvis Best Ball/Scramble/Irish Rumble
  og manuelt redigerbart Match Play-bracket.
- Matplan med bookingstatus, depositum, bord-for-12-sjekkliste og hentetid for
  taxi/minibuss.
- Spillere og spillehandicap, flykostnader og JSON-sikkerhetskopi.

Scorekortets offisielle slagindekser er ikke oppgitt. Inntil de legges inn,
fordeles handicap midlertidig etter hullnummer. Lokal lagring synkroniseres ikke
automatisk mellom ulike telefoner.
