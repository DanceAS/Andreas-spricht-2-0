<?php
if (!defined('ABSPATH')) { exit; }
function asp_copy($key) { static $copy; if(!$copy)$copy=json_decode(file_get_contents(__DIR__.'/copy.json'),true);return esc_html($copy[$key]); }
function asp_block($name, $attrs, $html) { return get_comment_delimited_block_content('core/' . $name, $attrs, $html) . "\n"; }
function asp_p($html, $class='') { return asp_block('paragraph', $class ? array('className'=>$class) : array(), '<p' . ($class ? ' class="'.esc_attr($class).'"' : '') . '>'.$html.'</p>'); }
function asp_h($html, $level=2, $class='') { return asp_block('heading', array_merge(array('level'=>$level), $class ? array('className'=>$class):array()), '<h'.$level.' class="wp-block-heading'.($class?' '.esc_attr($class):'').'">'.$html.'</h'.$level.'>'); }
function asp_group($class, $content, $tag='div') { return asp_block('group', array('tagName'=>$tag,'className'=>$class,'metadata'=>array('name'=>array('portfolio-card'=>'Hörbuchkarte','portfolio-grid'=>'Hörbuchgalerie','as-portfolio'=>'Hörbuchseite','portfolio-intro'=>'Einführung','portfolio-editorial'=>'Inhalt','portfolio-function'=>'Abschluss','detail-copy'=>'Buchinformationen')[explode(' ',$class)[0]]??$class),'layout'=>array('type'=>'default')), '<'.$tag.' class="wp-block-group '.esc_attr($class).'">'.$content.'</'.$tag.'>'); }
function asp_link($url, $text, $external=false, $class='text-link') { return '<a'.($class?' class="'.esc_attr($class).'"':'').' href="'.esc_url($url).'"'.($external?' target="_blank" rel="noreferrer noopener"':'').'>'.$text.($external?'<span class="external-arrow" aria-hidden="true">↗</span>':'').'</a>'; }
function asp_image($id, $alt, $url='') {
    $attrs=array('id'=>$id,'sizeSlug'=>'full','linkDestination'=>$url?'custom':'none','className'=>'cover-frame');
    $img='<img src="'.esc_url(wp_get_attachment_url($id)).'" alt="'.esc_attr($alt).'" class="wp-image-'.$id.'"/>';
    if ($url) { $attrs['href']=$url; $img='<a href="'.esc_url($url).'">'.$img.'</a>'; }
    return asp_block('image',$attrs,'<figure class="wp-block-image size-full cover-frame">'.$img.'</figure>');
}
function asp_author($book) { return asp_p($book['author_url'] ? asp_link($book['author_url'],esc_html($book['author']),true,'') : esc_html($book['author']),'author'); }
function asp_credits($book, $card=false) {
    $html=asp_author($book).asp_p('Sprecher: '.esc_html($book['speaker']),'speaker');
    if ($book['production'] || $card) { $p=$book['production'];$html.=asp_p($p?esc_html($p['role'].': '.$p['name']):'','production-credit'); }
    return $html;
}
function asp_card($b,$media,$url) {
    return asp_group('portfolio-card', asp_image($media[$b['cover']], 'Original-Hörbuchcover: '.$b['title'].' von '.$b['author'], $url).asp_h(esc_html($b['title'])).asp_credits($b,true).asp_p(esc_html($b['genre']),'card-genre').asp_p('Hörbuchdauer: '.esc_html($b['duration']),'card-duration').asp_p(asp_link($url,asp_copy('discover')),'card-discover'), 'article');
}
function asp_permalink($id) { $post=clone get_post($id);$post->post_status='publish';return get_permalink($post); }
function asp_home_link($url) { return asp_p(asp_link($url,asp_copy('home_link'),'', ''),'as-portfolio-link'); }
function asp_overview($books,$media,$pages) {
    $intro=asp_p(asp_link(home_url('/'),asp_copy('back_home'),false,'back-link'),'link-wrap back-link-wrap').asp_p(asp_copy('overview_label'),'eyebrow section-label').asp_h(asp_copy('overview_title'),1,'portfolio-title').asp_p(asp_copy('claim'),'portfolio-claim');
    $cards='';foreach($books as $b) $cards.=asp_card($b,$media,asp_permalink($pages[$b['slug']]));
    $end=asp_p(asp_copy('contact_label'),'eyebrow section-label').asp_h(asp_copy('contact_title')).asp_p(asp_copy('contact_text')).asp_p(asp_link(home_url('/#kontakt'),asp_copy('contact_link')),'link-wrap');
    return asp_group('as-portfolio',asp_group('portfolio-intro',asp_group('wrap',$intro),'section').asp_group('portfolio-editorial portfolio-gallery',asp_group('wrap',asp_group('portfolio-grid',$cards)),'section').asp_group('portfolio-function',asp_group('wrap',$end),'section'),'main');
}
function asp_detail($b,$media,$overview) {
    $facts=asp_p(esc_html($b['genre'])).asp_p('Hörbuchdauer: '.esc_html($b['duration'])).asp_p('Erscheinung: '.esc_html(date('d.m.Y',strtotime($b['published']))));
    $copy=asp_h(esc_html($b['title']),1).asp_credits($b).asp_group('book-facts',$facts);
    $intro=asp_p(asp_link($overview,asp_copy('back_overview'),false,'back-link'),'link-wrap back-link-wrap').asp_group('detail-layout',asp_image($media[$b['cover']],'Original-Hörbuchcover: '.$b['title'].' von '.$b['author']).asp_group('detail-copy',$copy),'article');
    $body=asp_h(asp_copy('about'));foreach($b['description'] as $p)$body.=asp_p(esc_html($p),'description');
    if($b['note'])$body.=asp_h(asp_copy('personal'),3,'personal-heading').asp_p(esc_html($b['note']),'personal-note');
    $audio=$media[$b['audio']];$body.=asp_h(asp_copy('listen'),2,'sample-heading').asp_group('portfolio-audio',asp_group('player',asp_block('audio',array('id'=>$audio),'<figure class="wp-block-audio"><audio controls src="'.esc_url(wp_get_attachment_url($audio)).'" preload="none"></audio></figure>')));
    $sources='';foreach($b['platforms'] as $p)$sources.=asp_p(asp_link($p['url'],esc_html($p['name']),true),'link-wrap');
    $end=asp_p(asp_copy('sources_label'),'eyebrow section-label').asp_h(asp_copy('sources_title')).asp_group('sources',$sources);
    return asp_group('as-portfolio',asp_group('portfolio-intro',asp_group('wrap',$intro),'section').asp_group('portfolio-editorial',asp_group('wrap reading-width',$body),'section').asp_group('portfolio-function',asp_group('wrap',$end),'section'),'main');
}
