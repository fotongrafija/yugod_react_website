<?php
declare(strict_types=1);

require __DIR__ . '/_bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Metoda nije dozvoljena.', 405);
}

require_admin();

$action = (string) ($_POST['action'] ?? '');
$id = (string) ($_POST['id'] ?? '');
$src = (string) ($_POST['src'] ?? '');

if (!safe_id($id)) {
    fail('Neispravan projekat.');
}

function find_project(array $projects, string $id): ?array
{
    foreach ($projects as $project) {
        if ($project['id'] === $id) {
            return $project;
        }
    }
    return null;
}

/** Pravi JPEG od otpremljene slike: rotira po EXIF-u, smanjuje, skida providnost. */
function process_image(string $tmp, string $mime): ?string
{
    $source = match ($mime) {
        'image/jpeg' => @imagecreatefromjpeg($tmp),
        'image/png' => @imagecreatefrompng($tmp),
        'image/webp' => @imagecreatefromwebp($tmp),
        default => false,
    };
    if ($source === false) {
        return null;
    }
    if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
        $exif = @exif_read_data($tmp);
        $orientation = (int) ($exif['Orientation'] ?? 1);
        $rotated = match ($orientation) {
            3 => imagerotate($source, 180, 0),
            6 => imagerotate($source, -90, 0),
            8 => imagerotate($source, 90, 0),
            default => false,
        };
        if ($rotated !== false) {
            $source = $rotated;
        }
    }

    $w = imagesx($source);
    $h = imagesy($source);
    $scale = min(1, MAX_IMAGE_SIDE / max($w, $h));
    $nw = max(1, (int) round($w * $scale));
    $nh = max(1, (int) round($h * $scale));

    $canvas = imagecreatetruecolor($nw, $nh);
    $white = imagecolorallocate($canvas, 255, 255, 255);
    imagefill($canvas, 0, 0, $white);
    imagecopyresampled($canvas, $source, 0, 0, 0, 0, $nw, $nh, $w, $h);

    ob_start();
    imagejpeg($canvas, null, 78);
    return (string) ob_get_clean();
}

function save_uploads(string $id): array
{
    $files = $_FILES['files'] ?? null;
    if ($files === null || !is_array($files['name'])) {
        fail('Izaberite fotografije.');
    }
    $count = count($files['name']);
    if ($count === 0 || $count > 20) {
        fail('Najviše 20 fotografija odjednom.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $dir = upload_root() . '/' . $id;
    $saved = [];

    for ($i = 0; $i < $count; $i++) {
        $name = (string) $files['name'][$i];
        $tmp = (string) $files['tmp_name'][$i];
        $error = (int) $files['error'][$i];
        $size = (int) $files['size'][$i];

        if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($tmp)) {
            fail("Fotografija „$name“ nije otpremljena. Proverite veličinu fajla.");
        }
        if ($size > MAX_IMAGE_BYTES) {
            fail("Fotografija „$name“ može imati najviše 15 MB.");
        }
        $mime = (string) $finfo->file($tmp);
        if (!in_array($mime, ALLOWED_MIME, true)) {
            fail("Dozvoljeni formati su JPG, PNG i WebP ($name).");
        }
        $jpeg = process_image($tmp, $mime);
        if ($jpeg === null) {
            fail("Fotografija „$name“ nije ispravna ili je oštećena.");
        }

        if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
            fail('Folder za fotografije nije moguće napraviti.', 500);
        }
        $file = time() . '-' . bin2hex(random_bytes(3)) . '.jpg';
        if (file_put_contents($dir . '/' . $file, $jpeg) === false) {
            fail('Fotografija nije sačuvana. Proverite dozvole za uploads/.', 500);
        }
        $saved[] = '/uploads/' . $id . '/' . $file;
    }
    return $saved;
}

if ($action === 'upload') {
    $existing = with_projects(fn(array $projects) => [find_project($projects, $id), null]);
    if ($existing === null) {
        fail('Projekat nije pronađen.', 404);
    }
    $paths = save_uploads($id);
    $altText = trim((string) ($_POST['alt'] ?? ''));

    $project = with_projects(function (array $projects) use ($id, $paths, $altText, $existing) {
        foreach ($projects as $i => $project) {
            if ($project['id'] !== $id) {
                continue;
            }
            $added = [];
            $offset = count($project['images']);
            foreach ($paths as $n => $path) {
                $alt = $altText !== '' ? $altText : $project['title'] . ' – fotografija ' . ($offset + $n + 1);
                $added[] = ['src' => $path, 'alt' => mb_substr($alt, 0, 300)];
            }
            $project['images'] = array_merge($project['images'], $added);
            $project['coverImage'] = $project['coverImage'] ?? $added[0];
            $projects[$i] = $project;
            return [$project, $projects];
        }
        return [null, null];
    });
    json_out(['project' => $project], 201);
}

$project = with_projects(function (array $projects) use ($id, $src, $action) {
    foreach ($projects as $i => $project) {
        if ($project['id'] !== $id) {
            continue;
        }
        $images = $project['images'];
        $index = null;
        foreach ($images as $n => $img) {
            if ($img['src'] === $src) {
                $index = $n;
                break;
            }
        }
        if ($index === null) {
            return [null, null];
        }

        if ($action === 'alt') {
            $alt = trim((string) ($_POST['alt'] ?? ''));
            if ($alt !== '') {
                $images[$index]['alt'] = mb_substr($alt, 0, 300);
            }
        } elseif ($action === 'cover') {
            $project['coverImage'] = $images[$index];
        } elseif ($action === 'move-left' && $index > 0) {
            [$images[$index - 1], $images[$index]] = [$images[$index], $images[$index - 1]];
        } elseif ($action === 'move-right' && $index < count($images) - 1) {
            [$images[$index + 1], $images[$index]] = [$images[$index], $images[$index + 1]];
        } elseif ($action === 'delete') {
            array_splice($images, $index, 1);
            if (($project['coverImage']['src'] ?? null) === $src) {
                $project['coverImage'] = $images[0] ?? null;
            }
            remove_upload($src);
        } else {
            fail('Nepoznata akcija.');
        }

        $project['images'] = array_values($images);
        $projects[$i] = $project;
        return [$project, $projects];
    }
    return [null, null];
});

if ($project === null) {
    fail('Projekat ili fotografija nisu pronađeni.', 404);
}
json_out(['project' => $project]);
