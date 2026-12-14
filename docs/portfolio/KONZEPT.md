# Hörbuchportfolio – Konzept und Freigabestand

## Vereinbart

Die bestehende WordPress-Seite wird erweitert. Twenty Twenty-Five, das bestehende Child-Theme, Hauptnavigation, zentrale Header/Footer und manuell bearbeitete Inhalte bleiben erhalten. Vor der endgültigen WordPress-Bereitstellung stehen **Designvorschau → gestalterische Freigabe → separate WordPress-Testinstallation → getestetes Update-ZIP**. Es gibt jetzt keinen Eingriff ins Hosting.

## Geprüfter Bestand

Repository-Basis `1429c47`. `AGENTS.md`, Child-Theme samt `functions.php`, `blocks.css`, `theme.json`, Vorlagen/Patterns und bisheriger Importcode wurden gelesen. Das zuletzt bereitgestellte **Child-Theme-ZIP 0.3.1** enthält 17 mit den Theme-Quellen übereinstimmende Dateien. Das Erstimport-ZIP **1.0.1** ist ebenfalls lesbar und intern unbeschädigt, stammt aber aus der früheren Erstimportphase; es ist auf die damalige Staging-Adresse beschränkt. Beide Pakete sind **kein Portfolio-Update** und sollen hierfür nicht erneut installiert werden.

Die gemeinsame Dateivorlage `templates/page.html` verwendet zentrale Template-Teile und `core/post-content`. Sie eignet sich ohne Architekturwechsel auch für die neuen Seiten. `functions.php` berechnet Rücksetz-Pattern-Links aus WordPress-URLs; tatsächlich gespeicherte redaktionelle Inhalte bleiben in der Datenbank. Deshalb wird keine alte `home.html` erneut importiert. Die allgemeine Statuspassage in `AGENTS.md` ist historisch; vorhandene WordPress-Umsetzung/Prüfberichte und die Nutzerangaben zur inzwischen gepflegten Live-Installation werden getrennt berücksichtigt.

Der aktuelle Live-Inhalt und die Mediathek sind hier **nicht verifiziert**: Der öffentliche HTTP-Zugriff ist durch die Cloud-Netzwerkregel gesperrt, der Freigabeversuch wurde abgebrochen. Keine Anmeldung, keine WordPress-/KAS-Änderung. Aus dem Repository kann nicht auf den heutigen Datenbankinhalt geschlossen werden.

## Vorgesehene WordPress-Struktur

- Normale Seite **Alle Hörbücher**, gewünschter freier Slug `hoerbuecher`.
- Zwei untergeordnete Detailseiten: `hoerbuecher/die-letzte-vorstellung` und `hoerbuecher/watschlawanen`. Die endgültigen URLs kommen von `get_permalink()`, nicht aus fest eingebauten Domains. Bei vorhandenen Slugs kein stilles Überschreiben oder `-2`-Duplikat.
- Native `core/group`, `core/heading`, `core/paragraph`, `core/image`, `core/audio` und nötige Listenblöcke. Kein CPT, eigener Blocktyp, Shortcode, Pagebuilder oder dauerhafter Portfolio-Pluginbetrieb.
- Darstellungsergänzungen ausschließlich unter neuen Portfolio-Klassen im vorhandenen Child-Theme. Vorhandene Selektoren werden nicht verändert. Desktop-Galerie zweispaltig, mobil einspaltig; Cover vollständig in quadratischen Flächen mit `object-fit:contain`.
- Titel, Autor/Autorenlink, Beschreibung, Genre, **vollständige** Hörbuchdauer, Datum, Plattformlinks und Audio-ID stehen in den jeweiligen Seitenblöcken. Die Dauer der Hörprobe ist **nicht** die Hörbuchdauer.
- Die Übersicht enthält einzelne native Buchgruppen. Neue Gruppen oben einfügen, neueste Veröffentlichung zuerst. **Keine automatische Synchronisierung** zwischen Übersicht, Detailseite und Startseite; die Übersicht bleibt bewusst ohne neue Inhaltsarchitektur redaktionell sortierbar. Das Erscheinungsdatum der Watschlawanen ist noch zu bestätigen, die erste Reihenfolge folgt ausdrücklich dem Auftrag.
- Zwei eigene, **nicht synchronisierte** WordPress-Block-Vorlagen für Buchkarte und Detailinhalt werden als bearbeitbare Benutzer-Patterns gespeichert. Änderungen an einem neuen Buch ändern kein anderes Buch. Kein fest im Laufzeit-PHP/JS enthaltener Buchtext. Initialtexte gehören ausschließlich in den einmaligen Importdatensatz und anschließend in die WordPress-Datenbank.
- Neue Seiten verwenden die bestehenden zentralen Header/Footer. Es werden keine zusätzlichen Template-Teile und keine Navigationslinks angelegt.

