# WordPress-Portfolio 1.0.0 – technischer Abschlussbericht

## Vereinbart

Nach der Designfreigabe die Erweiterung aus PR #24 tatsächlich in WordPress mit Twenty Twenty-Five umsetzen und als ein installierbares, versioniertes ZIP bereitstellen. Maßgeblich ist auch der [Prüfkommentar vom 29.12.2026](https://github.com/DanceAS/Andreas-spricht-2-0/pull/24#issuecomment-8181490479): aktueller WordPress-Bestand statt alter Startseitenfassung, bestehende gespeicherte Header-/Footer-Teile, echter Theme-Player mit nativen Audio-Blöcken, selbstständige Editorpflege und sichere Wiederholung/Rücknahme. Keine Live-Installation und kein Merge.

## Umgesetzt

**Paket:** [andreas-portfolio-update-1.0.0.zip](releases/andreas-portfolio-update-1.0.0.zip), 8.406.112 Bytes, SHA-256:

`5f8d0a1fbf317d9ffa2bdb151ab0837ef94026aa79ecb83445c802fe35d80b52`

Das ZIP enthält ein temporäres Admin-Updateplugin, keinen kompletten Theme-Austausch. Seine Aktivierung allein importiert nichts. Unter **Werkzeuge → Hörbuchportfolio** werden zunächst Versionen, aktuelle Startseiten-ID, `as_shared_parts_v1`, gespeicherte Teile, Medienzuordnungen, reservierte Slugs und Theme-Dateihashes geprüft. Der bewusste Start verlangt eine neue, unveränderte Vorprüfung sowie Sicherungs-/Veröffentlichungsbestätigung.

- Vier normale Seiten: Übersicht und drei untergeordnete Detailseiten. Inhalte aus den freigegebenen Datensätzen werden einmalig als native `core/group`, `heading`, `paragraph`, `image` und `audio` gespeichert. Kein Pagebuilder, CPT, Shortcode oder eigener Inhaltsblock.
- Drei nicht synchronisierte native Vorlagen: Buchkarte, Detailinhalt, Startseitenlink. Weitere Produktionen werden im normalen Editor ergänzt; Übersicht und Detail sind bewusst separat redaktionell zu pflegen.
- Die drei Originalcover und MP3s liegen im Paket. Identische vorhandene Originalmedien werden wiederverwendet; eigene Mediathek-Alttexte bleiben erhalten. Aktuelle, eindeutig erkannte Startseiten-Audiozuordnungen haben Vorrang. Unklare Zuordnungen stoppen den Lauf.
- Der echte Child-Theme-Player wird kompatibel auf die neuen nativen Audio-Blöcke erweitert. Die ergänzten Präsentationsdateien und ein markierter Loader verbleiben im bestehenden Child. Unbekannte Dateistände werden nicht ersetzt. Nach Entfernen des Updateplugins funktionieren Seiten, Vorlagen und Darstellung weiter.
- Der Startseitenlink wird nur nach genau einer erkannten zweispaltigen Buchgruppe mit genau zwei Buchpräsentationen eingefügt. Die übrigen Inhaltsbytes werden nicht neu serialisiert. Ein Vergleich unmittelbar beim Schreiben schützt vor parallelen Änderungen. Bei unklarer Position bleibt die Startseite vollständig unverändert; eine native Link-Vorlage steht bereit.
- Header, Footer, Navigation, Rechtstexte und bestehende manuelle Autorenverlinkung werden nicht importiert oder ersetzt. Die neuen Seiten verwenden die vorhandene gemeinsame Seitenvorlage und gespeicherten Teile.
- Private Laufzuordnungen erlauben Fortsetzung ohne Duplikate. Rücknahme entfernt nur unveränderte Ergänzungen; bei bearbeiteten/zusätzlichen abhängigen Inhalten oder veränderten Dateien hält sie vor dem Entfernen an. Medien werden nicht automatisch gelöscht.

[Installation, Editorpflege und Rückfallanleitung](README.md) · [Paketmanifest](releases/BUILD.json)

## Technisch überprüft

### Tatsächliche Testumgebung

