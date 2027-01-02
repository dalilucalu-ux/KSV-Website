# KSV-Website: Bauauftrag

Stand 01.01.2027, Vorgaben von Nils. **Gebaut wird die Seite mit Claude Opus.** Inhalte: `INHALT.md`.

## Wie die Regeln gelten
- Leitplanken, kein Gesetz: Ergibt eine Regel an einer Stelle keinen Sinn, darf Opus abweichen und nennt unten in einem Satz warum.
- Die Texte der jetzigen Startseite bleiben. Nichts erfinden (Termine, Namen, Zahlen, Erfolge).
- Davids Inhalte aus dem Briefing sind die Grundlage; die Gestaltung wird neu gedacht.
- Keine privaten Schülerdaten ins Repo. Veröffentlicht wird erst nach Absprache.

## Was die Seite sein soll
- **Ganz viel 3D:** echte Modelle (in Blender gebaut) in jedem Abschnitt, die auf Scrollen und Maus reagieren. Jedes Objekt bedeutet etwas.
- **Ganz viel Interaktion:** überall etwas zum Anfassen, Ziehen, Drehen, Aufklappen.
- **Kärtchen:** zum Ziehen, Umdrehen, Stapeln, Sortieren. Als Dinge mit Gewicht, nie als Reihe aus drei gleichen Kästen.
- Ein Erlebnis beim Scrollen mit wechselnder Stimmung, kein Dokument.

## Leitidee
Du startest als einzelner Punkt. Beim Scrollen verbindest du dich mit den zehn Städten im Kreis, aus den Linien wird das V-Megafon, am Ende setzt du deine eigene Schule ins Netz.

| Akt | 3D und Interaktion | Stimmung |
|---|---|---|
| 1 Eine Stimme | ein Punkt im Raum, man zieht ihn und eine Linie folgt | still |
| 2 Viele | 3D-Karte des Kreises, Städte als Säulen, Anklicken hebt sie an | wachsend, schnell |
| 3 Anliegen | je AG eine Karte, die sich zu einem 3D-Objekt aufklappt (Baum, runder Tisch, Zebrastreifen) | konzentriert |
| 4 V-Megafon | alle Linien formen das Megafon, Ring aus Karten um das KSV-Logo in 3D | Höhepunkt, dann Ruhe |
| 5 Du | eigene Karte ausfüllen und ins Netz stecken (bleibt nur im Browser, wird nicht gesendet) | ruhig, einladend |

Städte: Castrop-Rauxel, Datteln, Dorsten, Gladbeck, Haltern am See, Herten, Marl, Oer-Erkenschwick, Recklinghausen, Waltrop. Lage an echter Geografie prüfen.

## Look
- Farben noch offen: vom Logo (Grün `#026340`, Gelb `#fcc314`, Grund `#eef3ea`) oder aus dem Briefing (`#142B29`, `#D9E99C`, `#F0B83D`, `#F3F1E9`). Als CSS-Variablen anlegen.
- Eigene Überschriften-Schrift passend zur KSV, Text in Geist, Satoshi, Cabinet Grotesk oder Outfit. Kein Arial, kein Inter.
- Liquid Glass mit echter Lichtbrechung (SVG-Filter), nicht nur Unschärfe.
- Nicht: Emojis, Lila, reines Schwarz, Neon, Mini-Etiketten über jedem Abschnitt, Sternchen-Deko, tote Pfeile, Punkt als Trenner.

## Im jetzigen Stand zu ändern
Schrift ist Arial; das Netzwerk ist starr und kreuzt die Überschrift; die Pfeile bei den Themen sind nicht anklickbar; "Mehr über die KSV" springt nur nach oben.

## Fertig heißt
Flüssig (mindestens 55 fps beim Scrollen), Handy ab 320 px ohne seitliches Scrollen, mit Tastatur bedienbar, `prefers-reduced-motion` beachtet, Texte auch ohne JavaScript lesbar, Kontrast mindestens 4,5:1, in Chrome geprüft.

## Abweichungen
- Stand 02.01.2027: Kamerafahrt statt Abschnitte. Jeder Übergang endet in einer Fläche, die der Grund des nächsten Akts ist (Nils: keine flachen Übergänge).
- Vorstand als eigener Akt vor den Themen (6 Stimmen im Ideenboard). Platzhalterkarten, bis Namen, Bilder und Einverständnis da sind.
- Zettel und Startsatz aus Davids Briefing. "Weiter entdecken" entfällt.
- Bei reduzierter Bewegung oder ohne WebGL: ruhige Seite ohne 3D mit allen Texten.
