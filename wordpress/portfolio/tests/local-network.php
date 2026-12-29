<?php
/** Deterministic isolated tests: no backend calls to hosting or remote catalogs. */
if(defined('WP_ENVIRONMENT_TYPE')&&WP_ENVIRONMENT_TYPE==='local')add_filter('pre_http_request',static function($pre,$args,$url){$host=wp_parse_url($url,PHP_URL_HOST);return in_array($host,array('127.0.0.1','localhost'),true)?$pre:new WP_Error('isolated_test','Remote HTTP disabled in disposable tests.');},10,3);
