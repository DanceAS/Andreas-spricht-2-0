# Hörbuchportfolio – gezieltes WordPress-Update 1.0.0

Das Paket erweitert die bestehende Installation mit Twenty Twenty-Five und dem aktiven Child-Theme **Andreas spricht Bordeaux 0.3.1**. Es ist **kein Theme-Austausch und kein Erstimport**. Das alte Theme-ZIP 0.3.1 und das Erstimport-Plugin hierfür nicht erneut installieren.

## Kurzablauf

**Zunächst auf einer getrennten Kopie der aktuellen Installation:** vollständige Datei-/DB-Sicherung → ZIP unter **Plugins → Installieren → Plugin hochladen** installieren/aktivieren → **Werkzeuge → Hörbuchportfolio** → Vorprüfung lesen → Sicherungsbestätigung setzen und Ergänzung starten → Seiten, Links und Hörproben prüfen. Erst nach ausdrücklicher Freigabe auf der Live-Installation wiederholen.

Das ZIP ist etwa **8,4 MB** groß; das Upload-Limit muss darüber liegen. [Geprüfte Versionen, Ergebnisse und Grenzen](TEST-REPORT.md).

## Vor einer Installation

**Die Live-Installation ist weiterhin nicht freigegeben.** Das Paket zunächst auf einer getrennten Kopie der aktuellen WordPress-Installation erproben. Eine erfolgreiche lokale Prüfung ersetzt nicht die Prüfung des tatsächlich vorhandenen Bestands.

1. Vollständige Sicherung der Datenbank und aller Dateien erstellen, insbesondere `wp-content/uploads`, Child-Theme, Plugins und `wp-config.php`. Eine Wiederherstellungsmöglichkeit beim Hoster sicherstellen. Die ZIP-Datei selbst ist kein Backup.
2. WordPress-/PHP-/Parent-/Child-Version notieren. Die geprüften Versionen stehen im Prüfbericht. Das Child muss 0.3.1 sein und die zentralen gespeicherten Header-/Footer-Teile (`as_shared_parts_v1`) bereits verwenden. Unbekannte Dateiversionen werden nicht überschrieben.
3. Erst nach ausdrücklicher Veröffentlichungsfreigabe dieselben Schritte auf der Live-Installation ausführen. Zugangsdaten nicht an Codex übermitteln.

## Installation: ein ZIP, kein FTP

1. **Plugins → Installieren → Plugin hochladen** öffnen.
2. `releases/andreas-portfolio-update-1.0.0.zip` auswählen, installieren und aktivieren. Die Aktivierung allein verändert keine Seiten oder Theme-Dateien.
3. **Werkzeuge → Hörbuchportfolio** öffnen. Die lesende Vorprüfung zeigt die tatsächlichen Versionen, Startseiten-ID, gespeicherten Header-/Footer-IDs, Medienzuordnungen und geplanten neuen Seiten.
4. Die Zuordnungen prüfen. Vorhandene identische Cover werden anhand ihrer Dateibytes wiederverwendet; eigene Alttexte in der Mediathek bleiben erhalten. Für vorhandene Startseiten-Hörproben hat die aktuelle native Audio-Zuordnung Vorrang vor den Paketdateien.
5. Bei einer roten Fehlermeldung **nicht** Daten löschen oder ein anderes Theme installieren. Slug-/Datei-/Medienkonflikt gezielt prüfen. Ein erneuter Versuch nach einer Änderung erfordert eine neue Vorprüfung.
6. Nur in der freigegebenen Installation die Sicherungs-/Veröffentlichungsbestätigung setzen und **„Portfolio gezielt ergänzen / Lauf fortsetzen“** wählen. Dabei werden vier neue normale Seiten veröffentlicht, drei nicht synchronisierte Vorlagen angelegt und die additive Darstellung im Child eingerichtet.
7. Status und Seiten anschließend prüfen. Startseite, vier Hauptmenüpunkte, beide vorhandenen Buchpräsentationen, Autorenlink und gemeinsamer Footer müssen erhalten sein. Eventuelle Seiten-/Hosting-Caches leeren und alle Links/Hörproben im ausgeloggten Safari prüfen.
8. Nach der Abnahme kann das **Portfolio-Updateplugin deaktiviert und gelöscht** werden. Seiten, Medien, Vorlagen und Darstellung bleiben bestehen. Die Darstellungsdateien liegen im vorhandenen Child-Theme, nicht im Plugin. Das Child nicht anschließend durch ein altes ZIP ersetzen.

## Wenn die Einfügestelle nicht eindeutig ist

Die Startseite wird vollständig unverändert gelassen. Im Editor den Abschnitt „Meine Hörbücher“ öffnen und **unter beiden Buchspalten** über **Inserter (+) → Vorlagen/Patterns → Meine Vorlagen/My patterns → „Alle Hörbücher – Startseitenlink“** den fertigen Absatz einsetzen. Nur eine Kopie verwenden. Keine dritte Buchkarte und keinen Hauptmenüeintrag anlegen. Speichern und den Link überprüfen.

Der automatische Fall fügt ausschließlich diesen Absatz ein. Er serialisiert die übrige Startseite nicht neu und setzt keine frühere Startseitenfassung ein.

## Bestehendes Hörbuch bearbeiten

