# Portfolio-Vorschau – Originalcover und gemeinsamer Footer

## Vereinbart

Die drei hochgeladenen, weboptimierten Original-Hörbuchcover unverändert in Übersicht und Detailseiten einbinden, sämtliche Coverplatzhalter ersetzen und den Footer-Link **„Andreas spielt auch. ↗“** auf **https://andreas-scharrer.info/** ergänzen. Gemeinsamer cremefarbener Footer auf allen Seiten der Portfolio-Designvorschau; keine Live-Änderung. WordPress-Integrationstests erst nach Designfreigabe.

Die vorher festgehaltenen Feinschliffpunkte werden nach Einbindung der Cover berücksichtigt: gleich hohe Entdecken-Links je Buchreihe und etwas weniger Abstand zum dunklen Abschluss der Übersicht.

## Umgesetzt

- Alle drei gelieferten WebP-Originale unter `bordeaux/portfolio-vorschau/assets/`: 800×800 Pixel, aussagekräftige Alttexte, vollständige Darstellung mit `object-fit:contain`, keine Filter/Verzerrung/Neukomprimierung. SHA256-Werte unverändert gegenüber dem ZIP: [Originaldatei-Nachweis](evidence/cover-originals.json).
- Originalcover in allen drei Galerieeinträgen und den jeweiligen Detailseiten; zusätzlich das Originalcover der letzten Veröffentlichung in der Startseiten-Demo. Keine sichtbaren Coverplatzhalter mehr.
- Ein zentral erzeugter Footer samt gemeinsamer `footer.css`: Grau/Silber, Schriftgewicht 400, Bordeaux-Hover, kleiner externer Pfeil und neuer Tab mit `noopener noreferrer`. Im Portfolio-Entwurf gibt es keine unvollständige Footer-Verlinkung mehr.
- Übersicht, drei Detailseiten, Startseiten-Demo und zwei lokale Vorschau-Rechtseiten verwenden denselben Footer. Die Impressums-/Datenschutztexte sind unveränderte Kopien des vorhandenen statischen Inhalts; die ursprünglichen Bordeaux-Rechtseiten bleiben unangetastet. In der späteren WordPress-Umsetzung werden weiterhin die bereits vorhandenen Rechtsseiten und zentralen Template-Teile verwendet, keine Duplikate angelegt.
- Startseiten-Demo weiterhin mit genau zwei Buchpräsentationen, einem Portfolio-Textlink und unveränderten Hero-/Buchangaben. Geändert werden dort nur das Veröffentlichungscover und der gemeinsame Footer bzw. die dafür notwendigen Darstellungsregeln.
- „Hörbuch entdecken →“ innerhalb einer Buchreihe ausgerichtet. Galerie-Padding unten gezielt von 72 auf 48 px (Desktop/Tablet) bzw. von 48 auf 36 px (Smartphone) reduziert. Kein Abstandswechsel auf Detailseiten.
- Hinweistext aktualisiert: Cover und Footer sind nicht mehr als ausstehend gekennzeichnet. Die tatsächlich fehlenden Hörbuchangaben und Ernsts Originalhörprobe bleiben offen, siehe [OFFEN.md](OFFEN.md).

## Tatsächlich technisch überprüft

