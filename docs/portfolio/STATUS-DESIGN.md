> Historischer Bericht der Designphase vor der WordPress-Integration. Aktueller Stand: [WordPress-Abschlussbericht](../../wordpress/portfolio/TEST-REPORT.md).

# Hörbuchportfolio – Abschluss der Designvorschau

## Vereinbart

Auf Basis von PR #24 die grundsätzlich freigegebene Bordeaux-Designvorschau inhaltlich abschließen: drei Originalcover anklickbar, tatsächliche Chronologie, gemeinsame Kartenzeilen auch auf dem iPad, vollständige gelieferte Beschreibungen und Daten, drei funktionierende Hörproben mit der bestehenden Bordeaux-Playergestaltung, unveränderter gemeinsamer Footer und korrekte Verlinkungen. Entwicklungshinweise/Platzhalter entfernen. Keine Änderungen der Live-Website, keine WordPress-Integrationstests und kein fertiges Update-ZIP vor ausdrücklicher Abschlussfreigabe der aktualisierten Vorschau.

WordPress mit Twenty Twenty-Five, native editorbearbeitbare Blöcke und bestehende Architektur bleiben verbindlich. Diese statische Vorschau ist kein Nachweis der späteren WordPress-Funktion.

## Umgesetzt

- **Chronologie:** Die letzte Vorstellung (14.12.2026), Dialoge höherer Art (29.09.2025), Die Geschichte von den Watschlawanen (04.12.2024). Die laufende Produktion „Beim Tanz des Gefreiten“ wird nicht ins Veröffentlichungsportfolio aufgenommen.
- Alle drei unveränderten 800×800-WebP-Originalcover sind vollständig sichtbar, quadratisch und mit Alttexten versehen. In der Übersicht verlinkt jedes Cover auf die betreffende Detailseite.
- Die Galerie teilt oberhalb 600 px acht echte CSS-Subgrid-Zeilen: Cover, Titel, Autor, Sprecher, optionale Audiorestaurierung, Genre, Dauer, Entdecken-Link. Unterschiedlich lange Titel und optionale Produktionsangaben beeinflussen so keine folgenden Kartenzeilen. Keine individuellen Buch-Abstandskorrekturen. Auf Smartphones unabhängige kompakte Karten; die leere Produktionszeile wird entfernt. Mobile Coverbreite weiterhin 70 %.
- „Meine Hörbuchproduktionen“ und der verbindliche Claim bleiben erhalten. Ein weiches Trennzeichen erlaubt ausschließlich „Hörbuch- / produktionen“, wenn das Wort nicht in die verfügbare Breite passt.
- Alle gelieferten Beschreibungen sind vollständig und wörtlich in Absätzen übernommen; „Persönliche Anmerkung“ bei Dialoge höherer Art separat ausgezeichnet. Sprecher Ernst Scharrer und Audiorestaurierung Andreas Scharrer eindeutig getrennt. Dauer und Erscheinung auf Details ausdrücklich beschriftet und untereinander.
- Drei Detail-Hörproben: vorhandene Vorstellung-/Watschlawanen-MP3s unverändert weiterverwendet; `001_liebesschwuere.mp3` aus dem Auftrag unverändert lokal ergänzt. [Dateinachweis](evidence/dialoge-audio.json). Die neue Hörprobe ist ca. 4:24 lang; **50 Min.** bezeichnet die gesamte Produktion, nicht die Hörprobe.
- Ein gemeinsamer Vorschau-Adapter der tatsächlich vorhandenen WordPress-Playerimplementierung nutzt die bestehenden Bordeaux-Regeln für kreisförmigen Play-/Pause-Knopf, Fortschritt und Zeitangaben. Derselbe Adapter wird auf Startseiten-Demo und Details verwendet. Native Audioelemente bleiben als progressive Basis und ohne JavaScript als bedienbarer Fallback erhalten. Kein Autoplay; Start einer weiteren Aufnahme pausiert andere Audioelemente auf derselben Seite.
- Audible plus Spotify für Die letzte Vorstellung; kanonischer Amazon-Link für Dialoge höherer Art; bestehender Amazon-Link für Watschlawanen. Simon Harth direkt am Autorennamen verlinkt: Grau, normal, unterstrichen, externer Pfeil, neuer Tab, Bordeaux-Hover.
- Die Farbfolge und exakten vorhandenen Werte bleiben Creme `#faf5ee` → Helles Bordeaux `#f0e5e3` → Creme → Dunkles Bordeaux `#591f30` → Creme. Header, vier Hauptmenüeinträge und gemeinsamer Footer bleiben erhalten. „Andreas spielt auch. ↗“ führt auf https://andreas-scharrer.info/.
- Startseiten-Demo weiterhin genau zwei Buchpräsentationen, ein mittiger Portfolio-Textlink und kein neuer Hauptmenüeintrag. Der Menüpunkt „Hörbücher“ führt zum Startseitenabschnitt. Der Hero-/Buchtext und die vorhandene Autorenverlinkung sind unverändert. Kein Austausch des echten WordPress-Startseiteninhalts.
- Sämtliche Buch-Platzhalter und Entwicklungshinweise sind aus den dargestellten Seiten entfernt, einschließlich des obsoleten, nicht mehr genutzten versteckten Rechtsdialogs in der Demo. Die bestehenden Rechtsseiteninhalte bleiben unverändert.
- Inhalts-Hashes für geänderte CSS-/JS-Dateien vermeiden einen veralteten iPad-Cache. Keine Änderungen der bisherigen grünen/Bordeaux-Originalvarianten, vorhandener WordPress-Dateien oder der Live-Website.

