# Portfolio – Status der ersten Designstufe

## Vereinbart

Erweiterung der bestehenden WordPress-Installation, Bestandsschutz, native editierbare Inhalte, ein geprüftes Update-ZIP nach Designfreigabe. Die bestehende Live-Seite wird nicht geändert. Technisches Konzept: [KONZEPT.md](KONZEPT.md).

## Umgesetzt

Separate statische Designvorschau mit Übersicht, zwei Detailseiten und Startseiten-Demo. Übersicht zweispaltig, mobil einspaltig; Detailcover links/Informationen rechts bzw. mobil untereinander. Vorhandene Bordeaux-Grundgestaltung, vier unveränderte Navigationspunkte, Autorenlink grau/normal/unterstrichen mit kleinem Pfeil und Bordeaux-Hover, externe Links in neuem Tab. Native HTML-Audioplayer als visuelle Entsprechung der späteren WordPress-Audioblöcke.

Originalcover und fehlende Buchdaten werden ausdrücklich als ausstehend gekennzeichnet. Vorhandene grüne/Bordeaux-Seiten und WordPress-Laufzeitquellen wurden nicht geändert. Die Startseiten-Demo rekonstruiert nur den beschriebenen aktuellen Buchbereich; sie ist kein Export der heutigen Live-Seite und wird nicht in WordPress importiert.

## Veröffentlichte Designvorschau

- [Alle Hörbücher](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/)
- [Die letzte Vorstellung](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/die-letzte-vorstellung/)
- [Watschlawanen](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/watschlawanen/)
- [Separater Startseiten-Entwurf – Hörbuchbereich](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/startseite/#hoerbuecher)

GitHub-Pages-Deployment für Commit `df0e727` erfolgreich: [Workflow-Lauf](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/49368844076). Weil die vorhandene Pages-Umgebung nur `main` zulässt, wurden dort ausschließlich die neuen Vorschau-Dateien und eine zusätzliche Kopierzeile veröffentlicht. Kein WordPress-Code, keine bestehenden Vorschauinhalte und kein Live-Hosting geändert. Dieser Deployment-Nachweis ist kein echter Safari- oder WordPress-Integrationstest.

## Tatsächlich geprüft

- Aktuelle Child-Theme-Quellen gegen sämtliche 17 Dateien im letzten Theme-ZIP 0.3.1 verglichen: identisch. Beide früheren ZIPs sind intern unbeschädigt; daraus folgt keine Eignung als Portfolio-Update.
- Die gleiche Dateiauswahl wie im Pages-Workflow lokal vorbereitet; nur öffentliche HTML/CSS/JS/Assets, keine WP-Dateien, Dokumentation oder Zugangsdaten veröffentlicht.
- Playwright/Chromium bei **320, 390, 768, 1024 und 1440 px**, auf allen vier neuen Routen, kein horizontaler Überlauf. Desktop zwei Spalten/mobil eine, quadratische Coverflächen, vier Headerlinks.
- Startseiten-Demo: exakt zwei Buchkarten, ein „Alle Hörbücher ansehen“-Link, rechte Karte „Die letzte Vorstellung“, Autorenlink korrekt beschriftet und auf die angegebene Website gerichtet.
- 32 relative Linkprüfungen erfolgreich; externe Linkattribute `target`/`rel` geprüft. **Keine externe Ziel-Erreichbarkeitsprüfung behauptet.**
- Beide Detail-Hörproben tatsächlich Play/Pause/Sprung zu 50 % geprüft. Lokaler Prüfserver unterstützt Byte-Ranges wie für Audio nötig. Ein vorheriger einfacher Entwicklungsserver ohne Range-Unterstützung bestand den Suchtest nicht und wurde für diese Prüfung ersetzt; Produktdateien waren davon nicht betroffen.
- Keine JavaScript-/HTTP-Fehler im abschließenden Browserlauf. Alle neuen Vorschauseiten haben `noindex,nofollow`.
- `git diff --check`, JavaScript-Syntax und unveränderte bisherige Website-/WordPress-Quellen geprüft.

[Messwerte](evidence/results.json), [Übersicht Desktop](evidence/overview-1440.png), [Detail Smartphone](evidence/die-letzte-vorstellung-390.png). Reproduzierbarer Browsercheck: `AS_PREVIEW_ORIGIN=http://127.0.0.1:PORT NODE_PATH=PFAD_ZU_PLAYWRIGHT node tests/portfolio-preview.cjs` gegen die öffentlich vorbereitete Dateiauswahl auf einem lokalen Range-fähigen HTTP-Server. Im Test keine externen Dienste laden.

## Offen – noch nicht umgesetzt oder getestet

- Zwei originale WebP-Dateien, vollständige Hörbuchlaufzeiten, Inhaltsbeschreibungen und Watschlawanen-Erscheinungsdatum: [OFFEN.md](OFFEN.md).
- Gestalterische Freigabe, nach Einbindung verfügbarer Originaldateien.
- Tatsächlicher aktueller WordPress-Bestand und Mediathek-Erkennung.
- WordPress-Updatecode, Einfügestellen-Erkennung im echten Blockinhalt, Bestands-/Wiederholungs-/Konflikt-/Rücknahmetests, Editor-/Medienwechsel und drittes Buch über native Block-Vorlagen.
- Endgültiges Installations-ZIP, Installations- und redaktionelle Pflegeanleitung nach bestandener WordPress-Abnahme.
- Echte iPad-/iPhone-Safari-Prüfung der Erweiterung.

**Kein fertiges oder als erfolgreich getestetes WordPress-Portfolio-Update wird in dieser Designstufe behauptet.**
