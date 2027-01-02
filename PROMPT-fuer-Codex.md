# Arbeitsauftrag für Codex: KSV-Website fertigbauen

Dieser Auftrag ist vollständig. Du brauchst keine anderen Dateien aus dem Gespräch mit Claude. Alles, was du wissen musst, steht hier oder in den Dateien, auf die hier verwiesen wird.

Sprache: Antworte und schreibe Texte auf Deutsch, mit vollständiger Rechtschreibung und allen Umlauten (ä, ö, ü, ß). Schreib in Code-Kommentaren ebenfalls Deutsch.

---

## 1. Worum es geht

Du baust die neue Website der Kreisschülervertretung (KSV) Kreis Recklinghausen fertig. Es geht um die Startseite und die Unterseiten. Die Startseite ist schon gebaut und steht seit dem 02.01.2027 auf ausdrücklichen Wunsch des Auftraggebers im Zweig `main`: Claudes Perlen-Version ist die gemeinsame Grundlage. Der vorherige `main`-Entwurf ist unverändert im Zweig `Codex` gesichert. Du baust darauf weiter. Du fängst nicht neu an.

Das Motto lautet: **Strukturen schaffen. Mitbestimmung wagen.**

Die Seite soll Schülerinnen und Schüler im Kreis ansprechen und zeigen, dass die KSV eine organisierte Interessenvertretung ist. Sie soll außerdem Schulleitungen, Politik, Verwaltung und Presse überzeugen. Sie soll nicht wie eine Vereinsseite oder eine Behördenseite aussehen.

---

## 2. Zuerst: Arbeitsweise und Regeln

1. **Stand holen:** `git fetch`, dann `git switch -c codex/ksv-fertig origin/main`. Arbeite auf diesem eigenen Branch, nie direkt auf `Claude` oder `main`.
2. **`main` nicht direkt bearbeiten.** Der Zweig `main` enthält den gemeinsamen Perlen-Entwurf. Weitere Änderungen dort gehen über einen Pull Request, den David prüft.
3. **Nichts veröffentlichen.** Kein Deployment, kein Cloudflare, keine Domain. Nur auf dem Branch arbeiten und als Pull Request anbieten.
4. **Keine Geheimnisse ins Repo:** keine Zugangsdaten, keine Passwörter, keine Tokens, keine privaten Adressen oder Telefonnummern. Das Repo ist öffentlich.
5. **Nichts erfinden.** Keine Namen, Termine, Zahlen, Erfolge, Fotos oder Zitate, die es nicht gibt. Fehlendes wird als klar markierter Platzhalter gebaut, zum Beispiel "Name folgt" oder "Weitere Informationen folgen". Die Zahlen, die es gibt, stehen in `INHALT.md`. Nur diese verwenden.
6. **Fotos von Personen** nur verwenden, wenn die Person ausdrücklich einverstanden ist. Ohne Einverständnis bleibt ein neutraler Platzhalter.
7. **Formulare nicht anschließen.** Newsletter und Kontaktformular senden nichts, bis Empfänger und Datenschutz geklärt sind. Sie bleiben Demo mit dem Hinweis aus dem Code.
8. **Jede Änderung** kommt mit Datum in `CHANGELOG.md`, neueste Einträge oben.
9. **Ehrlich melden:** Was du nicht geprüft hast, schreibst du dazu. Bewegung als "geprüft" meldest du nur, wenn du mehrere aufeinanderfolgende Bilder angesehen hast.

---

## 2b. Werkzeuge: was du brauchst und was nicht

Prüfe zuerst, was auf dem Rechner schon installiert ist. Installiere nur, was in dieser Liste steht, und nur von den offiziellen Seiten. Alles andere fragst du vorher ab. Schreibe in die Pull-Request-Beschreibung, welche Werkzeuge vorhanden waren, welche du installiert hast und welche fehlen.

Unter Windows heißt `python3` meist `py`. Die Befehle unten sind für macOS und Linux geschrieben, passe sie dann an.

