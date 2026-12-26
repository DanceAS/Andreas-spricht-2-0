# Hörbuchportfolio – überarbeiteter Designarbeitsstand zu PR #24

## Vereinbart

Ausschließlich Designvorschau überarbeiten, danach gestalterische Freigabe abwarten. Die Website wird um selbst gesprochene **und** anderweitig produzierte Hörbücher erweitert. Drei veröffentlichte Produktionen, drei Detailseiten, unveränderte Startseiten-Demo mit genau zwei Buchpräsentationen und dem einzelnen Portfolio-Textlink.

Verbindliche Farbfolge: **Creme → Helles Bordeaux → Creme → Dunkles Bordeaux → Creme**, vollbreite Bereiche, bestehende Typografie/Palette. Native bearbeitbare WordPress-Inhalte und ein geprüftes ZIP bleiben das spätere Ziel; [Installationskonzept](KONZEPT.md). Keine Integrationstests oder finale Paketbereitstellung vor Designfreigabe.

## Umgesetzt

- Neue Übersichtsüberschrift „Meine Hörbuchproduktionen“, Abschnittskennzeichnung „GESCHICHTEN MIT STIMME“ und Claim „Geschichten, erzählt von Menschen für Menschen.“
- Drei gleich gestaltete Karten: Die letzte Vorstellung, Die Geschichte von den Watschlawanen und Dialoge höherer Art. Autor, Sprecher und gegebenenfalls Produktionsleistung getrennt dargestellt.
- Drei Detailseiten mit hellem Bordeaux-Einstieg, Coverfläche links/Informationen rechts bzw. mobil untereinander; Creme-Bereich „Über das Hörbuch“/„Reinhören“; dunkler Bezugsquellen-Bereich „DIE GANZE GESCHICHTE“/„Hörbuch erhältlich bei“.
- Dialoge höherer Art: **Sprecher Ernst Scharrer**, **Audiorestaurierung Andreas Scharrer**. Die vom Betreiber beschriebene Restaurierung und sein persönlicher Hinweis sind übernommen; keine erfundene Inhaltsgeschichte, Dauer oder fremde Hörprobe.
- Übersicht mit dunklem Kontaktabschluss und den vorgegebenen Texten, Kontaktlink zum bestehenden Kontaktabschnitt der separaten Startseiten-Demo.
- Mobile quadratische Coverflächen mit 70 % Inhaltsbreite. Bereits vorhandene Farben: Creme `#faf5ee`, helles Bordeaux `#f0e5e3`, dunkles Bordeaux `#591f30`. Bildschatten/Farben und Typografie aus der bisherigen Website.
- Autorenlink normalgewichtig, grau/unterstrichen, externer SVG-Pfeil, Bordeaux-Hover, neuer Tab. Auf hellem Bordeaux 24 px, damit der bestehende Grauton auch dort ausreichend Kontrast für große Schrift erreicht; keine neue Bordeaux-Abstufung.
- Die Startseiten-Demo hat weiterhin genau zwei Buchkarten und einen Portfolio-Textlink. Ihr bisheriges CSS ist unverändert nach `home-preview.css` übernommen; im HTML ändert sich ausschließlich diese CSS-Referenz. Hero, Texte, Buchkarten, Navigation und Footer-Markup der Demo werden nicht ersetzt.
- Neue Übersicht/Details übernehmen Header und Repository-Footer mit aufgelösten relativen Vorschaupfaden. Der zusätzliche bekannte Text „Andreas spielt auch.“ ist mangels verifizierter URL **nur Text**, noch kein fertiger Link. Der vollständige aktuelle Live-Footer ist daher ausdrücklich noch **nicht** nachgewiesen.
- Vorschau-Daten separat in `books.json`, reproduzierbare Erzeugung durch `scripts/build_portfolio_preview.py`. Dieses Vorschauformat ist keine WordPress-Laufzeitlösung. Später liegen sämtliche Inhalte in nativen Editorblöcken.

## Tatsächlich technisch überprüft