## Technisch überprüft

Der reproduzierbare Browsercheck `tests/portfolio-preview.cjs` verwendet die tatsächliche Dateiauswahl des vorhandenen Pages-Workflows. Der lokale Chromium-Lauf ist als [Ergebnisdatei](evidence/results.json) und in Screenshots dokumentiert. Der zusätzliche [GitHub-Actions-Lauf](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/52177584082) hat denselben vollständigen Test sowohl mit Chromium als auch mit **WebKit auf Linux** erfolgreich ausgeführt ([Jobnachweis](evidence/browser-ci.json)). Die nach Browser getrennten Rohbilder und Ergebnisdateien sind dort als Actions-Artefakte bereitgestellt; ihr erneuter Download in diese Cloud wurde vom Netzwerk blockiert.

- Alle **sieben Routen** (Übersicht, drei Details, Startseiten-Demo, Impressum und Datenschutz) bei **320, 390, 430, 600, 601, 768, 820, 1024, 1180, 1280 und 1440 px**. Dazu unter anderem Smartphone 390×844, Tablet-Hochformat 768×1024 / 820×1024 und Querformat 1024×768 / 1180×820. Das sind simulierte Viewports, keine echten Geräte.
- Kein horizontaler Überlauf. Galerie 2 Spalten oberhalb 600 px, 1 Spalte darunter. Alle acht Kartenzeilen der ersten Reihe bei jeder mehrspaltigen Testbreite auf gleicher Höhe; auch Coverober-/unterkanten. Zusätzliche dynamische Prüfung mit längerem Titel und Autor, um gemeinsame Rasterzeilen statt individueller Abstände zu prüfen. Korrekte weiche Trennung bei 320 px.
- Alle Bilder erfolgreich dekodiert, natürliche 800×800, `object-fit:contain`, `filter:none`, quadratische Darstellung, Original-SHA256 unverändert. [Covernachweis](evidence/cover-originals.json).
- Vollständige Buchdaten, Beschreibungstexte, Reihenfolge, Autor-/Sprecher-/Restaurierungsangaben und sämtliche Shopadressen gegen die gelieferten Daten geprüft.
- Alle drei Dateien über den sichtbaren Play-Knopf tatsächlich gestartet (native Abspielzeit steigt), über denselben Knopf pausiert und per Fortschrittsregler auf 50 % vorgespult. Keine Autoplay-Wiedergabe. Start einer zusätzlichen Aufnahme unterbricht die erste. Auch der Wechsel zwischen Startseiten-Hörproben wurde geprüft. Die berechneten Player-Knopfwerte auf Demo und Detail stimmen überein. Native Audioelemente mit `controls` sind auch ohne JavaScript sichtbar; die Wiedergabetests erfolgten über die erweiterte Oberfläche.
- Interne Links liefern lokal erfolgreiche Antworten; vorhandene Anker geprüft. Cover-/Rücknavigation und Startseiten-Menüpunkt „Hörbücher“ tatsächlich angeklickt. Neue Tabs und `noopener noreferrer` bei redaktionellen externen Links geprüft. Externe Adresswerte stimmen; siehe Einschränkung unten.
- Footer-Inhalt und aufgelöste Ziele auf allen sieben Routen identisch; Grau, Schriftgewicht 400 und Bordeaux-Hover überprüft. Vier Hauptmenüpunkte und genau zwei Buchpräsentationen der Demo erhalten.
- Farbfolge und vollbreite Sektionen im Browser bestätigt. Keine JavaScript-/HTTP-Fehler im abschließenden lokalen Browserlauf. Generator wiederholbar; Syntax und `git diff --check` geprüft. Vorschau-Rechtstext-HTML identisch mit der vorhandenen statischen Fassung.