## Ein einziges ZIP: vorgesehenes sicheres Verfahren

Ein reines Theme-ZIP kann neue Datenbankseiten nicht anlegen. Vorgesehen ist deshalb ein **temporäres Admin-Updateplugin**, vorläufiger Dateiname `andreas-portfolio-update-1.0.0.zip`. Dieses ZIP existiert noch nicht und wird erst **nach Designfreigabe und erfolgreichen separaten WordPress-Tests** bereitgestellt. Das ist ein gezielter Erweiterungslauf, keine Wiederverwendung des Erstimports.

1. Nach Installation zunächst nur lesende Vorprüfung. Berechtigung/Nonce, Single-Site, aktives Child/Parent, tatsächliche Startseiten-ID, freie URLs, vorhandene Seiten/Medien, editierbare Theme-Dateien, Konfiguration und Sicherungsbestätigung prüfen. Kein Schreiben bei bloßer Pluginaktivierung. Änderungsliste und erkannte IDs im Admin anzeigen; erst ein bewusster Start löst Änderungen aus.
2. Originalcover zunächst in der Mediathek suchen: vorhandene Zuordnung, Dateiname, Dateityp/800×800 und Original-Dateihash prüfen. Bei passenden vorhandenen Medien deren IDs wiederverwenden, Alttexte nicht unaufgefordert überschreiben. Bei Namenskollision mit abweichenden Bytes oder mehreren Kandidaten Auswahl/Abbruch statt Duplikat. Nur tatsächlich fehlende Originale importieren; nach Wiederholung über eigene gespeicherte Zuordnung wiederfinden.
3. Bereits vorhandene Hörproben über die aktuelle Mediathek/Audio-Blöcke zuordnen. Keinen alten Hörprobenstand über aktuelle manuelle Änderungen kopieren; bei Mehrdeutigkeit Admin-Auswahl verlangen. Native Audio-Blöcke referenzieren ausgewählte Dateien; späterer Austausch im Editor.
4. Ausschließlich die drei **neuen** Portfolio-Seiten und zwei eigenen Benutzer-Patterns anlegen. Kollisionen ohne eindeutige Paketzuordnung führen zum Stopp. Wiederholungen finden eigene IDs, schreiben aber redaktionell geänderte Seiten/Patterns nicht neu. Fehlende Inhaltsangaben nicht erfinden; Publikationsstatus und erforderliche Ergänzungen vor Bereitstellung klären.
5. Nur additive, markierte Portfolio-Darstellung im vorhandenen Child ergänzen. Keine komplette Theme-Ersetzung. Dateien vorab prüfen, neue Darstellung begrenzen, Privatkopie/Hashes vor Änderung sichern, Cache-Version berücksichtigen. Bei abweichenden Theme-Dateien keinen unbekannten Stand blind überschreiben. CSS muss nach Entfernung des Updateplugins einschließlich im visuellen Editor wirksam bleiben.
6. Startseitenlink **an den aktuellen gespeicherten Inhalt** anhängen: genau eine native Hörbücher-Sektionsgruppe mit Anker `hoerbuecher`, genau eine zweispaltige Buchgruppe und genau zwei Buchpräsentationen erkennen. Strukturelle Prüfung mit dem WordPress-Blockparser und validierbarem Block-Markup. Eindeutige Position **nach** beiden Spalten innerhalb dieser Sektion; nur dort einen eigenen Absatzblock ergänzen. Kein drittes Buch, kein Navigationslink.
7. Die übrigen gespeicherten Inhaltsbytes und alle bestehenden Blockattribute müssen unverändert bleiben; kein komplettes Parse-/Serialize-Neuschreiben der Startseite. Inhalts-Hash unmittelbar vor dem Schreiben erneut prüfen, damit keine parallele Editoränderung verloren geht. Danach Struktur und genau zwei Buchkarten erneut prüfen. Bereits vorhandener gleichartiger Link → nicht duplizieren. Andere vorhandene Texte/Links, insbesondere Simon-Harth-Autorenlink, werden nicht angefasst.
8. **Nicht eindeutig erkannt?** Startseite unverändert lassen. Sichere Alternative **innerhalb desselben Pakets**: eine vorbereitete native Link-Block-Vorlage anbieten, die der Betreiber im Editor unter die beiden Buchspalten setzt. Neue Seiten nur in klar angezeigtem kontrolliertem Status; kein heimlicher Ersatz der Startseite. Die abschließende Anleitung unterscheidet automatischen Erfolg von diesem manuellen Einzelfall.
9. Prüfpunkte, Paketversion, erzeugte IDs und Vorher-/Nachher-Hashes privat festhalten. Abgebrochene Läufe kontrolliert wiederaufnehmen, keine Duplikate. Neue Medien/Dateien nicht als bereits erfolgreich verbuchen, bevor Erstellung und Prüfung vollständig abgeschlossen sind.
10. Rücknahme nur eigener **unverändert gebliebener** Ergänzungen anhand gespeicherter IDs/Hashes. Aktuelle redaktionelle Bearbeitungen nicht löschen. Startseitenlink nur gezielt entfernen, kein altes Komplettbackup über neue Texte legen. Vorherige Dateien nur zurückspielen, wenn seit Installation nicht anderweitig geändert. Vollständige private Datei-/DB-Sicherung bleibt der verbindliche Notfallweg. Plugin-Deaktivierung/-Löschung darf normale Seiten, Medien oder Darstellung nicht entfernen.

