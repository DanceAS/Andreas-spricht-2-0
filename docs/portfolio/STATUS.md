# Hörbuchportfolio – aktueller Freigabe- und Prüfstand

## Vereinbart

Die Designfreigabe liegt vor. Die WordPress-Erweiterung mit Twenty Twenty-Five sollte entsprechend dem Installationskonzept umgesetzt, isoliert praktisch geprüft und als versioniertes ZIP bereitgestellt werden. Der neue Prüfkommentar in PR #24 ist berücksichtigt. Keine Live-Installation und kein Merge.

## Umgesetzt

Das temporäre **Portfolio-Updateplugin 1.0.0** ergänzt vier normale Seiten, drei nicht synchronisierte native Vorlagen, die Originalmedien und einen gezielten Startseitenlink. Der echte Theme-Player unterstützt die neuen nativen Audio-Blöcke. Bestehende Startseite, gespeicherte Teile, Navigation und manuelle Änderungen werden nicht ersetzt.

- [Update-ZIP 1.0.0](../../wordpress/portfolio/releases/andreas-portfolio-update-1.0.0.zip)
- [Installation, Pflege weiterer Bücher und Rücknahme](../../wordpress/portfolio/README.md)
- [Vollständiger technischer Bericht und Nachweise](../../wordpress/portfolio/TEST-REPORT.md)

## Technisch überprüft

Native ZIP-Installation im WordPress-Admin, Bestandsschutz, gültige Gutenberg-Blöcke, visuelle Text-/Link-/Cover-/Audioänderungen, vierte Produktion ohne Code, unveränderte zwei Startseitenbücher, Wiedergabe aller drei MP3s, anonyme Frontendnavigation und responsive Darstellung. Wiederholung ohne Duplikate, Plugin-Entfernung ohne Darstellungsverlust, Konflikte, Abbruch/Wiederanlauf, parallele Startseitenänderung, geschützte Rücknahme und tatsächliche Datei-/DB-Wiederherstellung sind geprüft.

Testumgebung: **WordPress 7.1.4 · PHP 8.4.27 · Twenty Twenty-Five 1.5 · Child 0.3.1 · MariaDB 10.6.23**. Zusätzlich erfolgreicher anonymer WordPress-Frontendtest in [Linux-WebKit über GitHub Actions](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/52504622613). Die bereitgestellte ZIP-SHA stimmt mit dem tatsächlichen Admin-Integrationstest überein. Details und Grenzen stehen im verlinkten Prüfbericht; bestandene Prüfungen wurden bei der Fortsetzung nicht erneut ausgeführt.

## Noch offen

Prüfung auf einer getrennten Kopie des tatsächlichen aktuellen Betreiberbestands, echte iPhone-/iPad-/Safari-Abnahme und externe Ziel-Erreichbarkeit. **Die Live-Veröffentlichungsfreigabe fehlt weiterhin.** Das Paket ist für den geprüften Ausgangsstand installationsreif; daraus folgt keine pauschale Installationszusage für unbekannte Produktionsänderungen.

[Designphase und unveränderte GitHub-Pages-Vorschau](STATUS-DESIGN.md) · [Offene Betreiberabnahmen](OFFEN.md) · [PR #24](https://github.com/DanceAS/Andreas-spricht-2-0/pull/24)