### Pflicht für die Website
- **Git** (git-scm.com). Prüfen mit `git --version`. Gebraucht für Branch, Commits und Pull Request.
- **Google Chrome**. Gebraucht für Bildschirmfotos, Bildrate und die Konsole. Prüfen, ob Chrome installiert ist.
- **Python 3.10 oder neuer** (python.org). Prüfen mit `python3 --version` bzw. `py --version`. Gebraucht für `vorschau.py`. Das Skript nutzt nur die Standardbibliothek, du musst dafür nichts installieren.
- **Node.js LTS** (nodejs.org). Prüfen mit `node --version` und `npm --version`. Gebraucht nur für die automatischen Browser-Tests.
- **playwright-core** für die Tests. Installiere es in einem eigenen Testordner außerhalb des Repos, zum Beispiel `npm install playwright-core`. Lege keine `node_modules` im Repo an. Die Tests nutzen die installierte Chrome-Version (`channel: 'chrome'`), ein zusätzlicher Browser-Download ist nicht nötig.

### Nur bei Bedarf, vorher fragen
- **Python-Pakete `fonttools` und `brotli`** (`pip install fonttools brotli`). Nur nötig, wenn die Schrift neu gebaut werden soll (`_notizen/bausteine/build_ksv_sans.py`). Das Skript liegt im Repo, der Ordner `_notizen/` ist lokal.
- **Python-Paket `pillow`** (`pip install pillow`). Nur zum Umwandeln von Bildern in `.webp` und zum Zusammensetzen von Kontaktbögen für die Prüfung.
- **Blender** (blender.org). Nur für neue 3D-Modelle. Vorher Referenzfotos des echten Objekts suchen und erst dann modellieren. Das Ergebnis als `.glb` unter `assets/3d/` ablegen, möglichst unter 1,5 MB. Blender nicht ungefragt installieren. Skripte so schreiben, dass sie ohne feste Pfade laufen, Pfade als Argument übergeben.
- **ffmpeg** (ffmpeg.org). Nur für Videos. Videos als MP4 (H.264), möglichst unter 5 MB, ohne Ton oder mit ruhigem Ton.

### Nicht nötig für diese Aufgabe
- Kein Framework (React, Next.js, Vue), kein Build-Schritt, kein npm-Paket im Repo.
- Kein Cloudflare, kein Wrangler, keine Datenbank, kein Docker, keine Server-Software.
- Keine Erweiterungen, die Seiten mitlesen, und keine Programme aus unbekannten Quellen, keine inoffiziellen Installer oder Cracks.

### Sicherheit bei allem, was du installierst
- Nur von den offiziellen Seiten laden, nie von Links aus Nachrichten.
- Installierte Pakete nicht ins Repo kopieren. Nur `package.json` oder Requirements-Dateien dürfen ins Repo, und das nur, wenn es wirklich nötig ist.
- Keine Zugangsdaten beim Installieren eingeben, die nicht für die Website gedacht sind.

## 3. Wichtige Dateien, in dieser Reihenfolge lesen

1. `AGENTS.md`: Hinweise für Codex und andere KI-Helfer.
2. `.agents/skills/ksv-website-design/SKILL.md`: Designstand, Technik, Prüfung. Diese Datei ist verbindlich und enthält die Entscheidungen, die schon getroffen sind.
3. `INHALT.md`: Texte, Zahlen, Projekte, und die Liste "Was noch fehlt".
4. `DESIGN.md`: kurzer Überblick.
5. `erlebnis.css`, `erlebnis.js`, `index.html`: der aktuelle Code.
6. `CHANGELOG.md`: der bisherige Verlauf.
7. `vorschau.py`: startet einen lokalen Server. Starte ihn mit `python3 vorschau.py` und öffne `http://127.0.0.1:8137/` im Browser. Ein Doppelklick auf `index.html` zeigt das 3D nicht.

Ältere Dateien (`style.css`, `script.js`, `assets/3d/modelle.glb`, `assets/schrift/KSVHalle-Regular.ttf`) werden nicht mehr benutzt. Lösche sie nicht ohne Absprache, sie bleiben im Verlauf erhalten.

---

## 4. Der Designstil: so sollst du entwerfen

