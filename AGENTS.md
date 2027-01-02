# Hinweise für Codex und andere KI-Helfer

`main` enthält seit dem 02.01.2027 auf ausdrücklichen Wunsch des Auftraggebers Claudes Perlen-Startseite. Ziel: genau auf diesem Design und Inhalt weiterbauen, nicht neu anfangen. Der bisherige `main`-Entwurf ist unverändert im Zweig `Codex` gesichert.

1. Lies zuerst `.agents/skills/ksv-website-design/SKILL.md` (Design, Technik, Prüfung), dann `INHALT.md` (Texte, Zahlen, was fehlt). `DESIGN.md` enthält die Entscheidungen im Überblick, `CHANGELOG.md` den Verlauf.
2. Vor größeren Änderungen die Seite ansehen: `python3 vorschau.py` (Windows: `py vorschau.py`), dann http://127.0.0.1:8137/ öffnen. Per Doppelklick auf `index.html` läuft das 3D nicht.
3. Eigenen Branch von `main` anlegen, zum Beispiel `git switch -c codex/<aufgabe> origin/main`. Nicht direkt in `Claude` oder `main` schreiben, sondern einen Pull Request nach `main` öffnen.
4. Die Designregeln im Skill gehen allgemeinen Design-Skills vor.
5. Nichts erfinden: keine Namen, Termine, Zahlen, Erfolge. Keine privaten Daten, Fotos ohne Einverständnis oder Zugangsdaten ins Repo, es ist öffentlich.
6. Änderungen mit Datum in `CHANGELOG.md` eintragen. Veröffentlicht wird erst nach Absprache.
