<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

const CATEGORY_IDS = ['poslovni', 'privatni', 'specijalni'];
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_IMAGE_SIDE = 1400;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const LOGIN_MAX_FAILURES = 5;
const LOGIN_WINDOW_SECONDS = 900;

function json_out($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $status = 400): void
{
    json_out(['error' => $message], $status);
}

function upload_root(): string
{
    return dirname(__DIR__) . '/uploads';
}

function ensure_data_dir(): void
{
    $dir = data_dir();
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        fail('Folder sa podacima nije moguće napraviti. Proverite dozvole za ' . $dir, 500);
    }
    $file = $dir . '/projects.json';
    if (!file_exists($file)) {
        copy(__DIR__ . '/seed/projects.json', $file);
    }
}

function data_file(): string
{
    ensure_data_dir();
    return data_dir() . '/projects.json';
}

function read_projects(): array
{
    $raw = file_get_contents(data_file());
    $decoded = json_decode($raw === false ? '' : $raw, true);
    return is_array($decoded['projects'] ?? null) ? $decoded['projects'] : [];
}

/**
 * Menja listu projekata pod zaključavanjem. $fn prima niz projekata i vraća
 * [rezultat, novi_niz_ili_null]. Ako je novi niz null, fajl se ne piše.
 */
function with_projects(callable $fn)
{
    $fp = fopen(data_file(), 'c+');
    if ($fp === false) {
        fail('Podaci projekata nisu dostupni za upis.', 500);
    }
    flock($fp, LOCK_EX);
    $decoded = json_decode(stream_get_contents($fp) ?: '', true);
    $projects = is_array($decoded['projects'] ?? null) ? $decoded['projects'] : [];

    [$result, $updated] = $fn($projects);

    if ($updated !== null) {
        $json = json_encode(['projects' => array_values($updated)], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, $json);
        fflush($fp);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return $result;
}

function start_admin_session(): void
{
    session_name('yugod_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function require_admin(): void
{
    start_admin_session();
    if (empty($_SESSION['admin']) || ($_SESSION['admin_until'] ?? 0) < time()) {
        fail('Niste prijavljeni.', 401);
    }
    $_SESSION['admin_until'] = time() + 12 * 3600;
}

function client_ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

function login_attempts_file(): string
{
    ensure_data_dir();
    return data_dir() . '/login_attempts.json';
}

function login_attempts(): array
{
    $file = login_attempts_file();
    $data = json_decode(file_exists($file) ? (string) file_get_contents($file) : '', true);
    return is_array($data) ? $data : [];
}

function save_login_attempts(array $attempts): void
{
    file_put_contents(login_attempts_file(), json_encode($attempts), LOCK_EX);
}

function slugify(string $text): string
{
    $map = ['č' => 'c', 'ć' => 'c', 'š' => 's', 'ž' => 'z', 'đ' => 'dj',
            'Č' => 'c', 'Ć' => 'c', 'Š' => 's', 'Ž' => 'z', 'Đ' => 'dj'];
    $text = mb_strtolower(strtr($text, $map), 'UTF-8');
    $text = str_replace('&', ' i ', $text);
    $text = (string) preg_replace('/[^a-z0-9]+/', '-', $text);
    $text = trim($text, '-');
    return $text !== '' ? $text : 'projekat';
}

function unique_id(string $base, array $projects): string
{
    $id = $base;
    $n = 2;
    $taken = array_column($projects, 'id');
    while (in_array($id, $taken, true)) {
        $id = $base . '-' . $n++;
    }
    return $id;
}

/** Vraća [čist_unos, greška]. */
function validate_project(array $in): array
{
    $title = trim((string) ($in['title'] ?? ''));
    $category = (string) ($in['category'] ?? '');
    $yearRaw = $in['year'] ?? null;
    $description = trim((string) ($in['description'] ?? ''));
    $featured = ($in['featured'] ?? false) === true;

    if (mb_strlen($title) < 2 || mb_strlen($title) > 140) {
        return [null, 'Naziv projekta mora imati između 2 i 140 karaktera.'];
    }
    if (!in_array($category, CATEGORY_IDS, true)) {
        return [null, 'Izaberite kategoriju projekta.'];
    }
    $year = null;
    if ($yearRaw !== null && $yearRaw !== '') {
        if (!is_numeric($yearRaw) || (int) $yearRaw < 1990 || (int) $yearRaw > 2100) {
            return [null, 'Godina mora biti između 1990 i 2100.'];
        }
        $year = (int) $yearRaw;
    }
    if (mb_strlen($description) > 4000) {
        return [null, 'Opis može imati najviše 4000 karaktera.'];
    }
    return [[
        'title' => $title,
        'category' => $category,
        'year' => $year,
        'description' => $description,
        'featured' => $featured,
    ], null];
}

function safe_id(string $id): bool
{
    return (bool) preg_match('/^[a-z0-9-]+$/', $id);
}

/** Briše fajl ako je u uploads/ folderu. */
function remove_upload(string $src): void
{
    if (strpos($src, '/uploads/') !== 0 || strpos($src, '..') !== false) {
        return;
    }
    $file = dirname(__DIR__) . $src;
    if (is_file($file)) {
        unlink($file);
    }
}

function remove_project_uploads(string $id): void
{
    if (!safe_id($id)) {
        return;
    }
    $dir = upload_root() . '/' . $id;
    if (!is_dir($dir)) {
        return;
    }
    foreach (glob($dir . '/*') ?: [] as $file) {
        if (is_file($file)) {
            unlink($file);
        }
    }
    rmdir($dir);
}