## Noch offen

- **Ausdrückliche Freigabe dieser aktualisierten Designvorschau.**
- **Echte iOS-/Safari-Prüfung** auf iPhone/iPad hoch und quer, einschließlich tatsächlicher Geräte-Audioausgabe. Ein Linux-WebKit-Test ersetzt diesen nicht.
- **Erreichbarkeit externer Ziele:** Direkte Anfragen an Audible, Spotify, Amazon, Autorenwebsite, Facebook und Schauspielwebsite werden vom Cloud-Netzwerkproxy mit CONNECT 403 blockiert. Das ist keine Aussage über den Zustand der Zielseiten. Linkadressen, Kennzeichnung und Attribute sind geprüft; ein erfolgreicher externer Zielabruf wird nicht behauptet. [Anfrageprotokoll](evidence/external-links.json).
- **Erst nach Freigabe:** separate WordPress-/Twenty-Twenty-Five-Testinstallation; tatsächliche Bearbeitbarkeit aller Inhalte, Cover-/Audioaustausch, vierte Produktion ohne Code, Erhalt manueller Änderungen und der Hauptnavigation, Installation/Wiederholung ohne Duplikate, Rücknahme und Wiederherstellung. Danach geprüftes versioniertes ZIP und Installations-/Pflegeanleitung.

Für die Designstufe fehlt keine gelieferte Buchdatei oder Buchinformation. Es wurde kein fertiges WordPress-Update erstellt und nichts auf der Live-Website installiert.

## Direkte Vorschau-Links

- [Hörbuchübersicht](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/)
- [Die letzte Vorstellung](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/die-letzte-vorstellung/)
- [Dialoge höherer Art](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/dialoge-hoeherer-art/)
- [Die Geschichte von den Watschlawanen](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/watschlawanen/)
- [Startseiten-Demo mit Portfolio-Link](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/startseite/#hoerbuecher)

[PR #24](https://github.com/DanceAS/Andreas-spricht-2-0/pull/24) bleibt offen; kein automatischer Merge. Die Vorschau wird ausschließlich über den vorhandenen GitHub-Pages-Workflow bereitgestellt.


Ausgewählte lokale Bildschirmaufnahmen: [Übersicht/Tablet quer](evidence/overview-1024.png), [Übersicht/Smartphone](evidence/overview-390.png), [Übersicht/Desktop](evidence/overview-1440.png), [Dialoge/Smartphone](evidence/dialoge-hoeherer-art-390.png), [Vorstellung/Smartphone](evidence/die-letzte-vorstellung-390.png), [Watschlawanen/Smartphone](evidence/watschlawanen-390.png).


## Bereitstellung

Die finale statische Vorschau ist über den **bestehenden** Pages-Workflow erfolgreich bereitgestellt: main-Commit `d3b3814`, [Pages-Lauf 52177833963](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/52177833963), [Deploymentnachweis](evidence/pages-deployment.json). Auf main wurden ausschließlich Dateien im isolierten Ordner `bordeaux/portfolio-vorschau/` geändert. Der veröffentlichte Vorschauordner entspricht dem geprüften Stand von PR #24; [Bestandsschutz-/Umfangsnachweis](evidence/scope.json).

Die GitHub-Deploymentmeldung ist bestätigt. Ein direkter öffentlicher Seitenabruf aus dieser Cloud wird nicht als zusätzlicher Endgerätetest ausgegeben. Maßgeblich für die technische Designprüfung sind die tatsächlichen lokalen/CI-Browserläufe mit exakt derselben Dateiauswahl wie beim Pages-Build; die anschließende echte iPad-/iPhone-Abnahme bleibt offen.
