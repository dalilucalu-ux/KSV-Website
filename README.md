# KSV-Website

Die öffentliche Website der Kreisschülervertretung Kreis Recklinghausen. Das Punktesystem ist ein separates Projekt.

## Was gehört wohin?

- **`main`** enthält den maßgeblichen Stand der Website: alle Dateien, die später veröffentlicht werden sollen, sowie `README.md` und `CHANGELOG.md`. Hier landen abgestimmte und geprüfte Änderungen.
- **`Codex-Experimente`** ist der Arbeitsbereich für Codex. Hier liegen Codex-Experimente, Entwürfe, KI-Skills und Projektunterlagen. Daraus kommen nur abgestimmte Website-Änderungen nach `main`.
- **`Claude`** ist der Arbeitsbereich für Claude. Hier entstehen unabhängig die eigenen Experimente und Entwürfe. Abgestimmte Website-Änderungen kommen nach `main`.

Vorhandene ältere Arbeits-Branches und offene Pull Requests bleiben zunächst erhalten, damit keine Entwürfe oder laufenden Abstimmungen verloren gehen. Sie gehören nicht zur dauerhaften Grundstruktur. Änderungen werden vor der Übernahme in `main` gemeinsam geprüft; dabei nur die freigegebenen Website-Dateien sowie gegebenenfalls README und Changelog übernehmen.

## Website ansehen und veröffentlichen

Die Website besteht derzeit aus `index.html`, `style.css`, `script.js` und dem Ordner `assets/`. Zum lokalen Ansehen `index.html` im Browser öffnen. Für die spätere Veröffentlichung über Cloudflare werden die Website-Dateien und `assets/` verwendet; README und Changelog können beim direkten Upload weggelassen werden.

Die Website ist noch ein erster Entwurf; Inhalte und Funktionen werden weiter ergänzt.
