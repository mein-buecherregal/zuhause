# Zuhause: Beschreibung für KI-Assistenten

Haushalts-App für zwei Personen (`a` und `b`), Bedienung vor allem auf dem iPhone, Oberfläche auf Deutsch. Statische Seite ohne Framework, gehostet auf GitHub Pages, Daten in Firebase Firestore.

## Feste Regeln
1. **Echte Daten sind in Benutzung.** Vorhandene Feldnamen, Raum-IDs (`rooms.js`) und Aufgaben-IDs nie umbenennen oder umdeuten. Neue Felder müssen fehlen dürfen. Nichts massenhaft löschen oder umschreiben.
2. **Nur in `quelle/` ändern.** `app/index.html` entsteht durch `python3 bauen.py` und wird nicht eingecheckt.
3. **Keine Geheimnisse in den Code oder ins Repository:** kein Haus-Schlüssel (`#haus=…`), keine Adresse des Weiterleiters, keine privaten Schlüssel. Das Repository ist öffentlich. `firebase-config.json` ist die normale öffentliche Web-Konfiguration.
4. Nie gegen das echte Haus testen. Die Tests arbeiten offline mit erfundenen Schlüsseln.
5. Jede Änderung auf `main` geht nach bestandenen Tests automatisch live (`.github/workflows`). Eine Freigabe ist nicht nötig, größere Änderungen trotzdem als Pull Request prüfen lassen und erst bei grüner Prüfung zusammenführen. Die Prüfung nie abschalten, umgehen oder Tests nur löschen, damit sie grün wird. Den Cache-Namen in `app/sw.js` setzt die Veröffentlichung selbst.
   Vor jeder Arbeit den neuesten Stand von `main` holen, denn mehrere Personen und KI-Assistenten arbeiten mit.
6. Texte der Nutzer immer mit `esc()` ausgeben. Keine doppelten `id`.
7. Kein zusätzliches Framework, kein Konto, kein Bezug auf eine bestimmte KI in der App.

## Gewünschte Gestaltung
- Ruhig und nicht überladen; Neues in bestehende Reiter einbauen.
- Punktestände und Auswertungen nur im Reiter „Auswertung“.
- „Neue Aufgabe“, „Neuer Einkauf“ und „Neues Ziel“ nur oben rechts.
- Startseite zeigt nur das Haus und scrollt nicht. Muss ab 320 px Breite funktionieren, hell und dunkel, in beiden Stilen (`data-style`).

## Dateien
| Datei | Aufgabe |
|---|---|
| `quelle/head.html` | HTML, CSS, alle Dialoge |
| `quelle/app.js` | gesamte Logik und Anzeige, läuft in einem eigenen Block |
| `quelle/rooms.js` | Räume, feste IDs |
| `quelle/cloud.js` | Verbindung zu Firestore, Haus-Schlüssel aus dem Link |
| `quelle/push.js` | Verschlüsselung (RFC 8291) und VAPID im Browser |
| `weiterleiter/worker.js` | Cloudflare Worker, reicht verschlüsselte Mitteilungen weiter und verschickt geplante Wiederholungen (KV `PLAN`, Cron alle 5 Minuten) |
| `app/sw.js` | Offline-Speicher und Anzeige der Mitteilungen |

## Ablauf in app.js
Firestore-Änderung → Rohdaten und wartende Änderungen zusammenführen → Modell berechnen (`M` Aufgaben, `Z` Ziele, `B` Einkäufe, `GL` Gläser, `DK` Herzen, `SG` Signale, `EV` Protokoll, `PV` Protokoll samt Punktebuchungen) → `draw()`. Geschrieben wird über `save([[id, felder], …])`; Schlüssel mit `log/` gehen ins Protokoll. `offer(text, rückgängig)` zeigt „Rückgängig“.

## Daten
Pfad: `s/<Haus-Schlüssel>/tasks/<id>` und `s/<Haus-Schlüssel>/log/<JJJJ-MM>_<a|b|minus>`. Geschrieben wird mit `set(…, {merge:true})`, `null` bedeutet entfernt, `hidden:true` gelöscht.

