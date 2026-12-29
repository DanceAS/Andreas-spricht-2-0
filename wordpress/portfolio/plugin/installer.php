<?php
if (!defined('ABSPATH')) { exit; }
const ASP_STATE='as_portfolio_update_v1';
function asp_fail($message) { throw new RuntimeException($message); }
function asp_state() { return get_option(ASP_STATE,array()); }
function asp_save($state) { update_option(ASP_STATE,$state,false); }
function asp_books() { return json_decode(file_get_contents(__DIR__.'/books.json'),true,512,JSON_THROW_ON_ERROR); }
function asp_manifest() { return json_decode(file_get_contents(__DIR__.'/manifest.json'),true,512,JSON_THROW_ON_ERROR); }
function asp_hash($s) { return hash('sha256',$s); }
function asp_walk($blocks) { $all=array();foreach($blocks as $b){$all[]=$b;$all=array_merge($all,asp_walk($b['innerBlocks']));}return $all; }
function asp_class($b,$class) { return in_array($class,explode(' ',$b['attrs']['className']??''),true); }
function asp_home_position($content) {
    $all=asp_walk(parse_blocks($content));$sections=array_values(array_filter($all,static fn($b)=>($b['attrs']['anchor']??'')==='hoerbuecher'));
    if(count($sections)!==1 || $sections[0]['blockName']!=='core/group')return null;
    foreach(asp_walk($sections[0]['innerBlocks']) as $b)if(asp_class($b,'as-portfolio-link')||($b['blockName']==='core/paragraph'&&str_contains($b['innerHTML'],'<a ')&&preg_match('/^Alle Hörbücher ansehen\s*(?:→)?$/u',trim(wp_strip_all_tags($b['innerHTML'])))))return array('already'=>true);
    $columns=array_values(array_filter($sections[0]['innerBlocks'],static fn($b)=>asp_class($b,'book-columns')&&$b['blockName']==='core/group'));
    if(count($columns)!==1)return null;
    $books=array_filter(asp_walk($columns[0]['innerBlocks']),static fn($b)=>asp_class($b,'book')&&$b['blockName']==='core/group');
    if(count($books)!==2 || count($columns[0]['innerBlocks'])!==2)return null;
    preg_match_all('/<!--\s*(\/?)wp:([a-z0-9\/-]+)(.*?)-->/s',$content,$tokens,PREG_SET_ORDER|PREG_OFFSET_CAPTURE);
    $stack=array();$ranges=array();
    foreach($tokens as $t){
        $end=$t[0][1]+strlen($t[0][0]);$name=$t[2][0];
        if($t[1][0]==='/'){
            $open=array_pop($stack);if(!$open||$open['name']!==$name)return null;
            $open['end']=$end;$ranges[]=$open;
        }elseif(!preg_match('/\/\s*$/',$t[3][0])){
            $attrs=trim($t[3][0]);$stack[]=array('name'=>$name,'start'=>$t[0][1],'attrs'=>$attrs?json_decode($attrs,true):array());
        }
    }
    if($stack)return null;
    $section=array_values(array_filter($ranges,static fn($r)=>($r['attrs']['anchor']??'')==='hoerbuecher'));
    if(count($section)!==1)return null;$section=$section[0];
    $cols=array_values(array_filter($ranges,static fn($r)=>$r['start']>$section['start']&&$r['end']<$section['end']&&in_array('book-columns',explode(' ',$r['attrs']['className']??''),true)));
    return count($cols)===1?array('offset'=>$cols[0]['end'],'already'=>false):null;
}
function asp_signature($id) {
    $p=get_post($id);if(!$p)return '';
    return asp_hash(wp_json_encode(array($p->post_content,$p->post_title,$p->post_name,$p->post_parent,$p->post_status,$p->post_type,get_post_meta($id,'wp_pattern_sync_status',true))));
}
function asp_owned($key,$type='page') {
    return get_posts(array('post_type'=>$type,'post_status'=>array('publish','draft','private','future','pending'),'numberposts'=>-1,'meta_key'=>'_as_portfolio_key','meta_value'=>$key));
}
function asp_current_home_audio($book) {
    $home=get_post((int)get_option('page_on_front'));if(!$home)return array();$ids=array();$matched=0;
    foreach(asp_walk(parse_blocks($home->post_content)) as $row){
        if(!asp_class($row,'sample'))continue;
        $title='';$audio=array();foreach(asp_walk($row['innerBlocks']) as $b){
            if($b['blockName']==='core/heading')$title=trim(wp_strip_all_tags($b['innerHTML']));
            if($b['blockName']==='core/audio')$audio[]=$b;
        }
        if($title!==$book['title'])continue;$matched++;
        foreach($audio as $b){$id=(int)($b['attrs']['id']??0);
            if(!$id && preg_match('/src="([^"]+)"/',$b['innerHTML'],$m))$id=attachment_url_to_postid(html_entity_decode($m[1],ENT_QUOTES));
            if($id && get_post_mime_type($id)==='audio/mpeg' && is_file(get_attached_file($id)))$ids[]=$id;
            else asp_fail('Aktuelle Startseiten-Hörprobe nicht eindeutig lokal zugeordnet: '.$book['title']);
        }
    }
    if($matched>1 || (in_array($book['slug'],array('die-letzte-vorstellung','watschlawanen'),true)&&$matched!==1))asp_fail('Aktuelle Hörprobe anhand der Startseitenbeschriftung nicht eindeutig: '.$book['title'].'. Keine ältere Aufnahme einsetzen.');
    return array_values(array_unique($ids));
}
function asp_media_plan($name,$entry,$book=null) {
    if($book){$current=asp_current_home_audio($book);if(count($current)>1)asp_fail('Mehrdeutige aktuelle Hörprobe: '.$book['title']);if($current)return array('id'=>$current[0],'source'=>'aktuelle Startseiten-Hörprobe');}
    $candidates=array();$conflicts=array();
    foreach(get_posts(array('post_type'=>'attachment','post_status'=>'inherit','numberposts'=>-1)) as $p){
        $file=wp_attachment_is_image($p->ID)?wp_get_original_image_path($p->ID):get_attached_file($p->ID);
        if(!is_file($file))continue;$same=filesize($file)===$entry['bytes']&&hash_file('sha256',$file)===$entry['sha256'];
        if($same)$candidates[]=$p->ID;
        elseif(basename($file)===$name)$conflicts[]=$p->ID;
    }
    if(count($candidates)>1)asp_fail('Mehrere identische Medien: '.$name.' (IDs '.implode(', ',$candidates).'). Bitte vorab eindeutig bereinigen/zuordnen.');
    if($candidates)return array('id'=>$candidates[0],'source'=>'vorhandenes Original (SHA256)');
    if($conflicts)asp_fail('Dateinamenskonflikt mit anderem Inhalt: '.$name.' (IDs '.implode(', ',$conflicts).'). Keine automatische Ersetzung.');
    return array('id'=>0,'source'=>'neues Original aus Paket');
}
function asp_plan() {
    if(!current_user_can('manage_options')||!current_user_can('install_plugins')||!current_user_can('edit_theme_options'))asp_fail('Administrator mit Installations- und Theme-Rechten erforderlich.');
    if(is_multisite())asp_fail('Nur Einzelinstallation unterstützt.');
    if(get_stylesheet()!=='andreas-spricht-bordeaux'||get_template()!=='twentytwentyfive'||wp_get_theme()->get('Version')!=='0.3.1')asp_fail('Erwartet: aktives Child-Theme Andreas spricht Bordeaux 0.3.1 mit Twenty Twenty-Five. Kein Themewechsel.');
    $shared=get_option('as_shared_parts_v1');if(empty($shared['parts']['header'])||empty($shared['parts']['footer']))asp_fail('Zentrale Header/Footer-Migration as_shared_parts_v1 fehlt. Bitte Bestand prüfen, nichts importieren.');
    foreach($shared['parts'] as $name=>$id){$p=get_post($id);if(!$p||$p->post_type!=='wp_template_part'||$p->post_status!=='publish'||!has_term(get_stylesheet(),'wp_theme',$id))asp_fail('Gespeicherter Template-Teil nicht eindeutig: '.$name);}
    $template=get_block_template(get_stylesheet().'//page','wp_template');
    if(!$template)asp_fail('Seitenvorlage fehlt.');$blocks=asp_walk(parse_blocks($template->content));
    $partSlugs=array();$postContent=0;foreach($blocks as $b){if($b['blockName']==='core/template-part')$partSlugs[]=$b['attrs']['slug']??'';if($b['blockName']==='core/post-content')$postContent++;}
    if($postContent!==1 || !in_array('header',$partSlugs,true)||!in_array('footer',$partSlugs,true))asp_fail('Aktuelle Seitenvorlage verwendet nicht eindeutig zentralen Header, Inhalt und Footer. Manuell prüfen.');
    $scoped=false;foreach($blocks as $b)if(asp_class($b,'as-site'))foreach(asp_walk($b['innerBlocks']) as $child)if($child['blockName']==='core/post-content')$scoped=true;if(!$scoped)asp_fail('Aktuelle Seitenvorlage besitzt keinen eindeutigen as-site-Rahmen für den Inhalt. Keine Vorlagenänderung; manuell prüfen.');
    $home=get_post((int)get_option('page_on_front'));if(get_option('show_on_front')!=='page'||!$home||$home->post_status!=='publish')asp_fail('Veröffentlichte statische Startseite fehlt.');
    if(!is_writable(get_stylesheet_directory()))asp_fail('Child-Theme-Verzeichnis nicht beschreibbar. Keine automatische Änderung.');
    $state=asp_state();if(($state['status']??'')==='rolled_back')asp_fail('Dieses Update wurde zurückgenommen. Vor erneutem Lauf Sicherung und Bestand manuell prüfen.');
    $manifest=asp_manifest();$plan=array('version'=>'1.0.0','home'=>$home->ID,'home_hash'=>asp_hash($home->post_content),'shared'=>$shared,'theme'=>get_stylesheet(),'parent_version'=>wp_get_theme(get_template())->get('Version'),'wordpress'=>get_bloginfo('version'),'php'=>PHP_VERSION,'position'=>asp_home_position($home->post_content),'media'=>array(),'pages'=>array(),'files'=>array());
    foreach($manifest['media'] as $name=>$entry){if(hash_file('sha256',__DIR__.'/media/'.$name)!==$entry['sha256'])asp_fail('Paketmedium beschädigt: '.$name);$book=null;foreach(asp_books() as $b)if($b['audio']===$name)$book=$b;if(!empty($state['media'][$name])&&!get_post($state['media'][$name]))asp_fail('Zugeordnetes Medium wurde entfernt: '.$name.'. Keine automatische Neuanlage.');$plan['media'][$name]=asp_media_plan($name,$entry,$book);if(($state['status']??'')==='running'&&!empty($state['media'][$name])&&$plan['media'][$name]['id']&&$state['media'][$name]!==$plan['media'][$name]['id'])asp_fail('Medienzuordnung seit Teil-Lauf geändert: '.$name.'. Bitte manuell prüfen.');}
    foreach(array_merge(array('overview'),array_column(asp_books(),'slug'),array('pattern-card','pattern-detail','pattern-link')) as $key){
        $type=str_starts_with($key,'pattern-')?'wp_block':'page';$owned=asp_owned($key,$type);if(count($owned)>1)asp_fail('Mehrdeutige Paketzuordnung: '.$key);if($owned&&!$state)asp_fail('Paketseite ohne Laufzuordnung: '.$key.'. Keine Übernahme.');if(!$owned&&!empty($state['pages'][$key]))asp_fail('Zugeordnete Paketseite fehlt oder liegt im Papierkorb (ID '.$state['pages'][$key].'). Keine automatische Neuanlage.');
        if($owned){$expectedSlug=$key==='overview'?'hoerbuecher':$key;if($owned[0]->post_name!==$expectedSlug)asp_fail('Paketseite mit unerwartetem Slug: '.$key.'. Manuell prüfen.');$plan['pages'][$key]=$owned[0]->ID;continue;}
        $slug=$key==='overview'?'hoerbuecher':$key;
        // Reserve exact slugs before writing; never let WordPress append -2.
        $collision=get_posts(array('post_type'=>array('page','post','attachment','wp_block'),'post_status'=>array('publish','draft','private','pending','future','trash'),'name'=>$slug,'numberposts'=>1));
        if($collision)asp_fail('Vorhandener reservierter Slug: '.$slug.' (ID '.$collision[0]->ID.'). Nichts wird überschrieben.');
        $plan['pages'][$key]=0;
    }
    $dir=get_stylesheet_directory();
    foreach($manifest['files'] as $name=>$entry){
        if(hash_file('sha256',__DIR__.'/payload/'.$name)!==$entry['after'])asp_fail('Paketdatei beschädigt: '.$name);
        $path=$dir.'/'.$name;$current=is_file($path)?hash_file('sha256',$path):null;
        if($current!==$entry['before']&&$current!==$entry['after'])asp_fail('Unbekannter Theme-Dateistand: '.$name.'. Bitte manuell prüfen.');
        if($current!==$entry['after'] && is_file($path)&&!is_writable($path))asp_fail('Theme-Datei nicht beschreibbar: '.$name);
        $plan['files'][$name]=$current;
    }
    $plan['fingerprint']=asp_hash(wp_json_encode($plan));return $plan;
}
function asp_write($path,$bytes) {
    $tmp=tempnam(dirname($path),'.asp-');if(!$tmp||file_put_contents($tmp,$bytes)!==strlen($bytes)){if($tmp)unlink($tmp);asp_fail('Datei konnte nicht vollständig geschrieben werden.');}
    chmod($tmp,0644);if(!rename($tmp,$path)){unlink($tmp);asp_fail('Dateiaustausch fehlgeschlagen.');}
}
function asp_apply($fingerprint,$backupConfirmed) {
    if(!$backupConfirmed)asp_fail('Vorherige Datei- und Datenbanksicherung bestätigen.');
    // add_option is an atomic database lock; no unreviewed parallel update run.
    if(!add_option('as_portfolio_lock',time(),'','no'))asp_fail('Ein Update-Lauf ist bereits aktiv. Nach abgebrochenem Lauf Sperre im Admin freigeben.');
    try {
        $plan=asp_plan();if(!hash_equals($plan['fingerprint'],(string)$fingerprint))asp_fail('Bestand seit Vorprüfung geändert. Neu prüfen.');
        $state=asp_state();if(!$state)$state=array('version'=>'1.0.0','status'=>'running','media'=>array(),'pages'=>array(),'signatures'=>array(),'files'=>array(),'started'=>gmdate('c'));
        $state['status']='running';asp_save($state);$manifest=asp_manifest();
        foreach($manifest['files'] as $name=>$entry){
            $path=get_stylesheet_directory().'/'.$name;$current=is_file($path)?hash_file('sha256',$path):null;
            if(!isset($state['files'][$name])){$state['files'][$name]=array('before'=>is_file($path)?base64_encode(file_get_contents($path)):null,'after'=>$entry['after']);asp_save($state);}
            if($current===$entry['after'])continue;
            if($current!==$entry['before'])asp_fail('Theme-Datei zwischenzeitlich verändert: '.$name);
            asp_write($path,file_get_contents(__DIR__.'/payload/'.$name));
        }
        require_once ABSPATH.'wp-admin/includes/media.php';require_once ABSPATH.'wp-admin/includes/file.php';require_once ABSPATH.'wp-admin/includes/image.php';
        foreach($plan['media'] as $name=>$item){
            if(!empty($state['media'][$name]) && get_post($state['media'][$name]))continue;
            $id=$item['id'];if(!$id){
                $tmp=wp_tempnam($name);if(!copy(__DIR__.'/media/'.$name,$tmp))asp_fail('Mediendatei nicht lesbar: '.$name);
                $id=media_handle_sideload(array('name'=>$name,'tmp_name'=>$tmp),0);
                if(is_wp_error($id)){@unlink($tmp);asp_fail($id->get_error_message());}
                update_post_meta($id,'_as_portfolio_media','1.0.0');
                if(str_ends_with($name,'.webp'))update_post_meta($id,'_wp_attachment_image_alt',$manifest['media'][$name]['alt']);
            }
            $state['media'][$name]=$id;asp_save($state);
        }
        $keys=array_merge(array('overview'),array_column(asp_books(),'slug'),array('pattern-card','pattern-detail','pattern-link'));
        foreach($keys as $key){
            if(!empty($plan['pages'][$key])){$id=$plan['pages'][$key];if(empty($state['pages'][$key])){if(get_post_status($id)!=='draft'||get_post_field('post_content',$id)!=='')asp_fail('Nicht zugeordnete Paketseite manuell prüfen: '.$key);$state['pending'][$key]=true;}$state['pages'][$key]=$id;asp_save($state);continue;}
            $pattern=str_starts_with($key,'pattern-');$b=null;foreach(asp_books() as $book)if($book['slug']===$key)$b=$book;
            $title=$key==='overview'?asp_copy('overview_page_title'):($b?$b['title']:array('pattern-card'=>'Hörbuchkarte – neue Produktion','pattern-detail'=>'Hörbuchdetail – neue Produktion','pattern-link'=>'Alle Hörbücher – Startseitenlink')[$key]);
            $id=wp_insert_post(array('post_type'=>$pattern?'wp_block':'page','post_status'=>$pattern?'publish':'draft','post_title'=>$title,'post_name'=>$key==='overview'?'hoerbuecher':$key,'post_parent'=>(!$pattern&&$key!=='overview')?$state['pages']['overview']:0,'post_content'=>'','meta_input'=>array('_as_portfolio_key'=>$key)),true);
            if(is_wp_error($id))asp_fail($id->get_error_message());
            if(get_post_field('post_name',$id)!==($key==='overview'?'hoerbuecher':$key))asp_fail('Gleichzeitige Slugbelegung. Abbruch ohne Ersetzung.');
            $state['pages'][$key]=$id;$state['pending'][$key]=true;asp_save($state);
        }
        foreach($keys as $key){
            if(empty($state['pending'][$key]))continue;
            $id=$state['pages'][$key];if(get_post_field('post_content',$id)!==''){if(!empty($state['expected'][$key])&&asp_signature($id)===$state['expected'][$key]){$state['signatures'][$key]=asp_signature($id);unset($state['pending'][$key]);asp_save($state);continue;}asp_fail('Unvollständige Paketseite inzwischen bearbeitet; manuell prüfen.');}
            $books=asp_books();$overview=asp_permalink($state['pages']['overview']);
            if($key==='overview')$content=asp_overview($books,$state['media'],$state['pages']);
            elseif($key==='pattern-link')$content=asp_home_link($overview);
            elseif($key==='pattern-card')$content=asp_card($books[0],$state['media'],asp_permalink($state['pages'][$books[0]['slug']]));
            elseif($key==='pattern-detail')$content=asp_detail($books[0],$state['media'],$overview);
            else{foreach($books as $b)if($b['slug']===$key)$content=asp_detail($b,$state['media'],$overview);}
            if(str_starts_with($key,'pattern-'))update_post_meta($id,'wp_pattern_sync_status','unsynced');
            $p=get_post($id);$state['expected'][$key]=asp_hash(wp_json_encode(array($content,$p->post_title,$p->post_name,$p->post_parent,'publish',$p->post_type,get_post_meta($id,'wp_pattern_sync_status',true))));asp_save($state);
            $result=wp_update_post(array('ID'=>$id,'post_status'=>'publish','post_content'=>wp_slash($content)),true);if(is_wp_error($result))asp_fail($result->get_error_message());
            if(str_starts_with($key,'pattern-'))update_post_meta($id,'wp_pattern_sync_status','unsynced');
            if(asp_signature($id)!==$state['expected'][$key])asp_fail('Gespeicherte Paketseite weicht vom geprüften Inhalt ab: '.$key);
            $state['signatures'][$key]=asp_signature($id);unset($state['pending'][$key]);asp_save($state);
        }
        if(empty($state['home'])){
            global $wpdb;$fragment=asp_home_link(asp_permalink($state['pages']['overview']));$current=get_post_field('post_content',$plan['home']);$pos=asp_home_position($current);
            if(asp_hash($current)!==$plan['home_hash'])asp_fail('Startseite seit Vorprüfung geändert. Nichts daran ersetzt.');
            if($pos && empty($pos['already'])){
                $next=substr_replace($current,$fragment,$pos['offset'],0);
                $state['home']=array('id'=>$plan['home'],'fragment'=>$fragment,'before_hash'=>asp_hash($current),'after_hash'=>asp_hash($next),'mode'=>'automatic');asp_save($state);
                // Compare-and-swap preserves all other bytes and rejects concurrent editor saves.
                $n=$wpdb->query($wpdb->prepare("UPDATE {$wpdb->posts} SET post_content=%s WHERE ID=%d AND BINARY post_content=BINARY %s",$next,$plan['home'],$current));
                clean_post_cache($plan['home']);if($n!==1){unset($state['home']);asp_save($state);asp_fail('Parallele Startseitenänderung; Link nicht eingesetzt.');}
            }else{$state['home']=array('id'=>$plan['home'],'mode'=>$pos?'already':'manual');asp_save($state);}
        }
        $state['status']='complete';$state['finished']=gmdate('c');asp_save($state);return $state;
    } catch(Throwable $e){$s=asp_state();if($s){$s['last_error']=$e->getMessage();asp_save($s);}throw $e;}
    finally{delete_option('as_portfolio_lock');}
}
function asp_rollback() {
    if(!current_user_can('manage_options')||!current_user_can('install_plugins')||!current_user_can('edit_theme_options'))asp_fail('Administrator mit Installations- und Theme-Rechten erforderlich.');
    if(!add_option('as_portfolio_lock',time(),'','no'))asp_fail('Update-Lauf aktiv.');
    try{$s=asp_state();if(!$s)asp_fail('Keine Paketzuordnung vorhanden.');$kept=array();
        if(($s['status']??'')==='rolled_back')return $s;
        foreach($s['files'] as $name=>$file){$path=get_stylesheet_directory().'/'.$name;if(!is_file($path)||hash_file('sha256',$path)!==$file['after'])$kept[]='Zwischenzeitlich geänderte Theme-Datei: '.$name;}
        if(($s['home']['mode']??'')==='automatic'){$home=get_post_field('post_content',$s['home']['id']);if(substr_count($home,$s['home']['fragment'])!==1&&str_contains($home,'as-portfolio-link'))$kept[]='Bearbeiteter oder duplizierter Startseitenlink.';}
        foreach($s['pages'] as $key=>$id)if(get_post_status($id)!=='trash'&&asp_signature($id)!==($s['signatures'][$key]??null))$kept[]='Bearbeitete Seite/Vorlage: ID '.$id;
        global $wpdb;$exclude=array_map('absint',array_merge(array_values($s['pages']),array($s['home']['id']??0)));$other=$wpdb->get_var("SELECT ID FROM {$wpdb->posts} WHERE post_type IN ('page','wp_block') AND post_status NOT IN ('trash','auto-draft') AND ID NOT IN (".implode(',',$exclude).") AND post_content LIKE '%as-portfolio%' LIMIT 1");
        if($other)$kept[]='Weitere Portfolio-Seite/Vorlage: ID '.$other;
        if($kept){$s['rollback_notes']=array_merge(array('Rücknahme vor Änderungen angehalten: Bearbeitete/zusätzliche Inhalte könnten auf Paketseiten verweisen. Seiten, Links, Medien und Darstellung bleiben vollständig erhalten. Individuell prüfen oder vollständige Sicherung wiederherstellen.'),$kept);$s['status']='rollback_blocked';asp_save($s);return $s;}

        if(($s['home']['mode']??'')==='automatic'){
            global $wpdb;$id=$s['home']['id'];$old=get_post_field('post_content',$id);$fragment=$s['home']['fragment'];
            if(substr_count($old,$fragment)===1){$next=str_replace($fragment,'',$old);$n=$wpdb->query($wpdb->prepare("UPDATE {$wpdb->posts} SET post_content=%s WHERE ID=%d AND BINARY post_content=BINARY %s",$next,$id,$old));clean_post_cache($id);if($n!==1)asp_fail('Parallele Startseitenänderung; Rücknahme abgebrochen.');}
            elseif(str_contains($old,'as-portfolio-link'))$kept[]='Bearbeiteter Startseitenlink bleibt erhalten.';
        }
        foreach($s['pages'] as $key=>$id){if(get_post_status($id)==='trash')continue;if(asp_signature($id)===($s['signatures'][$key]??null))wp_trash_post($id);else $kept[]='Bearbeitete Seite/Vorlage bleibt: ID '.$id;}
        global $wpdb;$using=$wpdb->get_var("SELECT ID FROM {$wpdb->posts} WHERE post_status NOT IN ('trash','auto-draft','inherit') AND post_content LIKE '%as-portfolio%' LIMIT 1");
        if(!$using && !$kept){foreach(array_reverse($s['files'],true) as $name=>$file){$path=get_stylesheet_directory().'/'.$name;if(!is_file($path)||hash_file('sha256',$path)!==$file['after']){$kept[]='Geänderte Theme-Datei bleibt: '.$name;continue;}if($file['before']===null)unlink($path);else asp_write($path,base64_decode($file['before']));}}
        else $kept[]='Darstellungsdateien bleiben wegen weiterverwendeter/bearbeiteter Inhalte erhalten.';
        $s['status']='rolled_back';$s['rollback_notes']=$kept;$s['media_notice']='Medien bleiben sicherheitshalber in der Mediathek; keine möglicherweise anderweitig verwendeten Dateien löschen.';asp_save($s);return $s;
    }finally{delete_option('as_portfolio_lock');}
}