Getrennte Docker-Installation auf `127.0.0.1:8890`, keine Verbindung zum Hosting: **WordPress 7.1.4, PHP 8.4.27, Twenty Twenty-Five 1.5, Child 0.3.1, MariaDB 10.6.23**. Damit wurden die bisher dokumentierten ALL-INKL-Versionen nachgebildet; ein Test auf dem tatsächlichen ALL-INKL-Konto wird nicht behauptet. [Versionsnachweis](evidence/environment.json).

Der vorbereitete Bestand enthielt eine manuell geänderte Startseite mit „Die letzte Vorstellung“ und Simon-Harth-Link, angepassten Footer, geänderte Rechtstexte, zusätzliche CSS-/reguläre Designeinträge sowie ein vorhandenes Originalcover mit eigenem Alttext.

### Erfolgreiche Prüfungen

| Bereich | Tatsächlich ausgeführt / Nachweis |
| --- | --- |
| ZIP und Installation | Archiv im nativen WordPress-Admin hochgeladen und aktiviert; Aktivierung ohne Inhaltsänderung; Vorprüfung und Import über echten Admin-Button. Die SHA-256 des dabei verwendeten ZIP stimmt mit der gelieferten Datei überein. [Ergebnis](evidence/results.json), [Archivprüfung](evidence/package-audit.json), [Vorprüfung](evidence/preflight.png). |
| Bestandsschutz | Startseite nach Entfernung nur des neuen Linkfragments bytegleich; Titel/Slugs/Status/Metadaten der geprüften ursprünglichen Seiten, Teile und Medien unverändert. Geprüfte Zuordnungen/Einstellungen: aktive Theme-Auswahl, Startseite, Permalinks, zentrale Teile. Bestehender Cover-Alttext erhalten. |
| Layout und Player | Übersicht/Details in Chromium bei 320/390/768/820/1024/1180/1440 px, ohne horizontalen Überlauf. Acht gemeinsame Kartenzeilen ausgerichtet. Alle drei MP3s über den echten Theme-Player gestartet, pausiert, auf 50 % vorgespult; parallele Wiedergabe unterbrochen. [Ergebnis](evidence/results.json). |
| Visueller Editor | Alle neuen Seiten mit gültigen nativen Blöcken geöffnet. Texte/Buchdaten, Autoren- und Shoplinks, Cover, native Audio-Datei und Produktionsleistung über normale Bedienelemente geändert, gespeichert und neu geladen. Ausgetauschte MP3 tatsächlich abgespielt; Linkdarstellung nach Bearbeitung geprüft. [Editor-Ergebnis](evidence/editor-results.json), [Medienwechsel](evidence/editor-media-replaced.png). |
| Vierte Produktion | Neue Detailseite über „Meine Vorlagen“ eingefügt, bearbeitet und veröffentlicht. Galeriekarte über native Duplizierung ergänzt, Cover- und Entdecken-Link geändert. Vier Galeriekarten, weiterhin zwei Startseitenbücher. Kein Quellcode für diese redaktionellen Schritte. [Nachweis](evidence/fourth-gallery.json), [Editor](evidence/fourth-production-editor.png). |
| Ohne Anmeldung | Vier öffentliche WordPress-Seiten bei sieben Breiten; Farbfolge, Überlauf, Footer-Ziel, alle drei Cover-/Rücklinks, Hauptmenü-Anker und Startseitenlink. Shopadressen und neue Tabs geprüft; drei Hörproben tatsächlich gestartet und pausiert. [Chromium-Ergebnis](evidence/public-chromium.json). |
| WebKit | Zusätzlich separate WordPress-Installation in GitHub Actions mit WebKit auf Linux: derselbe anonyme Frontendcheck einschließlich der drei Audio-Wiedergaben erfolgreich. [Lauf 52504622613](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/52504622613), [Jobnachweis](evidence/webkit-ci.json). Das ist kein echter iPhone-/iPad-Test. |
| Wiederholung | Identische Seiten-/Medien-IDs und Medienanzahl; zwischenzeitliche Editoränderungen nicht neu geschrieben. [Nachweis](evidence/repeat.json). |
| Plugin entfernt | Im nativen Admin deaktiviert und gelöscht. Inhalte unverändert, Darstellung und tatsächliche Audiowiedergabe weiterhin funktionsfähig, native Vorlagen weiterhin im Inserter vorhanden. [Nachweis](evidence/plugin-removal.json), [Frontend](evidence/plugin-removed-detail.png). |
| Admin-Rücknahme | ZIP erneut im Admin installiert; Rücknahme-Button bei bearbeiteten/zusätzlichen Inhalten getestet. Sicherer Stopp ohne Entfernen der Inhalte. [Nachweis](evidence/rollback-ui.json), [Anzeige](evidence/rollback-protection.png). |
| Konflikte | Reguläre WordPress-Designeinträge erlaubt; fehlende/mehrdeutige Einfügestelle, belegter Slug, unbekannte Theme-Datei, fehlende zentrale Teile, fehlende Berechtigung, fehlende Sicherungsbestätigung, veraltete Vorprüfung und doppelte Originalmedien geprüft. [Nachweis](evidence/preflight-faults.json). |
| Abbruch und Konkurrenz | Abbruch direkt nach nativem Seitenspeichern injiziert; anschließend zeitgleiche Startseitenänderung injiziert. Beide Fehler aufgefangen; Fortsetzung mit denselben IDs, ohne Duplikate und ohne Verlust der neuen Startseitenänderung. [Nachweis](evidence/resume-rollback.json). |
| Gezielte Rücknahme | Unveränderte Paketseiten/Vorlagen in Papierkorb, Originaldateien wiederhergestellt, ausschließlich Linkfragment entfernt; andere zwischenzeitliche Startseitenänderung erhalten. Bei geändertem Theme, weiteren abhängigen Seiten oder bearbeitetem Inhalt Rücknahme vor Entfernung gestoppt. [Nachweise](evidence/resume-rollback.json), [Schutzfälle](evidence/manual-and-protected-rollback.json). |
| Sicherung wiederhergestellt | Tatsächliche Rücksicherung der Testdatenbank und der betroffenen Dateiarchive. Alle 69 Dateien von Child/Uploads stimmen anschließend per SHA-256 überein; ursprünglicher Inhalts-/Metadaten-/Zuordnungssnapshot stimmt, Updatezustand fehlt wieder. [Dateinachweis](evidence/recovery.json). Kein Hoster-Komplettrestore behauptet. |