**Machbarkeit:** Dieses eine ZIP ist innerhalb der vorhandenen Architektur grundsätzlich möglich. Es ist noch keine getestete Installationszusage. Sollte die reale Testinstallation eine zusätzliche Installationskomponente oder Architekturabweichung erfordern, wird diese **vor Umsetzung** erläutert und freigegeben. Keine stillschweigende dauerhafte Pluginabhängigkeit.

## Gestaltungsvorschau jetzt

Isolierter Pfad `bordeaux/portfolio-vorschau/` mit Übersicht, zwei Detailseiten und einer Startseiten-Demo. Die vorherigen grünen/Bordeaux-Dateien bleiben unangetastet. Die Demo zeigt die vom Betreiber beschriebene rechte Buchkarte; sie ist **keine ausgelesene Kopie der heutigen Live-Seite** und niemals Quelle zum Ersetzen der WordPress-Startseite.

Die Gestaltung bezieht ausschließlich die bestehende Bordeaux-CSS-/Header-/Footer-Grundlage ein. Keine externen Design-Komponenten oder Drittanbieter-Schriften. Genretexte und zwei vorhandene MP3s stammen aus dem bisherigen Repository. Autor Simon Harth wird lediglich wie ein regulärer Autor verlinkt; keine weitere Rubrik oder Navigation. Metadaten/Kommentare der öffentlichen Vorschauseiten enthalten nur Seiteninhalte bzw. neutrale Darstellungsangaben.

Die im Chat sichtbaren Cover sind hier nicht als unveränderte herunterladbare WebP-Dateien verfügbar. **Keine Ersatzcover, Bildgenerierung oder beschnittenen alten Buchcover.** Die Vorschau kennzeichnet deshalb quadratische Platzhalter, bis die zwei WebP-Originale als Dateien vorliegen. Alle fehlenden Angaben stehen in [OFFEN.md](OFFEN.md).

## Abnahme nach der gestalterischen Freigabe

Separate wegwerfbare WordPress-Installation mit Twenty Twenty-Five und aktuellem Child; realistischen manuell geänderten Bestand nachbilden. Einführungsdaten nicht einfach mit früherer Standard-Startseite gleichsetzen. Keine tatsächliche Veröffentlichung auf Hosting während des Tests.

- Installation über echte Admin-ZIP-Oberfläche, Rechte/Nonce/Fehlerpfade und abgebrochene Wiederaufnahme prüfen.
- Vorher/Nachher-Inventar: Texte, Cover, drei Hörproben, Autorenlink, Header/Footer, Einstellungen, Permalinks und sonstige Seiten unverändert. Startseite exakt zwei Bücher und nur der zusätzliche Link.
- Bereits vorhandene Cover/Dateinamenkonflikte, bestehende Seiten/Slugkonflikte, fehlende/eindeutige/mehrdeutige Einfügestelle und konkurrierende Editoränderungen testen.
- Echte native Editorbearbeitung/Speichern/Neuladen von Texten, Covertausch, Autor-/Plattformlink und Audio-Replace. Play/Pause/Suche tatsächlich prüfen.
- Ein drittes veröffentlichtes Hörbuch ohne Code über eigene Vorlage ergänzen, neue Detailseite und Karte verknüpfen, Reihenfolge ändern; Startseite bleibt unabhängig mit zwei Produktionen.
- Wiederholte Installation erzeugt keine Duplikate und überschreibt keine nachträglichen Editoränderungen. Verhalten nach Deaktivierung/Löschung des Updateplugins prüfen.
- Rücknahme nach unverändertem und redaktionell bearbeitetem Zustand sowie vollständigen privaten Wiederherstellungsweg prüfen.
- Desktop/Tablet/Smartphone; echte Safari-Geräteabnahme durch Betreiber, sofern hier kein echtes Gerät zur Verfügung steht.

Erst nach diesen Prüfungen gibt es ein als funktionsfähig bezeichnetes, versioniertes ZIP samt genauer Installations- und Pflegeanleitung. Bis dahin: **Designentwurf/Installationskonzept, kein fertiges WordPress-Update.**
