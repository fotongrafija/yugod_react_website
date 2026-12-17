<?php
declare(strict_types=1);

require __DIR__ . '/_bootstrap.php';

start_admin_session();
$_SESSION = [];
session_destroy();
json_out(['ok' => true]);