Unter **Seiten** die Übersicht oder die gewünschte Detailseite bearbeiten. Titel, Beschreibungen, Autor, Sprecher, Audiorestaurierung, Genre, Dauer, Datum und Links sind normale Überschriften-/Absatzblöcke. Autoren- und Shoplinks über das Stiftsymbol bearbeiten; bei externen Zielen die Einstellung „In neuem Tab öffnen“ beibehalten.

Cover anklicken → **Ersetzen → Mediathek öffnen**. Quadratisches Original verwenden, Alttext prüfen, kein Zuschneiden. Die Hörprobe ist ein normaler **Audio-Block**: anklicken → **Ersetzen → Mediathek öffnen** oder neue MP3 hochladen. Der Bordeaux-Player entsteht auf der Website automatisch aus diesem Block; keine MP3-Adresse im Quellcode ändern. Nicht die gesamte Player-Gruppe löschen.

Übersicht, Detailseite und die zwei Startseiten-Präsentationen sind bewusst unabhängig. Eine Änderung wird nicht automatisch in andere Seiten geschrieben.

## Weitere Produktion ohne Programmierung ergänzen

1. Neue normale Seite anlegen. Über **+ → Patterns/Vorlagen → My patterns/Meine Vorlagen** die Vorlage **„Hörbuchdetail – neue Produktion“** einsetzen. Sie ist nicht synchronisiert; andere Bücher bleiben unverändert.
2. Die übernommenen Beispieldaten vollständig durch bestätigte eigene Daten ersetzen: Seitentitel und sichtbare Hauptüberschrift, Cover/Alttext, Autor und ggf. Autorenwebsite, tatsächlicher Sprecher, ggf. Produktionsleistung, Genre, volle Hörbuchdauer, Datum, Beschreibung, native Audio-Datei und verfügbare Shops. Nicht benötigte Absätze/Shoplinks entfernen. Ohne Autorenwebsite den Namen als normalen Text darstellen und den Pfeil entfernen.
3. Als übergeordnete Seite bei Bedarf „Meine Hörbuchproduktionen“ wählen. Vor Veröffentlichung Inhalt und Mobilansicht prüfen. Dann veröffentlichen und die endgültige Seitenadresse kopieren.
4. Die Hörbuchübersicht öffnen. In der Listenansicht eine **„Hörbuchkarte“** auswählen und über **⋮ → Duplizieren** kopieren oder die Vorlage **„Hörbuchkarte – neue Produktion“** innerhalb der Gruppe **„Hörbuchgalerie“** einsetzen. Die neue Karte nach tatsächlichem Erscheinungsdatum einsortieren, neueste oben.
5. Alle Angaben/Cover ersetzen. **Beide Links** ändern: „Hörbuch entdecken →“ und den Link des Covers (Cover → Link-Symbol → Stift). Beide müssen auf die neue Detailseite zeigen. Speichern, Cover und Textlink anklicken, Rücklink und Hörprobe testen.
6. Die Startseite behält genau zwei Produktionen. Dort nur bei Bedarf „Im Studio“ und „Zuletzt erschienen“ redaktionell aktualisieren; keine weiteren Karten ergänzen.

## Wiederholung und abgebrochene Läufe

Ein erneuter Lauf findet eigene Seiten/Medien über Zuordnungen wieder und überschreibt keine späteren Redaktionsänderungen. Entfernte oder anders benannte zugeordnete Seiten führen zu einer Prüfung statt zu einer automatischen Neuerstellung. Unbekannte Theme-Dateien und doppelte/abweichende Originalmedien werden nicht automatisch ausgewählt oder ersetzt.

Ein abgebrochener Lauf hält seine Zuordnungen privat in der Datenbank fest. Nach Behebung der angezeigten Ursache die Vorprüfung erneut öffnen und fortsetzen. Eine verwaiste Laufsperre lässt sich erst nach 15 Minuten und nur nach nachweislichem Abbruch freigeben. Keinen noch laufenden Import parallel starten.

## Rücknahme und Notfall-Wiederherstellung

Das Plugin bei Bedarf erneut installieren/aktivieren und **Werkzeuge → Hörbuchportfolio → „Nur unveränderte Ergänzungen zurücknehmen“** wählen.

- Bei unverändertem Paketbestand wird nur der exakt eingefügte Startseitenabsatz entfernt; eigene Seiten/Vorlagen kommen in den Papierkorb und die ursprünglichen Theme-Dateien werden wiederhergestellt.
- Bei bearbeiteten/zusätzlichen Portfolio-Inhalten, einem veränderten Link oder geänderten Theme-Dateien hält die Rücknahme **vor dem Entfernen** an. So werden keine neuen Bearbeitungen oder ihre abhängigen Links beschädigt. Angezeigte IDs prüfen und eine individuelle Rücknahme planen.
- Medien bleiben bewusst in der Mediathek. Sie könnten inzwischen auf anderen Seiten verwendet werden; es gibt keine automatische Löschung.
- Für eine vollständige Rückkehr zum Stand vor dem Update die zusammengehörige vollständige Datei- **und** Datenbanksicherung wiederherstellen. Vorher auch den jetzigen Stand sichern, damit neuere Bearbeitungen bei Bedarf wieder übernommen werden können. Eine alte Sicherung ersetzt spätere Änderungen; diesen Schritt bewusst beim Hoster durchführen.

Private Sicherungen und Zugangsdaten gehören nicht ins GitHub-Repository.
