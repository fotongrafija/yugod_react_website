<?php
declare(strict_types=1);

require __DIR__ . '/_bootstrap.php';

// Javni ulaz: lista svih projekata (sajt je koristi za prikaz).
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_out(['projects' => read_projects()]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Metoda nije dozvoljena.', 405);
}

require_admin();

$body = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($body)) {
    fail('Neispravan zahtev.');
}
$action = (string) ($body['action'] ?? '');

if ($action === 'create') {
    [$input, $error] = validate_project($body);
    if ($error !== null) {
        fail($error);
    }
    $project = with_projects(function (array $projects) use ($input) {
        $project = [
            'id' => unique_id(slugify($input['title']), $projects),
            'title' => $input['title'],
            'category' => $input['category'],
            'year' => $input['year'],
            'description' => $input['description'],
            'featured' => $input['featured'],
            'coverImage' => null,
            'images' => [],
        ];
        $projects[] = $project;
        return [$project, $projects];
    });
    json_out(['project' => $project], 201);
}

if ($action === 'update') {
    $id = (string) ($body['id'] ?? '');
    [$input, $error] = validate_project($body);
    if ($error !== null) {
        fail($error);
    }
    $result = with_projects(function (array $projects) use ($id, $input) {
        foreach ($projects as $i => $project) {
            if ($project['id'] === $id) {
                $projects[$i] = array_merge($project, $input);
                return [$projects[$i], $projects];
            }
        }
        return [null, null];
    });
    if ($result === null) {
        fail('Projekat nije pronađen.', 404);
    }
    json_out(['project' => $result]);
}

if ($action === 'delete') {
    $id = (string) ($body['id'] ?? '');
    $found = with_projects(function (array $projects) use ($id) {
        $remaining = array_values(array_filter($projects, fn($p) => $p['id'] !== $id));
        if (count($remaining) === count($projects)) {
            return [false, null];
        }
        return [true, $remaining];
    });
    if (!$found) {
        fail('Projekat nije pronađen.', 404);
    }
    remove_project_uploads($id);
    json_out(['ok' => true]);
}

fail('Nepoznata akcija.');
