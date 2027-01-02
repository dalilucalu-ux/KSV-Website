---
name: ksv-website-design
description: Design, Technik und Prüfung der KSV-Startseite (3D-Perlen, KSV Sans, Zettel). Immer nutzen, wenn an index.html, erlebnis.css, erlebnis.js, neuen Unterseiten, Texten oder Grafiken der KSV-Website gearbeitet wird.
---

# KSV-Website: Designstand

## Leitidee
**Jede Perle ist eine Stimme.** Rund 1500 3D-Perlen bilden oben das KSV-Logo und bauen sich beim Scrollen in jedem Abschnitt zu etwas Neuem um. So erzählt die Seite das Motto "Strukturen schaffen. Mitbestimmung wagen.". Jede Form muss etwas bedeuten, reine Deko kommt nicht dazu.

## Entschieden
- Clean und elegant, viel Luft, mittel viel Interaktion.
- Helle Hintergründe. Das Grün darf nicht zu dunkel werden.
- Die Zettel bleiben. Das Logo steht oben in 3D.
- Keine flachen Übergänge: Eine neue Farbfläche wächst aus einer Perle (Kreis) heraus.
- Auf dem Handy muss alles genauso gut aussehen, nicht nur verkleinert.
- Verworfen, nicht zurückholen: kantige Schrift "KSV Halle", dunkler Filz, Stadtkarte mit Nadeln als Einstieg, Kamerafahrt mit Megafon.

## Neueste Wünsche aus der KSV, noch nicht umgesetzt (02.01.2027)
- Nicht alles auf die Startseite: eigene Unterseiten (etwa Über uns, Vorstand, Themen, Termine, Mitmachen). Die Startseite macht neugierig und verlinkt dorthin.
- Große Schrift, wenig Text.
- Jung, dynamisch und spielerisch. Ob die Farben ruhiger werden sollen, ist noch offen.
- Viele echte Bilder und Videos aus der Arbeit der KSV, damit man Einblicke bekommt. Nur mit Einverständnis der Abgebildeten.
- Laptop und iPad sollen gleich gut aussehen. Auf einem echten iPad ist dieser Stand noch nicht getestet.

## Look
| Rolle | Wert |
|---|---|
| Grund hell | `#f4f7f1` |
| Grün (Kreiskarte, Fußbereich) | `#0a6a47` |
| Linde (Themen) | `#dcebc0` |
| Gelb (Mitmachen, Nadeln) | `#fcc314` |
| Text | `#16352a` |
| Papier | `#fffefa` |

Die Werte stehen als Variablen in `erlebnis.css`. Die Flächenfarben stehen zusätzlich in `erlebnis.js` unter `TON`, die Perlenfarben unter `FARBE`: immer gemeinsam ändern.

- **Überschriften:** KSV Sans, unsere eigene Schrift (`assets/schrift/`, TTF für Videos und Poster). Nur ein Schnitt, nicht künstlich fetten. Normale Groß- und Kleinschreibung. Erkennungszeichen: runde Perlen als Punkte, schräger Strich im e.
- **Fließtext:** Outfit.
- **Bedienelemente:** Zettel mit gelber Perle als Nadel und leichter Schräglage, Karten zum Umdrehen, Städte als Perlen, dunkle Pillen als Knöpfe, Glasleiste oben.
- **Nicht:** Emojis, Lila, Neon, reines Schwarz, Inter oder Arial, Reihen aus drei gleichen Karten, kleine Etiketten über Überschriften, Punkte als Trenner zwischen Wörtern, Erklärsätze zur Bedienung, Stockfotos.

## Aufbau
| Abschnitt | Form (`data-form`) | Grund |
|---|---|---|
| `#start` Motto | `logo` | hell |
| `#ueber-uns` | `svs`: 67 Perlen, farbig sind die SVen, die mitmachen | hell |
| `#kreis` | `kreis`: zehn Städte, anklickbar | grün |
| `#themen` drei AGs | `baum`, `gleich`, `rad` | linde |
| `#erreicht` | `zahl`: 140+, dazu verschiebbare Zettel | hell |
| `#vorstand` | Karten zum Schieben und Umdrehen | hell |
| `#weg` von der SV zur Politik | `weg` | hell |
| `#termine` mit Neuigkeiten, Newsletter, Partnern, Links | ohne Perlen | hell |
| `#mitmachen` | `wort`: eigenes Wort aus Perlen, Formular | gelb |
| Fußbereich | ohne Perlen | grün |

## Technik
- Reines HTML, CSS und JavaScript, three.js liegt lokal in `assets/vendor/`. Kein Build, keine fremden Server.
- Ein fester WebGL-Canvas liegt hinter dem Text. Jedes `<div class="platz" data-form="name">` legt per CSS fest, wo und wie groß eine Form steht.
- **Neue Form:** in `erlebnis.js` unter `MALEN` eine Funktion `name: (b, h) => ...` ergänzen, die Perlen zurückgibt, dann den Platz ins HTML setzen. Flächen mit `tasten(malen, b, h)` aus einer Canvas-Zeichnung abtasten, Linien mit `strecke(...)`, einzelne Perlen mit `kugel(...)`, Text mit `schrift(...)`. Höchstens 1500 Perlen je Form.
- **Neue Farbfläche:** `data-grund="gruen|linde|hell|gelb"` an den Abschnitt.
- **Vorstand füllen:** in `index.html` je `.person` Rolle, Name und Steckbrief eintragen, das SVG durch ein Foto ersetzen.
- Alle Texte stehen im HTML und funktionieren ohne JavaScript und ohne 3D. Bei `prefers-reduced-motion` wechseln die Formen ohne Flug. Beides muss so bleiben.
- Formulare mit `data-demo` senden nichts. Erst anschließen, wenn Empfänger und Datenschutz geklärt sind.
- `style.css`, `script.js`, `assets/3d/modelle.glb` und `KSVHalle-Regular.ttf` stammen aus älteren Ständen und werden nicht geladen.
- Schrift neu bauen: `_notizen/bausteine/build_ksv_sans.py`.

## Vor "fertig"
- Im Browser bei 1440, 1024, 390 und 320 px ansehen, auch mitten in den Übergängen. Kein seitliches Scrollen, kein Text auf Perlen, keine verdeckten Städtenamen.
- Flüssig beim Scrollen, mindestens 55 Bilder pro Sekunde.
- Mit Tastatur bedienbar, Kontrast mindestens 4,5:1, keine Fehler in der Konsole.
- Ehrlich sagen, was nicht getestet wurde. Bisher offen: echtes Handy und Safari.
