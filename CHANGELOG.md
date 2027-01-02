# Changelog

## 02.01.2027 – Perlen-Version als gemeinsame Grundlage

- Auf ausdrücklichen Wunsch des Auftraggebers Claudes Perlen-Website als neuen Stand für `main` übernommen. Der bisherige `main`-Entwurf bleibt unverändert im Zweig `Codex` auf Commit `e6f1def` erhalten; `Codex-Experimente` und `Claude` bleiben bestehen.
- README, Agentenhinweise und Arbeitsauftrag auf die neue Grundlage und Pull Requests nach `main` abgestimmt. Die Website-Dateien selbst bleiben gegenüber `Claude` unverändert. Kein Deployment.
- Lokale Werkzeuge: Blender 5.3.1, ffmpeg 8.1.1 und Pillow 12.2.0 waren bereits vorhanden. FontTools 4.69.1 und Brotli 1.2.1 nach Freigabe aus PyPI ergänzt; `playwright-core` 1.66.1 liegt außerhalb des Repositories im separaten Testordner.
- Kurzprüfung: WOFF2 mit FontTools gelesen und geschrieben, Brotli und Pillow geprüft. Chrome zeigt die 3D-Startansicht mit reduzierter Bewegung bei 1440 und 390 Pixel Breite ohne JavaScript-Fehler oder seitliches Scrollen. Ein erster Test mit voller Bewegung lief in einen Timeout; vollständige Bewegungs-, Bildraten-, Scroll- und Geräteprüfungen stehen noch aus.

## 02.01.2027 – Startseite neu: hell, clean, Perlen

- Nach Rückmeldung aus der Gruppe neu gebaut. Rund 1500 3D-Perlen bilden oben das Logo und bauen sich beim Scrollen um: 67 Schülervertretungen, Kreiskarte, Baum, Gleichheitszeichen, Fahrrad, Zahl, Weg der Mitbestimmung, eigenes Wort.
- Neue eigene Schrift "KSV Sans" (abgeleitet von Outfit, SIL OFL), auch als TTF für Videos. Bauskript: `_notizen/bausteine/build_ksv_sans.py`.
- Echte Zahlen und AG-Projekte statt Platzhaltern. Vorstand, Termine, Instagram und Satzung folgen noch. Formulare senden nichts.
- Für die Zusammenarbeit: `AGENTS.md`, Skill `.agents/skills/ksv-website-design/`, `vorschau.py` zum Ansehen.

## 02.01.2027 – Demo der ganzen Startseite

- Eine durchgehende 3D-Kamerafahrt (`erlebnis.js`, `erlebnis.css`): Megafon ruft das Motto, Flug durch den Trichter auf die Kreiskarte, Säulen wachsen zur Wand, Vorstandskarten, Themen, Zebrastreifen werden zu Infokarten, das Megafon saugt sie ein, Mitmachen.
- Ideen vom Ideenboard: Vorstand vorstellen, Linksammlung, Partner, Newsletter, Neuigkeiten, Über uns, Kontaktformular. Formulare senden noch nichts.
- Ansehen nur über einen lokalen Server. `style.css` und `script.js` werden nicht mehr geladen.

## 02.01.2027 – Bausteine ergänzt

- Logo, 3D-Relief, Schrift "KSV Halle" und Bauskripte unter `_notizen/bausteine/`. Die Website selbst ist unverändert.

## 01.01.2027 – Bauauftrag für die neue Gestaltung

- DESIGN.md (3D, Interaktion, Karten, Leitidee), INHALT.md (Inhalte aus dem Briefing) und CLAUDE.md ergänzt. Die Website selbst ist unverändert.

## 01.01.2027 – Branches aufgeräumt

- Frühere Entwürfe und Versionsstände im Codex-Branch gesichert und die Arbeitsstruktur auf drei Branches reduziert.

## 01.01.2027 – Arbeitsbereiche festgelegt

- `main` als maßgeblichen Website-Stand und `Codex-Experimente` sowie `Claude` als getrennte Experimentierbereiche dokumentiert.

## 01.01.2027 – Website-Grundgerüst und Branch-Struktur

- Erste statische Startseite mit HTML, CSS und JavaScript ergänzt.
- KSV-Logo im Kopf- und Fußbereich eingebunden.
- `main` auf Website-Dateien, README und Changelog beschränkt; Projektunterlagen bleiben im Branch `Zusammenarbeit`.

## 20.12.2026 – Zusammenarbeit dokumentiert

- Grundregeln für die Zusammenarbeit ergänzt.
- Changelog für zukünftige Änderungen angelegt.
