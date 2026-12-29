<?php
if(wp_get_environment_type()!=='local'||home_url()!=='http://127.0.0.1:8890')throw new RuntimeException('Local test only');
if(get_option('as_portfolio_fixture')){echo wp_json_encode(get_option('as_portfolio_fixture'));return;}
require_once '/repo/wordpress/portfolio/plugin/content.php';
require_once ABSPATH.'wp-admin/includes/media.php';require_once ABSPATH.'wp-admin/includes/file.php';require_once ABSPATH.'wp-admin/includes/image.php';
$name='die-letzte-vorstellung-hoerbuch.webp';$tmp=wp_tempnam($name);copy('/repo/wordpress/portfolio/plugin/media/'.$name,$tmp);$cover=media_handle_sideload(array('name'=>$name,'tmp_name'=>$tmp),0);if(is_wp_error($cover))throw new RuntimeException($cover->get_error_message());update_post_meta($cover,'_wp_attachment_image_alt','Eigener bestehender Alttext – behalten');
$home=get_post((int)get_option('page_on_front'));$blocks=parse_blocks($home->post_content);
$change=function(&$blocks)use(&$change,$cover){foreach($blocks as &$b){
 if(in_array('released-book',explode(' ',$b['attrs']['className']??''),true)){
  $markup=asp_group('book released-book',asp_group('book-cover released-cover',asp_image($cover,'Bereits manuell gewähltes Originalcover')).asp_group('book-copy',asp_h('Die letzte Vorstellung',4).asp_p(asp_link('https://simon-harth.de/','Simon Harth',true,''),'author').asp_p('14.12.2026').asp_p(asp_link('https://www.audible.de/pd/Die-letzte-Vorstellung-Hoerbuch/B0HV9Y6CM5','Hörbuch auf Audible anhören',true,'book-link'),'book-link-wrap')),'article');$b=parse_blocks($markup)[0];
 }else $change($b['innerBlocks']);
}};$change($blocks);wp_update_post(array('ID'=>$home->ID,'post_content'=>wp_slash(serialize_blocks($blocks))));
foreach(get_option('as_phase2_pages') as $key=>$id)if($key!=='home')wp_update_post(array('ID'=>$id,'post_content'=>wp_slash(get_post_field('post_content',$id).asp_p('Manuell gepflegter Rechtstext – nicht ersetzen.'))));
$parts=get_option('as_shared_parts_v1')['parts'];$footer=parse_blocks(get_post_field('post_content',$parts['footer']));
$append=function(&$blocks)use(&$append){foreach($blocks as &$b){if(($b['attrs']['tagName']??'')==='nav'){$link=parse_blocks(asp_p(asp_link('https://andreas-scharrer.info/','Andreas spielt auch.',true,''),'link-wrap'))[0];$b['innerBlocks'][]=$link;array_splice($b['innerContent'],count($b['innerContent'])-1,0,array(null));}else $append($b['innerBlocks']);}};$append($footer);wp_update_post(array('ID'=>$parts['footer'],'post_content'=>wp_slash(serialize_blocks($footer))));
$style=wp_insert_post(array('post_type'=>'wp_global_styles','post_status'=>'publish','post_name'=>'wp-global-styles-andreas-spricht-bordeaux','post_title'=>'Custom Styles','post_content'=>wp_json_encode(array('version'=>3,'isGlobalStylesUserThemeJSON'=>true))));wp_set_object_terms($style,'andreas-spricht-bordeaux','wp_theme');
wp_update_custom_css_post(file_get_contents(__DIR__.'/fixture.css'));
update_option('permalink_structure','/%postname%/');flush_rewrite_rules(true);
update_option('as_portfolio_fixture',array('cover'=>$cover,'home'=>$home->ID,'parts'=>$parts,'pages'=>get_option('as_phase2_pages'),'media'=>get_option('as_phase2_media')));
echo wp_json_encode(get_option('as_portfolio_fixture'));