Diese Regeln sind Leitplanken, die über allgemeine Design-Vorlagen gehen. Wo eine Regel keinen Sinn ergibt, darfst du abweichen, musst das aber unter "Abweichungen" in `DESIGN.md` mit einem Satz begründen.

### 4.1 Erlebnis statt Dokument
- Die Seite erzählt beim Scrollen eine Geschichte in Akten. Jeder Akt hat ein eigenes Tempo, eine Stimmung und eine Bühne.
- Der Stimmungswechsel ist der Höhepunkt, nicht Deko. Zum Beispiel: hektisch, wenn die Punkte zusammenkommen, dann plötzlich ruhig, wenn ein Text erklärt wird.
- Es gibt immer mindestens einen Moment, den nur diese Seite hat. Der Maßstab ist: "Das habe ich so noch nicht gesehen." Der Maßstab ist nicht: "sieht modern aus."

### 4.2 Die Leitidee: Jede Perle ist eine Stimme
- Rund 1500 3D-Perlen bilden oben das KSV-Logo. Beim Scrollen bauen sie sich in jedem Abschnitt zu etwas Neuem um: Kreiskarte, Baum, Fahrrad, Zahl, Weg der Mitbestimmung, eigenes Wort.
- Jede Form muss etwas bedeuten. Reine Dekoration kommt nicht dazu.
- Aus einer Perle wächst die nächste Farbfläche. Es gibt keine flachen, abrupten Übergänge zwischen Abschnitten.
- Die Figur der Seite ist die Perlengruppe. Ein Maskottchen mit Gesicht ist bei der KSV nicht nötig und wäre unpassend. Die KSV ist eine ernst gemeinte politische Jugendvertretung, nicht niedlich.

### 4.3 Bedienung aus der Welt des Themas
- Jedes Bedienelement ist ein Ding aus der Welt der Schülervertretung. Zum Beispiel: ein Zettel mit einer Nadel, eine Karte zum Umdrehen, ein Stimmzettel, ein Megafon, ein Saalplan, ein Stempel.
- "Knopf mit runden Ecken" ist keine Antwort. Überlege für jeden Knopf, welches Ding er ist.
- Interaktion: mittel viel. Städte anklicken, Karten verschieben und umdrehen, Zettel ziehen, ein eigenes Wort aus Perlen schreiben.
- Keine Erklärsätze zur Bedienung. Die Bedienung erklärt sich am Gegenstand.

### 4.4 Farben (nur diese verwenden)
| Rolle | Wert |
|---|---|
| Grund hell | `#f4f7f1` |
| Grün (Kreiskarte, Fußbereich) | `#0a6a47` |
| Linde (Themen) | `#dcebc0` |
| Gelb (Mitmachen, Nadeln) | `#fcc314` |
| Text | `#16352a` |
| Papier | `#fffefa` |

- Die Werte stehen als Variablen in `erlebnis.css`. Die Flächenfarben stehen zusätzlich in `erlebnis.js` unter `TON`, die Perlenfarben unter `FARBE`. Ändere immer beides gemeinsam.
- Das Grün darf nicht zu dunkel werden. Es soll wirken wie Grün, nicht wie Schwarz.
- Kein Lila, kein Neon, kein reines Schwarz, keine Verläufe, die nach KI aussehen.
- Kontrast mindestens 4,5:1 für Text. Gelbe Schrift auf Grün ist zu schwach und wird vermieden.

### 4.5 Schrift
- Überschriften: **KSV Sans**, unsere eigene Schrift in `assets/schrift/` (als `.woff2` für die Website und `.ttf` für Videos). Nur diesen einen Schnitt benutzen. Nicht künstlich fett machen.
- Fließtext: **Outfit**, ebenfalls in `assets/schrift/`.
- Verboten: Inter, Arial, und jede Schrift, die man aus Standard-Templates kennt.
- Groß und wenig Text. Große Überschrift, kurzer Satz, danach Luft. Keine kleine Unterzeile unter großen Überschriften.