- Playwright/Chromium auf allen **fünf Routen** bei **320, 390, 600, 768, 1024 und 1440 px**, kein horizontaler Überlauf. Galerie 2 Spalten oberhalb 600 px/1 darunter, identische quadratische Coverflächen und mobil 70 % Breite.
- Berechnete Farben von Header, Intro, redaktionellem Inhalt, Funktionsbereich und Footer geprüft; die drei Hauptsektionen beginnen bei x=0 und reichen über die gesamte Viewportbreite.
- Drei Galerieeinträge und korrekte Rollen bei Dialoge höherer Art. Persönlicher Hinweis wörtlich, fehlende Originalstimme führt zu **keinem** Audioelement mit einer Ersatzdatei.
- Zwei vorhandene Detail-Hörproben: echte Wiedergabe, Pause und Sprung zu 50 % bestanden. Keine automatische Wiedergabe. Die dritte Aufnahme liegt nicht vor und ist folglich nicht geprüft.
- **43** relative Linkprüfungen erfolgreich; vier unveränderte Menüeinträge, ein Startseiten-Portfolio-Link und zwei Startseiten-Buchkarten. Externe Ziele/Neue-Tab-/Sicherheitsattribute geprüft, aber keine erfolgreiche externe Ziel-Erreichbarkeit behauptet.
- Autorenlinkfarbe/Gewicht/Unterstreichung/24-px-Größe und Hover im Browser geprüft. Kontrast des bestehenden Graus auf hellem Bordeaux rund **4,12:1**, oberhalb der Anforderung für die verwendete große Normalschrift.
- Keine JavaScript-/HTTP-Fehler im abschließenden lokalen Browserlauf; alle Vorschauseiten `noindex,nofollow`. Prüfergebnisse: [JSON](evidence/results.json).
- Vorhandene WordPress-Dateien und die ursprünglichen grünen/Bordeaux-Seiten unverändert; abgesehen von der isolierten Vorschau kein Website-Neuaufbau. Kein Hosting-/KAS-Zugriff.
- Öffentliche Quellenabrufe wurden versucht, scheitern aber **vor Erreichen der Zielseiten am Cloud-Proxy**. [Abrufstatus](evidence/source-checks.json). Keine bestätigten Plattformdaten daraus erfunden.

[Screenshot Übersicht/Desktop](evidence/overview-1440.png), [Screenshot Detail/Smartphone](evidence/die-letzte-vorstellung-390.png), [Screenshot Dialoge/Smartphone](evidence/dialoge-hoeherer-art-390.png).

## Noch offen

**Nicht abnahmefertig bezüglich Originaldateien und Live-Footer:** Alle drei Originalcover sind in dieser Ausführungsumgebung noch nicht zugänglich, zwei Kurzbeschreibungen sowie volle Laufzeiten und zwei Erscheinungsdaten fehlen, die Originalstimme für Dialoge höherer Art und das echte Footer-Linkziel stehen aus. Die endgültige Chronologie ist daher nicht bestätigt. Vollständige Liste: [OFFEN.md](OFFEN.md).

Die gezielte Dateisuche ergab keine zugänglichen Cover. Kein quadratisches Buchcover aus einem Hochformatbild erzeugt, keine Cover generiert und keine Fotos/MP3s der bestehenden Website überschrieben.

Nicht durchgeführt: neue WordPress-Installation/-Integration, Editor-/Mediathektausch, vierte Produktion über native Vorlage, Wiederholungs-/Bestandsschutz-/Rücknahmetests des noch nicht gebauten Updateplugins und echter iOS-/Safari-Test. Dafür gibt es **keine** Erfolgsbehauptung. Das endgültige ZIP folgt erst nach Designfreigabe und tatsächlicher technischer Abnahme.

## Vorschau-Adressen

- [Übersicht](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/)
- [Die letzte Vorstellung](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/die-letzte-vorstellung/)
- [Watschlawanen](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/watschlawanen/)
- [Dialoge höherer Art](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/dialoge-hoeherer-art/)
- [Startseiten-Demo](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/startseite/#hoerbuecher)

Die überarbeitete statische Vorschau wurde mit Commit `d98b078` über den vorhandenen Pages-Workflow erfolgreich veröffentlicht: [Deployment-Nachweis](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/50544019455). Auf `main` änderte sich ausschließlich der isolierte Vorschauordner. Der Prüfstand und das aktualisierte Konzept liegen im bestehenden Feature-Branch/PR #24. Kein Merge des PR und keine Änderungen an WordPress oder der Live-Website.