Die weiteren Seiten-/Medienänderungen für vierte Produktion und Editorprüfungen existierten nur im wegwerfbaren Testbestand und sind nicht Bestandteil der drei produktiven Initialdatensätze im ZIP.

Der ursprüngliche Theme-Quellstand, vorhandene Inhaltsvorlagen, bisherige Theme-ZIPs, grüne/Bordeaux-Vorschauen und der Pages-Deploymentworkflow bleiben unverändert. [Umfangsnachweis](evidence/package-audit.json). In der lokalen Testkonfiguration sind externe Backend-Anfragen unterbunden; Warnungen über nicht erreichbare WordPress-Updatekataloge sind kein erfolgreich durchgeführter externer Diensttest.

## Noch offen / Installationsreife

**Die Implementierung und die oben ausgewiesenen reproduzierbaren WordPress-Integrationstests sind abgeschlossen. Das unveränderte ZIP 1.0.0 ist für den geprüften Ausgangsstand installationsreif.**

Vor produktiver Nutzung bleiben diese Abnahmen erforderlich:

1. Das Paket zunächst auf einer getrennten Kopie der **aktuellen** Betreiberinstallation prüfen. Der echte Live-Datenbankstand, dortige Dateirechte und weitere Plugins sind hier nicht eingesehen worden. Bei unbekannten Dateihashes/IDs stoppt der Installer; keinesfalls den Bestand durch ein altes Theme/Erstimport-ZIP passend machen.
2. Auf dieser Kopie mit echtem iPhone/iPad in Safari prüfen, einschließlich Ton und Bedienung. Chromium-Viewports und Linux-WebKit ersetzen keine echte Geräteabnahme.
3. Shop-/Autoren-/Footer-Ziele auf dem eigenen Gerät öffnen. Adressen und Attribute sind geprüft; externe tatsächliche Verfügbarkeit wurde nicht bestätigt.
4. **Ausdrückliche Veröffentlichungsfreigabe vor jeder Live-Installation.** Keine solche Freigabe wurde erteilt, keine Live-Änderung durchgeführt und PR #24 nicht gemergt.