### 4.6 Liquid Glass
- Die Leiste oben ist eine Glasfläche. Für echte Lichtbrechung gibt es einen SVG-Filter `#liquid`, der schon im HTML steht. Die Glasfläche nutzt `backdrop-filter` mit diesem Filter, nur in Chromium (Klasse `lg`). Andere Browser bekommen ein mattes Milchglas.
- Glas nur für wenige Flächen einsetzen: Leiste, kleine Pillen, kleine Tafeln. Keine großen bewegten Glasflächen.

### 4.7 Was verboten ist
- Emojis, auch im Text.
- Eine Reihe aus drei gleichen Karten nebeneinander.
- Mini-Etiketten über Überschriften wie "SEKTION 01".
- Punkte als Trenner zwischen Wörtern (zum Beispiel "Start · Über uns").
- Stockfotos. Bilder sind echte Fotos aus der Arbeit der KSV oder eigene Illustrationen.
- Zu viele verschiedene Schriften. Es bleiben zwei: KSV Sans und Outfit.
- Übertriebene Animationen, Pop-ups, lange Textblöcke, unübersichtliche Tabellen.
- Schwarz-Gold gehört zu einem anderen Projekt und wird hier nicht verwendet.

---

## 5. Technik: was du beachten musst

- Reines HTML, CSS und JavaScript. Kein Build-Schritt, kein Framework. three.js liegt lokal in `assets/vendor/`, es gibt keine fremden Server.
- Ein fester WebGL-Canvas liegt hinter dem Text. Jedes `<div class="platz" data-form="name">` legt fest, wo und wie groß eine Form steht.
- **Neue Form hinzufügen:** in `erlebnis.js` eine Funktion unter `MALEN` ergänzen, etwa `name: (b, h) => ...`, die eine Liste von Perlen zurückgibt. Werkzeuge dafür: `tasten(malen, b, h)` tastet eine Canvas-Zeichnung ab, `strecke(...)` zieht Punktlinien, `kugel(...)` setzt eine Perle, `schrift(...)` schreibt Text aus Perlen. Höchstens 1500 Perlen pro Form.
- **Neue Farbfläche:** `data-grund="gruen|linde|hell|gelb"` am Abschnitt setzen.
- **Vorstand füllen:** im HTML jede `.person` mit Rolle, Name und Steckbrief füllen. Das Platzhalter-SVG durch ein Foto ersetzen, aber nur mit Einverständnis.
- **Pflicht:** Alle Texte stehen im HTML und müssen ohne JavaScript und ohne 3D lesbar sein. Bei `prefers-reduced-motion` bleibt die Geschichte erhalten, die Bewegung wird nur ruhiger. Ohne 3D (keine WebGL-Unterstützung) läuft eine ruhige Seite mit allen Texten.
- **Performance:** Die Seite muss beim Scrollen mindestens 55 Bilder pro Sekunde schaffen. 3D nur dann neu zeichnen, wenn sich etwas bewegt. Auf dem Handy zählt jede Perle.
- **Bilder:** Fotos und Videos in `assets/bilder/` und `assets/videos/` ablegen. Jedes Bild braucht einen sinnvollen Alternativtext. Bilder möglichst als `.webp` komprimieren, damit die Seite schnell lädt.
- **Schrift neu bauen:** Das Skript `_notizen/bausteine/build_ksv_sans.py` erzeugt KSV Sans aus Outfit. Nur anfassen, wenn nötig.

---

## 6. Was du bauen sollst (in dieser Reihenfolge)

### Phase A: Startseite verbessern (zuerst)
Die Startseite funktioniert. Prüfe sie und verbessere sie nach den Rückmeldungen der KSV-Gruppe:
- Die Startseite macht neugierig und führt auf Unterseiten. Sie zeigt nicht mehr alles.
- Große Schrift, wenig Text.
- Jung, dynamisch und spielerisch wirken. Die Farben dürfen etwas lebendiger sein. Die Gruppe hat nicht entschieden, ob sie ruhiger werden sollen. Stelle dazu in der Pull-Request-Beschreibung eine Frage.
- Laptop und iPad sollen genauso gut aussehen wie der Computer. Prüfe das mit der Browser-Größe 1024 x 768 und 1366 x 1024 (iPad quer).

### Phase B: Unterseiten bauen
Die Startseite verlinkt auf eigene Seiten. Jede Seite ist eine eigene HTML-Datei mit demselben Stil, derselben Navigation und demselben Fußbereich. Reihenfolge nach Wichtigkeit:

