# Zuhause

Haushalts-App für zwei: Aufgaben, Routine, Ziele und Auswertung. Läuft unter https://mein-buecherregal.github.io/zuhause/

**Die App wird mit echten Daten benutzt.** Jede Änderung auf `main` geht nach bestandener Prüfung automatisch online, das dauert einige Minuten. Ob es geklappt hat, steht unter „Actions“. Ist dort etwas rot, bleibt die bisherige Version online.

## Mitarbeiten mit ChatGPT (Codex)
1. In ChatGPT unter Codex dein GitHub-Konto verbinden und dieses Projekt auswählen. Taucht es dort nicht auf, muss die Besitzerin des Projekts die Codex-Erweiterung in GitHub einmal für `zuhause` freigeben. Ohne diese Freigabe geht es mit Codex auf dem eigenen Computer: Projekt mit `git clone https://github.com/mein-buecherregal/zuhause` holen und den Ordner in Codex öffnen.
2. Beschreiben, was sich ändern soll. Die Regeln in `AGENTS.md` liest Codex selbst.
3. Den Vorschlag als Pull Request öffnen und zusammenführen („Merge“), am besten erst nach grüner Prüfung. Eine Freigabe ist nicht nötig. Danach laufen die Tests, und nur wenn sie bestehen, geht die Änderung online.

**Nie den Einladungslink eures Hauses in ChatGPT, den Code oder einen Kommentar schreiben.** Alles hinter `#haus=` ist der Schlüssel zu den Daten, und dieses Projekt ist öffentlich.

### Text zum Gegenchecken
> Lies `AGENTS.md`, dann alles in `quelle/`, `weiterleiter/worker.js`, `app/sw.js` und `firestore.rules`. Prüfe gründlich und ändere noch nichts. Achte auf Datenverlust bei zwei Handys oder offline, Fehler bei Datum, Woche, Jahreswechsel und Zeitumstellung, falsche Punkte, Datenschutz und die Bedienung auf dem iPhone. Nenne zu jedem Fund Datei und Funktion, einen konkreten Ablauf, der ihn auslöst, wie schlimm er ist und einen kleinen Vorschlag. Trenne Belegtes von Vermutungen.

## Auf dem eigenen Computer
`python3 bauen.py`, dann `python3 starten.py` und http://localhost:8125/zuhause/ öffnen. Dort „Neues, leeres Haus anfangen“ wählen, das ist ein getrenntes Testhaus.

## Eine Änderung zurücknehmen
Im zusammengeführten Pull Request auf „Revert“ klicken und den neuen Pull Request zusammenführen.
