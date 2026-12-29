<?php
/** Portfolio presentation only; editorial content stays in native page blocks. */
if (!defined('ABSPATH')) { exit; }
add_action('wp_enqueue_scripts', static function () {
    if(isset(wp_scripts()->registered['as-player'])) wp_scripts()->registered['as-player']->ver = 'portfolio-' . substr(hash_file('sha256',__DIR__.'/player.js'),0,12);
    wp_enqueue_style('as-portfolio', get_stylesheet_directory_uri() . '/portfolio.css', array('as-blocks'), '1.0.0');
}, 20);
add_filter('block_editor_settings_all', static function ($settings) {
    $settings['styles'][] = array('css' => file_get_contents(__DIR__ . '/portfolio.css'));
    return $settings;
});