1. **`ueber-uns.html`**: Was ist die Kreisschülervertretung? Warum gibt es sie? Welche Aufgaben hat sie? Wie arbeitet sie? Wie funktioniert die demokratische Beteiligung? Die Entstehungsgeschichte als interaktive Zeitleiste, wenn es Daten gibt, sonst als Platzhalter mit Hinweis "Geschichte folgt". Die Organisation von oben nach unten: Schülervertretungen der Schulen, Delegierte, Kreisschülerkonferenz, Vorstand, Arbeitsgruppen, Ansprechpartner aus Politik und Gesellschaft. Das Organigramm ist klickbar und zeigt bei Klick eine kurze Erklärung.
2. **`themen.html`** und drei Unterseiten für die Arbeitsgruppen `ag-klimaschutz.html`, `ag-antidiskriminierung.html`, `ag-sichere-schulwege.html`. Jede Seite hat Beschreibung, aktuelle Projekte (aus `INHALT.md`), Ansprechpartner (Platzhalter), und einen Knopf "Mitmachen".
3. **`vorstand.html`**: zehn Karten, die man umdrehen kann. Vorderseite Foto oder Platzhalter, Rückseite Steckbrief mit Schule, Funktion, Motivation, optional Fun Facts. Nur mit Einverständnis füllen. Bis dahin Platzhalter.
4. **`projekte.html`**: Projektübersicht mit Filter nach Thema und Status. Status genau so benennen: Idee, In Planung, In Umsetzung, Abgeschlossen. Jedes Projekt hat fünf Abschnitte: Ausgangslage, Ziel, Umsetzung, Ergebnis, Ausblick. Bisher keine Projekte eintragen, außer den drei AG-Projekten aus `INHALT.md`, und diese mit Status "In Umsetzung" nur, wenn das klar ist. Sonst Platzhalter.
5. **`termine.html`**: Übersicht mit Kreisschülerkonferenzen, Vorstandssitzungen, AG-Sitzungen, Veranstaltungen. Kein echter Kalender, bis Termine vorliegen. Platzhalter "Die nächsten Termine folgen" mit einem Hinweis, wohin man sich wenden kann.
6. **`mitmachen.html`**: Die verschiedenen Wege, sich zu engagieren, in verständlicher Sprache: Zur Kreisschülerkonferenz kommen, einer AG beitreten, Anliegen einreichen, den Vorstand ansprechen, die eigene SV mit der KSV vernetzen. Das Formular bleibt Demo.
7. **`kontakt.html`**: Kontaktwege zum Vorstand und zur KSV, Platzhalter für Adresse und E-Mail, bis die Angaben bestätigt sind. Pflicht-Links zu Impressum und Datenschutz auf ksv-re.de.

Der Newsroom (Meldungen, Pressemitteilungen, Rückblicke) kommt ebenfalls als Seite `neuigkeiten.html`, mit zwei Beispieleinträgen als Platzhalter, klar als Platzhalter markiert. Keine Beispiele, die wie echte Meldungen klingen.

Einmalig für jede Unterseite: die Navigation oben übernehmen, den Fußbereich übernehmen, Links auf die Startseite setzen.

### Phase C: Was laut Liste noch fehlt
Diese Inhalte fehlen. Du sollst sie **nicht erfinden**, sondern als Platzhalter vorbereiten, damit sie später leicht einzusetzen sind:
- Vorstand: Namen, Fotos, Schulen, Funktionen, Motivation.
- Ansprechpartner der AGs.
- Status der Projekte, Termine, Neuigkeiten.
- Instagram-Adresse, Satzung, Geschäftsordnung.
- Empfänger für Newsletter und Kontaktformular samt Datenschutzhinweis.

