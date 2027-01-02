# KSV-Website

Die öffentliche Website der Kreisschülervertretung Kreis Recklinghausen. Das Punktesystem ist ein separates Projekt.

## Was gehört wohin?

- **`main`** enthält seit dem 02.01.2027 auf ausdrücklichen Wunsch des Auftraggebers Claudes Website mit den 3D-Perlen. Dieser Entwurf ist die Grundlage für die weitere Arbeit, noch keine fertig geprüfte oder veröffentlichte Website.
- **`Codex`** sichert den bisherigen Website-Entwurf aus `main` unverändert auf Commit `e6f1def`. Er bleibt als frühere Variante erhalten.
- **`Codex-Experimente`** ist der Arbeitsbereich für Codex. Hier liegen Codex-Experimente, Entwürfe, KI-Skills und Projektunterlagen. Daraus kommen nur abgestimmte Website-Änderungen nach `main`.
- **`Claude`** ist der Arbeitsbereich für Claude. Hier entstehen unabhängig die eigenen Experimente und Entwürfe. Abgestimmte Website-Änderungen kommen nach `main`.

Neue Aufgaben beginnen auf einem eigenen Branch von `origin/main` und kommen per Pull Request nach `main`. Die Designregeln stehen in `.agents/skills/ksv-website-design/SKILL.md`, die Inhalte in `INHALT.md`. Die vorhandenen Experimentierzweige bleiben erhalten.

## Website ansehen und veröffentlichen

Die Website verwendet `index.html`, `erlebnis.css`, `erlebnis.js` und lokale Dateien unter `assets/`. Unter Windows mit `py vorschau.py` starten und `http://127.0.0.1:8137/` öffnen. Ein Doppelklick auf `index.html` reicht für die 3D-Ansicht nicht aus. `style.css` und `script.js` gehören zu älteren Entwürfen und werden nicht geladen.

Die Website ist noch ein Entwurf; Inhalte und Funktionen werden weiter ergänzt. Formulare bleiben Demos. Es erfolgt kein Deployment mit dieser Übernahme.
