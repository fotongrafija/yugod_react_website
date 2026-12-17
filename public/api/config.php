<?php
declare(strict_types=1);

// Heš lozinke za /admin. Novu lozinku generišete komandom:
// php -r "echo password_hash('nova-lozinka', PASSWORD_DEFAULT);"
const ADMIN_PASSWORD_HASH = '$2y$12$CPxd1iyxvLTQQf/hKkSvSuSQabRmge466UFAkjOFjMTCoT4uupHdG';

// Folder sa podacima (projekti, pokušaji prijave). Nalazi se VAN public_html,
// pa ponovni upload sajta ne briše izmene. Podrazumevano: /home/<nalog>/yugod-data
function data_dir(): string
{
    $env = getenv('YUGOD_DATA_DIR');
    return rtrim($env !== false && $env !== '' ? $env : dirname(__DIR__, 2) . '/yugod-data', '/');
}