### Phase D: Ideen aus dem Ideenboard (nur wo sie zum Inhalt passen)
Die meistgewünschten Ideen aus dem Ideenboard auf ksv-re.de sind: Vorstellung der Verantwortlichen, Linksammlung, Sponsorenbereich, Newsletter, Neuigkeiten, Seiten "Über uns", Kontaktformular, die Ziele der KSV, Zusammenarbeit mit Initiativen, Rechte der Schülerinnen und Schüler und der SVen, Statistiken, Logo als Link, Satzung, interaktive Karte. Alles davon ist als Platzhalter oder in der Struktur vorgesehen. Nichts wird ohne Inhalt veröffentlicht, das wirkt sonst leer.

---

## 7. Prüfung, bevor du dich meldest

Erst wenn alles davon erfüllt ist, kannst du fertig melden:

- [ ] Screenshots der Startseite bei 1440, 1024, 390 und 320 Pixel Breite, und zwar entlang des Scrollens (mehrere Bilder, nicht nur das erste).
- [ ] Kein seitliches Scrollen bei 320 und 390 Pixel.
- [ ] Kein Text liegt auf Perlen oder wird von Perlen verdeckt. Städtenamen auf der Karte sind lesbar, auch auf dem Handy.
- [ ] Bildrate beim Scrollen gemessen, mindestens 55 fps, für Computer und Handy getrennt angegeben.
- [ ] Navigation: jeder Link funktioniert, jede Unterseite erreichbar, Rückweg zur Startseite vorhanden.
- [ ] Tastatur: Alle Bedienelemente sind mit Tab erreichbar, Fokus ist sichtbar.
- [ ] Kontrast mindestens 4,5:1 für alle Texte.
- [ ] Keine Fehler in der Browser-Konsole.
- [ ] Ohne JavaScript sind alle Texte lesbar.
- [ ] Mit `prefers-reduced-motion` bleibt die Seite vollständig benutzbar.
- [ ] Keine Emojis, keine Inter-Schrift, kein Lila, kein reines Schwarz.
- [ ] Die Pflichtliste aus Abschnitt 4.7 ist eingehalten.
- [ ] Alle Zahlen stehen in `INHALT.md`. Keine Zahl ist erfunden.
- [ ] `CHANGELOG.md` ist mit Datum aktualisiert.

Wenn ein Punkt nicht geht, schreibst du das in die Pull-Request-Beschreibung. Das ist besser als ein stiller Fehler.

---

## 8. So gibst du die Arbeit ab

1. Commits auf dem Branch `codex/ksv-fertig`, mit kurzen, klaren Nachrichten auf Deutsch.
2. Einen Pull Request nach `main` öffnen. Die Übernahme der Perlen-Version als gemeinsame Grundlage ist seit dem 02.01.2027 ausdrücklich freigegeben.
3. In der Pull-Request-Beschreibung stehen:
   - Was gebaut wurde, Seite für Seite.
   - Welche Screenshots und Messwerte du hast (Breite, fps).
   - Was du **nicht** getestet hast, zum Beispiel echtes Handy oder Safari.
   - Welche Platzhalter noch offen sind und wer sie liefern muss.
   - Die Frage an die Gruppe zu den Farben (ruhiger oder lebendiger).
   - Abweichungen von den Regeln, mit einem Satz Begründung.
4. Keine Änderungen an `main`, kein Merge, kein Deployment.

---

## 9. Was du nicht tust

- Nichts veröffentlichen, nichts deployen, nichts an eine Domain koppeln.
- Keine Zugangsdaten, keine privaten Daten, keine Fotos ohne Einverständnis ins Repo.
- Keine Entscheidung treffen, die der KSV zusteht: Farben endgültig festlegen, Namen nennen, Termine erfinden, Zahlen ändern.
- Keine Texte erfinden, die wie echte Aussagen der KSV klingen.
- Keine Dateien löschen, die nicht dir gehören.

Bei Unklarheit: Frage in der Pull-Request-Beschreibung nach, statt zu raten.

---

## 10. Ein letzter Hinweis zum Stil

Die Seite soll nicht aussehen wie "eine KI hat sie gebaut". Sie soll wirken wie von einem Designer, der lange Zeit daran gearbeitet hat: ruhig gesetzte Typografie, klare Abstände, jede Form mit Sinn, Bewegung mit Grund, keine Dekoration um der Dekoration willen. Wenn du unsicher bist, ob ein Element dazugehört, lass es weg.
