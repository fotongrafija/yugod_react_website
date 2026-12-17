<?php
declare(strict_types=1);

require __DIR__ . '/_bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Metoda nije dozvoljena.', 405);
}

$ip = client_ip();
$attempts = login_attempts();
$entry = $attempts[$ip] ?? ['count' => 0, 'since' => 0];
if (time() - $entry['since'] > LOGIN_WINDOW_SECONDS) {
    $entry = ['count' => 0, 'since' => time()];
}
if ($entry['count'] >= LOGIN_MAX_FAILURES) {
    fail('Previše neuspešnih pokušaja. Pokušajte kasnije.', 429);
}

$body = json_decode((string) file_get_contents('php://input'), true);
$password = is_array($body) ? (string) ($body['password'] ?? '') : '';

if ($password === '' || !password_verify($password, ADMIN_PASSWORD_HASH)) {
    $entry['count']++;
    $attempts[$ip] = $entry;
    save_login_attempts($attempts);
    fail('Pogrešna lozinka.', 401);
}

unset($attempts[$ip]);
save_login_attempts($attempts);

start_admin_session();
session_regenerate_id(true);
$_SESSION['admin'] = true;
$_SESSION['admin_until'] = time() + 12 * 3600;
json_out(['ok' => true]);
