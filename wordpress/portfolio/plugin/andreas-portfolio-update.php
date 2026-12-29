<?php
/**
 * Plugin Name: Andreas spricht – Portfolio-Update
 * Description: Einmalige, vorgeprüfte Ergänzung nativer Hörbuchseiten. Aktivierung allein ändert keine Inhalte.
 * Version: 1.0.0
 * Requires at least: 6.8
 * Requires PHP: 8.2
 */
if (!defined('ABSPATH')) { exit; }
require_once __DIR__.'/content.php';
require_once __DIR__.'/installer.php';
add_action('admin_menu',static function(){add_management_page('Hörbuchportfolio','Hörbuchportfolio','manage_options','as-portfolio-update','asp_admin');});
function asp_admin(){
    if(!current_user_can('manage_options'))return;
    echo '<div class="wrap"><h1>Andreas spricht – Hörbuchportfolio 1.0.0</h1><p>Keine Neuinstallation. Bestehende Startseite, Navigation, Header/Footer und Rechtstexte werden nicht ersetzt. Installation dieses Plugins allein veröffentlicht noch nichts.</p>';
    try{
        if($_SERVER['REQUEST_METHOD']==='POST'){
            check_admin_referer('asp_update');$action=sanitize_key(wp_unslash($_POST['asp_action']??''));
            if($action==='apply'){$s=asp_apply(sanitize_text_field(wp_unslash($_POST['fingerprint']??'')),!empty($_POST['backup']));echo '<div class="notice notice-success"><p>Ergänzung abgeschlossen. Startseitenlink: '.esc_html($s['home']['mode']).'.</p></div>';}
            elseif($action==='rollback'){$rollback=asp_rollback();if($rollback['status']==='rollback_blocked')echo '<div class="notice notice-warning"><p>Rücknahme sicher angehalten; nichts entfernt. Hinweise unten prüfen.</p></div>';else echo '<div class="notice notice-success"><p>Unveränderte Ergänzungen zurückgenommen. Medien bleiben erhalten; Hinweise unten prüfen.</p></div>';}
            elseif($action==='unlock'){if((int)get_option('as_portfolio_lock')>time()-900)asp_fail('Sperre jünger als 15 Minuten; aktiven Lauf abwarten.');delete_option('as_portfolio_lock');}
        }
        $plan=asp_plan();echo '<h2>Lesende Vorprüfung</h2><p>WordPress '.esc_html($plan['wordpress']).' · PHP '.esc_html($plan['php']).' · Twenty Twenty-Five '.esc_html($plan['parent_version']).' · Child 0.3.1</p>';
        echo '<p>Startseite ID '.(int)$plan['home'].'; gespeicherte Header-/Footer-IDs bleiben '.esc_html(implode(', ',array_values($plan['shared']['parts']))).'. Hauptnavigation unverändert.</p>';
        echo '<p>Startseitenlink: '.($plan['position']?(!empty($plan['position']['already'])?'bereits vorhanden, Ziel im Editor prüfen; keine zweite Einfügung':'eindeutig nach genau zwei Buchspalten einfügbar'):'<strong>manuell einsetzen</strong>; Startseite bleibt unverändert. Nach dem Lauf steht eine native Link-Vorlage bereit.').'</p><h3>Medienzuordnung</h3><ul>';
        foreach($plan['media'] as $name=>$item)echo '<li>'.esc_html($name).' – '.esc_html($item['source']).($item['id']?' (ID '.(int)$item['id'].')':'').'</li>';echo '</ul><h3>Seiten und Vorlagen</h3><ul>';
        foreach($plan['pages'] as $key=>$id)echo '<li>'.esc_html($key).' – '.($id?'vorhandene Paket-ID '.(int)$id.', kein Überschreiben':'neu').'</li>';echo '</ul><p>Bei einem neuen Lauf werden vier neue Seiten veröffentlicht und drei nicht synchronisierte Block-Vorlagen angelegt. Bestehende Paketseiten werden nicht neu geschrieben.</p>';
        echo '<form method="post">';wp_nonce_field('asp_update');echo '<input type="hidden" name="asp_action" value="apply"><input type="hidden" name="fingerprint" value="'.esc_attr($plan['fingerprint']).'"><p><label><input type="checkbox" name="backup" value="1" required> Vollständige aktuelle Datei- und Datenbanksicherung vorhanden; Veröffentlichung in dieser Installation ausdrücklich freigegeben.</label></p><button class="button button-primary" id="asp-apply">Portfolio gezielt ergänzen / Lauf fortsetzen</button></form>';
    }catch(Throwable $e){echo '<div class="notice notice-error"><p>'.esc_html($e->getMessage()).'</p></div>';}
    $state=asp_state();if($state){echo '<h2>Paketstatus und Rücknahme</h2><p>Status: '.esc_html($state['status']).'</p>';if(!empty($state['home']['mode'])&&$state['home']['mode']==='manual')echo '<p>Startseitenlink über die Vorlage „Alle Hörbücher – Startseitenlink“ unter den zwei Buchspalten im Editor einsetzen.</p>';foreach(($state['rollback_notes']??array()) as $note)echo '<p>'.esc_html($note).'</p>';if(!empty($state['media_notice']))echo '<p>'.esc_html($state['media_notice']).'</p>';if(!empty($state['last_error']))echo '<p>Letzter Lauf: '.esc_html($state['last_error']).'</p>';echo '<form method="post">';wp_nonce_field('asp_update');echo '<input type="hidden" name="asp_action" value="rollback"><button class="button" id="asp-rollback">Nur unveränderte Ergänzungen zurücknehmen</button></form>';}
    if(get_option('as_portfolio_lock')){echo '<form method="post">';wp_nonce_field('asp_update');echo '<input type="hidden" name="asp_action" value="unlock"><p>Nur nach nachweislich abgebrochenem Lauf; frühestens nach 15 Minuten:</p><button class="button">Verwaiste Laufsperre freigeben</button></form>';}
    echo '</div>';
}