**Aufgabe:** `text, room, g` (Gruppe), `f` (Häufigkeit), `m` (Minuten), `pts, who` (`a`, `b`, `ab`, `0`), `wb` (Zuteilung durch), `date, sh` (wie oft geschoben), `done, at, by, ev, c` (angelegt), `nx` (Rhythmus nach dem ersten Mal), `wk` (Woche im Monat), `ab` (Startmonat), `pv` (Stand vor dem Erledigen), `ic` (Ticker-Symbol). Unterpunkte haben `p` = ID der Aufgabe.

**Häufigkeit `f`:** `o` Grundordnung (einmalig), `i` Ticker, `d` täglich, `w` wöchentlich, `w2` alle 2 Wochen, `m` monatlich, `q` vierteljährlich, `h` halbjährlich, `y` jährlich.

**Ziel:** `goal:true, text, who, z` (Anzahl), `zf` (`d w w2 m q h y`, `i` Ticker, `x10d` oder `x2m` eigener Zeitraum), `zs` (Starttag), `pts` (0 erlaubt).

**Glas:** `glas:true, text, c, bis` (optional), `vl` (Feier gezeigt). `art:'p'` Punkteglas mit `z` und `k` (kleine Belohnung). `art:'s'` zum Abhaken mit `eh` (Einheit), `gr` (Anzahl je Staffel), `d` (vorher Geschafftes), `pts`, `fa` (Farbe), `rv` (Bewertungen je Person: `s` Sterne, `x` Kommentar).

**Herz:** `dk:true, text, who, by, c, seen, bp` (Bonuspunkte). **Signal:** `sig, text, room, who, by, c, seen, gl, ok, pl, cx`. **Einkauf:** `buy`.

**Protokolleintrag** in `e.<id>`: `t` Zeit, `k` Aufgabe, `l` Teil, `w` wer, `m` Minuten, `p` Punkte, `r` Raum, `x` Name, `s` Teilname, `z/zf/zs` bei Zielen, `art` (`s` Minus fürs Schieben, `v` Veto, `d` Bonus zum Herz).

## Wichtige Spielregeln
- Grundordnung bringt beim ersten Erledigen 20 % mehr und rutscht danach, wenn gewünscht, in die Routine.
- Schieben einer Aufgabe mit Datum kostet etwas. Routine kostet nie Punkte.
- Ein erreichtes Ziel mit mindestens einer Woche Zeitraum gibt einmal Gratis-Schieben. Der Wochensieger bekommt ein Veto.
- Gemeinsame Aufgaben: Jeder hat einen eigenen Teil. Gemeinsame Ziele: Punkte werden geteilt.
- Raum und Haus: 100 %, wenn keine Grundordnung offen und keine Routine fällig ist. Ticker zählen dabei nicht.
- Bonuspunkte zum Herz füllen das gemeinsame Punkteglas nicht.
- Dachboden und Büro sind bis „Level 2“ gesperrt. Level 2 ist noch nicht gebaut.

## Bauen und Testen
Nötig: Python 3, Node und einmalig:
```
pip install playwright && playwright install chromium
cd tests && npm install && cd ..
```
Danach `python3 bauen.py` und `python3 testen.py` (einzeln: `python3 testen.py t30`). Die Tests bedienen die App in einem simulierten iPhone-Format. Erfolgreich heißt: keine JavaScript-Fehler und kein Abbruch. Viele Ergebnisse werden nur ausgegeben, nicht automatisch verglichen; bei Einzelaufruf die Ausgabe lesen.

## Bekannte Grenzen
- Wer den Haus-Link kennt, hat vollen Zugriff. Das ist Absicht (kein Konto), aber ein guter Prüfpunkt. Die Datenbankregeln verlangen nur anonyme Anmeldung und einen mindestens 20 Zeichen langen Schlüssel.
- `firestore.rules` ist die Vorlage aus dem Projekt. Maßgeblich ist, was in Firebase eingetragen ist.
- Der private VAPID-Schlüssel liegt in den Hausdaten, damit beide Geräte ohne eigenen Server senden können.
- Gleichzeitige Änderungen am selben Feld: Die letzte gewinnt.
- Die stündliche Wiederholung von Signalen ist auf einem echten iPhone noch nicht bestätigt.
- Der Code ist sehr dicht geschrieben. Bitte nicht nebenbei komplett umformatieren, sonst lassen sich Änderungen nicht mehr vergleichen.