- ZIP-Integrität, Dateityp **WebP**, vollständige Dekodierung und **800×800** bei allen drei Dateien. Die im Projekt gespeicherten Dateibytes stimmen per SHA256 exakt mit den Originaldateien aus dem Nutzer-ZIP überein.
- Chromium auf allen **sieben Routen** bei **320, 390, 600, 768, 1024 und 1440 px**: kein horizontaler Überlauf, sämtliche Bilder dekodiert, keine Cover-/Footer-Platzhalter. Jede Hörbuchcover-Datei hat im Browser natürliche 800×800 Pixel, `object-fit:contain`, `filter:none` und eine quadratische Darstellung.
- Galerie 2 Spalten oberhalb 600 px/1 darunter, mobile Coverflächen 70 % Inhaltsbreite. Entdecken-Links der ersten Buchreihe bei allen mehrspaltigen Testbreiten auf gleicher Höhe.
- Footer-Inhalt und aufgelöste Linkziele auf allen sieben Routen identisch. Actor-Linkadresse, neuer Tab, Sicherheitsattribute, berechnete graue Schriftfarbe/Schriftgewicht 400 und Bordeaux-Hover im Browser geprüft. Cremefarbener Footer auf allen Seiten.
- **60** relative Linkprüfungen erfolgreich, einschließlich der Vorschau-Rechtseiten. Rechtstext-HTML unverändert mit den bisherigen Quellen verglichen. Vier Hauptmenüpunkte und genau zwei Buchpräsentationen in der Startseiten-Demo erhalten.
- Beide vorhandenen Detail-Hörproben tatsächlich abgespielt, pausiert und zu 50 % vorgespult. Für Dialoge höherer Art wird keine fremde Aufnahme eingesetzt; die Originalstimme steht noch aus.
- Farbfolge und volle Sektionsbreiten auf Übersicht/Detailseiten erhalten. Keine JavaScript-/HTTP-Fehler im lokalen abschließenden Lauf. Externe Linkziele/Attribute geprüft, **keine erfolgreiche Erreichbarkeitsprüfung externer Websites behauptet**.
- Neue CSS-Referenzen tragen Inhalts-Hashes, damit aktualisierte Cover-/Footer-Regeln auch bei zuvor zwischengespeicherten iPad-Styles geladen werden.
- Generator reproduzierbar, JavaScript-/Python-Syntax und `git diff --check` geprüft. WordPress-Dateien, ursprüngliche grüne/Bordeaux-Varianten und Live-Website bleiben unverändert.

[Prüfergebnisse](evidence/results.json), [Übersicht/Desktop](evidence/overview-1440.png), [Detail/Smartphone](evidence/die-letzte-vorstellung-390.png), [Dialoge/Smartphone](evidence/dialoge-hoeherer-art-390.png).

## Noch offen

Volle Laufzeiten, zwei Inhaltsbeschreibungen, zwei tatsächliche Erscheinungsdaten und die Originalhörprobe von Ernst Scharrer; Genre bei Dialoge höherer Art noch gesondert anzugeben. Die endgültige Chronologie ist daher noch nicht bestätigt. Keine Buchangaben aus Dateidaten/ASINs erfunden.

Nicht durchgeführt: neue WordPress-Integration, Editor-/Mediathektausch, vierte Produktion über native Vorlage, Wiederholungs-/Bestandsschutz-/Rücknahmetests des noch nicht gebauten Updateplugins und echter iOS-/Safari-Test. Dafür gibt es **keine** Erfolgsbehauptung. Das endgültige ZIP folgt erst nach Designfreigabe und tatsächlicher technischer Abnahme; [Konzept](KONZEPT.md).

## Vorschau-Adressen

- [Übersicht](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/)
- [Die letzte Vorstellung](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/die-letzte-vorstellung/)
- [Watschlawanen](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/watschlawanen/)
- [Dialoge höherer Art](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/dialoge-hoeherer-art/)
- [Startseiten-Demo](https://danceas.github.io/Andreas-spricht-2-0/bordeaux/portfolio-vorschau/startseite/#hoerbuecher)

Die aktualisierte Vorschau wurde über den bestehenden GitHub-Pages-Workflow erfolgreich veröffentlicht: Commit `5be39c0`, [Deployment-Nachweis](https://github.com/DanceAS/Andreas-spricht-2-0/actions/runs/52148491590). Auf `main` änderte sich nur der isolierte Portfolio-Vorschauordner. PR #24 dokumentiert Konzept und Prüfstand; kein PR-Merge und keine Änderungen an WordPress oder der Live-Website.
