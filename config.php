<?php
// Database connection settings. Override with environment variables or edit the defaults below.
define('DB_HOST', getenv('PAWPAL_DB_HOST') ?: 'localhost');
define('DB_PORT', getenv('PAWPAL_DB_PORT') ?: '5432');
define('DB_NAME', getenv('PAWPAL_DB_NAME') ?: 'pawpal');
define('DB_USER', getenv('PAWPAL_DB_USER') ?: 'postgres');
define('DB_PASS', getenv('PAWPAL_DB_PASS') ?: 'postgres');