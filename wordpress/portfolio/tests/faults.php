<?php
/** Run against the disposable local fixture only. */
if(wp_get_environment_type()!=='local'||home_url()!=='http://127.0.0.1:8890')throw new RuntimeException('Local test only');
wp_set_current_user(get_user_by('login','portfolio_test')->ID);
function asp_test_assert($value,$message){if(!$value)throw new RuntimeException('FAIL '.$message);}
function asp_test_blocked($callback,$match){try{$callback();}catch(Throwable $e){asp_test_assert(str_contains($e->getMessage(),$match),$e->getMessage());return;}throw new RuntimeException('Expected blocked: '.$match);}
$mode=$args[0]??'pre';$passed=array();
if($mode==='pre'){
 asp_test_assert(!asp_state(),'pre tests require pre-install fixture');
 $p=asp_plan();asp_test_assert((bool)get_posts(array('post_type'=>'wp_global_styles','post_status'=>'any','numberposts'=>1)),'regular design entry exists');$passed[]='regular-wordpress-design-entries-do-not-block';$home=get_post_field('post_content',$p['home']);
 $bad=str_replace('"anchor":"hoerbuecher"','"anchor":"nicht-eindeutig"',$home);asp_test_assert(asp_home_position($bad)===null,'missing position fallback');
 asp_test_assert(asp_home_position($home.$home)===null,'duplicate section fallback');$passed[]='missing-and-ambiguous-home-position-fall-back-without-home-rewrite';
 $id=wp_insert_post(array('post_type'=>'page','post_status'=>'draft','post_title'=>'Kollision','post_name'=>'hoerbuecher'));asp_test_blocked('asp_plan','reservierter Slug');wp_delete_post($id,true);$passed[]='existing-page-slug-collision-blocked';
 $dir=get_stylesheet_directory();$path=$dir.'/player.js';$bytes=file_get_contents($path);file_put_contents($path,$bytes."\n// Manual modification\n");asp_test_blocked('asp_plan','Unbekannter Theme-Dateistand');file_put_contents($path,$bytes);$passed[]='unknown-theme-file-not-overwritten';
 $old=get_option('as_shared_parts_v1');delete_option('as_shared_parts_v1');asp_test_blocked('asp_plan','as_shared_parts_v1');update_option('as_shared_parts_v1',$old);$passed[]='missing-shared-parts-blocked';
 wp_set_current_user(0);asp_test_blocked('asp_plan','Administrator');wp_set_current_user(get_user_by('login','portfolio_test')->ID);$passed[]='unauthorized-import-blocked';
 $p=asp_plan();asp_test_blocked(static fn()=>asp_apply($p['fingerprint'],false),'bestätigen');asp_test_blocked(static fn()=>asp_apply(str_repeat('0',64),true),'Bestand seit Vorprüfung');$passed[]='backup-and-stale-review-required';
 $copy=get_posts(array('post_type'=>'attachment','numberposts'=>1,'meta_key'=>'_wp_attachment_image_alt','meta_value'=>'Eigener bestehender Alttext – behalten'))[0];
 $id=wp_insert_attachment(array('post_title'=>'Duplicate','post_mime_type'=>'image/webp','post_status'=>'inherit'),get_attached_file($copy->ID));asp_test_blocked('asp_plan','Mehrere identische Medien');delete_post_meta($id,'_wp_attached_file');delete_post_meta($id,'_wp_attachment_metadata');wp_delete_attachment($id,true);$passed[]='duplicate-original-media-not-auto-selected';
}
if($mode==='repeat'){
 $before=asp_state();$pages=array();foreach($before['pages'] as $key=>$id)$pages[$key]=get_post_field('post_content',$id);$count=wp_count_posts('attachment')->inherit;$plan=asp_plan();asp_apply($plan['fingerprint'],true);$after=asp_state();
 asp_test_assert($after['pages']===$before['pages']&&$after['media']===$before['media'],'No duplicates');asp_test_assert(wp_count_posts('attachment')->inherit===$count,'Media count unchanged');foreach($pages as $key=>$value)asp_test_assert(get_post_field('post_content',$after['pages'][$key])===$value,'Edited content retained');$passed[]='repeated-import-does-not-duplicate-or-overwrite-editor-changes';
}
echo wp_json_encode($passed,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
