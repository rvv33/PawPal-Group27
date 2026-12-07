<?php
// PawPal JSON API. All DB access uses PDO prepared statements.
// Business rules (Available-only applications, approval -> Reserved, adoption needs approval)
// are enforced by PostgreSQL triggers/constraints; this file only maps them to friendly errors.
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax']);
header('Content-Type: application/json');
require __DIR__ . '/../config.php';

function db(): PDO {
    static $pdo = null;
    if (!$pdo) {
        $pdo = new PDO(sprintf('pgsql:host=%s;port=%s;dbname=%s', DB_HOST, DB_PORT, DB_NAME), DB_USER, DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    }
    return $pdo;
}
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function out($d, int $c = 200) { http_response_code($c); echo json_encode($d); exit; }
function fail(string $m, int $c = 400) { out(['error' => $m], $c); }
function need(string $role): array {
    if (($_SESSION['role'] ?? '') !== $role) fail(ucfirst($role) . ' login required', 403);
    return $_SESSION;
}
function val(array $in, string $k, bool $req = true) {
    $v = isset($in[$k]) ? trim((string)$in[$k]) : '';
    if ($req && $v === '') fail("Missing field: $k");
    return $v === '' ? null : $v;
}
// Staff may only touch animals of their own shelter.
function own_animal(int $id, int $shelter): array {
    $a = q('SELECT * FROM animal WHERE animal_id = ?', [$id])->fetch();
    if (!$a) fail('Animal not found', 404);
    if ((int)$a['shelter_id'] !== $shelter) fail('That animal belongs to another shelter', 403);
    return $a;
}

$in = json_decode(file_get_contents('php://input'), true) ?: [];
$act = $_GET['action'] ?? '';

try {
    switch ($act) {

    /* ---------- accounts ---------- */
    case 'me':
        out(['user' => isset($_SESSION['person_id']) ? $_SESSION : null]);

    case 'register': // INSERT person + adopter in one transaction (deferred ISA trigger checks at COMMIT)
        $pw = val($in, 'password');
        if (strlen($pw) < 8) fail('Password must be at least 8 characters');
        $h = val($in, 'housing_type');
        db()->beginTransaction();
        $id = q('INSERT INTO person (name,email,phone,password_hash) VALUES (?,?,?,?) RETURNING person_id',
            [val($in, 'name'), strtolower(val($in, 'email')), val($in, 'phone', false), password_hash($pw, PASSWORD_BCRYPT)])->fetchColumn();
        q('INSERT INTO adopter (person_id,housing_type,has_other_pets) VALUES (?,?,?)',
            [$id, $h, !empty($in['has_other_pets']) ? 'true' : 'false']);
        db()->commit();
        $_SESSION = ['person_id' => $id, 'name' => val($in, 'name'), 'role' => 'adopter'];
        out(['user' => $_SESSION]);

    case 'login':
        $p = q('SELECT * FROM person WHERE email = ?', [strtolower(val($in, 'email'))])->fetch();
        if (!$p || !password_verify(val($in, 'password'), $p['password_hash'])) fail('Invalid email or password', 401);
        $role = val($in, 'role');
        $u = ['person_id' => (int)$p['person_id'], 'name' => $p['name'], 'role' => $role];
        if ($role === 'staff') {
            $s = q('SELECT s.shelter_id, s.job_title, sh.name AS shelter FROM staff s JOIN shelter sh ON sh.shelter_id=s.shelter_id WHERE s.person_id=?', [$p['person_id']])->fetch();
            if (!$s) fail('This account is not a staff member', 403);
            $u += ['shelter_id' => (int)$s['shelter_id'], 'job_title' => $s['job_title'], 'shelter' => $s['shelter']];
        } elseif ($role === 'adopter') {
            if (!q('SELECT 1 FROM adopter WHERE person_id=?', [$p['person_id']])->fetch()) fail('This account is not an adopter', 403);
        } else fail('Choose a role');
        session_regenerate_id(true);
        $_SESSION = $u;
        out(['user' => $u]);

    case 'logout':
        $_SESSION = []; session_destroy(); out(['ok' => true]);

    /* ---------- public browsing ---------- */
    case 'shelters':
        out(q('SELECT * FROM shelter ORDER BY name')->fetchAll());

    case 'animals': // SELECT with optional filters (join + filter + sort)
        $w = ['1=1']; $p = [];
        $status = $_GET['status'] ?? 'Available';
        if (($_SESSION['role'] ?? '') !== 'staff') $status = 'Available'; // public sees only adoptable animals
        if ($status !== 'all') { $w[] = 'a.status = ?'; $p[] = $status; }
        if (!empty($_GET['species'])) { $w[] = 'a.species = ?'; $p[] = $_GET['species']; }
        if (!empty($_GET['breed'])) { $w[] = 'a.breed ILIKE ?'; $p[] = '%' . $_GET['breed'] . '%'; }
        if (($_GET['max_age'] ?? '') !== '') { $w[] = 'a.age <= ?'; $p[] = (int)$_GET['max_age']; }
        if (!empty($_GET['shelter_id'])) { $w[] = 'a.shelter_id = ?'; $p[] = (int)$_GET['shelter_id']; }
        if (!empty($_GET['mine'])) { $w[] = 'a.shelter_id = ?'; $p[] = need('staff')['shelter_id']; }
        out(q('SELECT a.animal_id,a.name,a.species,a.breed,a.age,a.sex,a.intake_date,a.status,a.shelter_id,
                      s.name AS shelter, s.address, ap.name AS adopter, a.adoption_date, a.fee
               FROM animal a JOIN shelter s ON s.shelter_id=a.shelter_id
               LEFT JOIN person ap ON ap.person_id=a.adopter_id
               WHERE ' . implode(' AND ', $w) . ' ORDER BY a.status, a.name', $p)->fetchAll());

    case 'animal':
        $a = q('SELECT a.*, s.name AS shelter, s.address, s.phone AS shelter_phone FROM animal a
                JOIN shelter s ON s.shelter_id=a.shelter_id WHERE a.animal_id=?', [(int)($_GET['id'] ?? 0)])->fetch();
        if (!$a) fail('Animal not found', 404);
        unset($a['adopter_id'], $a['fee'], $a['adoption_date']);
        $a['my_application'] = null;
        if (($_SESSION['role'] ?? '') === 'adopter')
            $a['my_application'] = q('SELECT app_status FROM application WHERE adopter_id=? AND animal_id=?', [$_SESSION['person_id'], $a['animal_id']])->fetchColumn() ?: null;
        out($a);

    /* ---------- adopter actions ---------- */
    case 'apply': // INSERT application; trigger allows only Available animals
        $u = need('adopter');
        q('INSERT INTO application (adopter_id, animal_id) VALUES (?,?)', [$u['person_id'], (int)val($in, 'animal_id')]);
        out(['ok' => true]);

    case 'withdraw': // UPDATE status to Withdrawn (only while Pending)
        $u = need('adopter');
        $n = q("UPDATE application SET app_status='Withdrawn' WHERE adopter_id=? AND animal_id=? AND app_status='Pending'",
            [$u['person_id'], (int)val($in, 'animal_id')])->rowCount();
        if (!$n) fail('Only Pending applications can be withdrawn');
        out(['ok' => true]);

    case 'my_applications':
        $u = need('adopter');
        out(q('SELECT ap.animal_id, a.name AS animal, a.species, a.breed, s.name AS shelter, ap.application_date, ap.app_status,
                      a.status AS animal_status, (a.adopter_id = ap.adopter_id) AS adopted_by_me, a.adoption_date, a.fee
               FROM application ap JOIN animal a ON a.animal_id=ap.animal_id JOIN shelter s ON s.shelter_id=a.shelter_id
               WHERE ap.adopter_id=? ORDER BY ap.application_date DESC', [$u['person_id']])->fetchAll());

    /* ---------- staff: animals (CRUD) ---------- */
    case 'animal_add':
        $u = need('staff');
        $id = q('INSERT INTO animal (name,species,breed,age,sex,intake_date,status,shelter_id) VALUES (?,?,?,?,?,?,?,?) RETURNING animal_id',
            [val($in, 'name'), val($in, 'species'), val($in, 'breed', false), (int)val($in, 'age'), val($in, 'sex'),
             val($in, 'intake_date', false) ?: date('Y-m-d'), ($in['status'] ?? '') === 'Medical Hold' ? 'Medical Hold' : 'Available', $u['shelter_id']])->fetchColumn();
        out(['animal_id' => $id]);

    case 'animal_update':
        $u = need('staff');
        $a = own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        $st = $a['status'];
        if (in_array($a['status'], ['Available', 'Medical Hold']) && in_array($in['status'] ?? '', ['Available', 'Medical Hold'])) $st = $in['status'];
        q('UPDATE animal SET name=?, species=?, breed=?, age=?, sex=?, status=? WHERE animal_id=?',
            [val($in, 'name'), val($in, 'species'), val($in, 'breed', false), (int)val($in, 'age'), val($in, 'sex'), $st, $a['animal_id']]);
        out(['ok' => true]);

    case 'animal_delete': // medical records and applications cascade
        $u = need('staff');
        $a = own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        if ($a['status'] === 'Adopted') fail('Adopted animals cannot be deleted (adoption history is kept)');
        q('DELETE FROM animal WHERE animal_id=?', [$a['animal_id']]);
        out(['ok' => true]);

    /* ---------- staff: applications & adoptions ---------- */
    case 'staff_applications':
        $u = need('staff');
        $w = 'a.shelter_id = ?'; $p = [$u['shelter_id']];
        if (!empty($_GET['status'])) { $w .= ' AND ap.app_status = ?'; $p[] = $_GET['status']; }
        if (!empty($_GET['animal_id'])) { $w .= ' AND ap.animal_id = ?'; $p[] = (int)$_GET['animal_id']; }
        out(q("SELECT ap.adopter_id, ap.animal_id, a.name AS animal, a.status AS animal_status, p.name AS applicant, p.email,
                      ad.housing_type, ad.has_other_pets, ap.application_date, ap.app_status
               FROM application ap JOIN animal a ON a.animal_id=ap.animal_id
               JOIN adopter ad ON ad.person_id=ap.adopter_id JOIN person p ON p.person_id=ad.person_id
               WHERE $w ORDER BY (ap.app_status='Pending') DESC, ap.application_date", $p)->fetchAll());

    case 'decide': // approve/reject; the approval trigger reserves the animal and rejects competitors
        $u = need('staff');
        own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        $new = val($in, 'decision') === 'approve' ? 'Approved' : 'Rejected';
        $n = q("UPDATE application SET app_status=? WHERE adopter_id=? AND animal_id=? AND app_status='Pending'",
            [$new, (int)val($in, 'adopter_id'), (int)val($in, 'animal_id')])->rowCount();
        if (!$n) fail('Only Pending applications can be reviewed');
        out(['ok' => true]);

    case 'record_adoption':
        $u = need('staff');
        $a = own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        $ad = q("SELECT adopter_id FROM application WHERE animal_id=? AND app_status='Approved'", [$a['animal_id']])->fetchColumn();
        if (!$ad) fail('This animal has no Approved application');
        q("UPDATE animal SET status='Adopted', adopter_id=?, adoption_date=?, fee=? WHERE animal_id=?",
            [$ad, val($in, 'adoption_date', false) ?: date('Y-m-d'), val($in, 'fee'), $a['animal_id']]);
        out(['ok' => true]);

    /* ---------- staff: medical records (weak entity) ---------- */
    case 'medical_list':
        $u = need('staff');
        $a = own_animal((int)($_GET['animal_id'] ?? 0), $u['shelter_id']);
        out(['animal' => $a['name'], 'records' => q('SELECT * FROM medical_record WHERE animal_id=? ORDER BY record_date DESC', [$a['animal_id']])->fetchAll()]);

    case 'medical_add':
        $u = need('staff');
        $a = own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        q('INSERT INTO medical_record (animal_id,record_date,vet_name,treatment,notes) VALUES (?,?,?,?,?)',
            [$a['animal_id'], val($in, 'record_date'), val($in, 'vet_name'), val($in, 'treatment'), val($in, 'notes', false)]);
        out(['ok' => true]);

    case 'medical_update':
        $u = need('staff');
        $a = own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        q('UPDATE medical_record SET vet_name=?, treatment=?, notes=? WHERE animal_id=? AND record_date=?',
            [val($in, 'vet_name'), val($in, 'treatment'), val($in, 'notes', false), $a['animal_id'], val($in, 'record_date')]);
        out(['ok' => true]);

    case 'medical_delete':
        $u = need('staff');
        $a = own_animal((int)val($in, 'animal_id'), $u['shelter_id']);
        q('DELETE FROM medical_record WHERE animal_id=? AND record_date=?', [$a['animal_id'], val($in, 'record_date')]);
        out(['ok' => true]);

    /* ---------- manager: create staff account ---------- */
    case 'staff_create':
        $u = need('staff');
        if ($u['job_title'] !== 'Manager') fail('Only a shelter manager can create staff accounts', 403);
        $pw = val($in, 'password');
        if (strlen($pw) < 8) fail('Password must be at least 8 characters');
        db()->beginTransaction();
        $id = q('INSERT INTO person (name,email,phone,password_hash) VALUES (?,?,?,?) RETURNING person_id',
            [val($in, 'name'), strtolower(val($in, 'email')), val($in, 'phone', false), password_hash($pw, PASSWORD_BCRYPT)])->fetchColumn();
        q('INSERT INTO staff (person_id,shelter_id,job_title,hire_date) VALUES (?,?,?,?)',
            [$id, $u['shelter_id'], val($in, 'job_title'), val($in, 'hire_date', false) ?: date('Y-m-d')]);
        db()->commit();
        out(['person_id' => $id]);

    case 'staff_list':
        $u = need('staff');
        out(q('SELECT p.person_id,p.name,p.email,s.job_title,s.hire_date FROM staff s JOIN person p ON p.person_id=s.person_id
               WHERE s.shelter_id=? ORDER BY p.name', [$u['shelter_id']])->fetchAll());

    /* ---------- reports ---------- */
    case 'reports':
        need('staff');
        out([
          'per_shelter' => q("SELECT s.name AS shelter, COUNT(a.animal_id) AS total,
              COUNT(a.animal_id) FILTER (WHERE a.status='Available') AS available,
              COUNT(a.animal_id) FILTER (WHERE a.status='Reserved') AS reserved,
              COUNT(a.animal_id) FILTER (WHERE a.status='Adopted') AS adopted,
              COUNT(a.animal_id) FILTER (WHERE a.status='Medical Hold') AS medical_hold
              FROM shelter s LEFT JOIN animal a ON a.shelter_id=s.shelter_id GROUP BY s.shelter_id, s.name ORDER BY s.name")->fetchAll(),
          'by_month' => q("SELECT to_char(adoption_date,'YYYY-MM') AS month, COUNT(*) AS adoptions, SUM(fee) AS total_fees
              FROM animal WHERE status='Adopted' GROUP BY 1 ORDER BY 1")->fetchAll(),
          'avg_days' => q("SELECT s.name AS shelter, COUNT(*) AS adoptions, ROUND(AVG(a.adoption_date - a.intake_date),1) AS avg_days_to_adoption
              FROM animal a JOIN shelter s ON s.shelter_id=a.shelter_id WHERE a.status='Adopted' GROUP BY s.name ORDER BY s.name")->fetchAll(),
          'pending' => q("SELECT s.name AS shelter, a.name AS animal, COUNT(*) AS pending_applications
              FROM application ap JOIN animal a ON a.animal_id=ap.animal_id JOIN shelter s ON s.shelter_id=a.shelter_id
              WHERE ap.app_status='Pending' GROUP BY s.name, a.name ORDER BY pending_applications DESC, s.name, a.name")->fetchAll(),
        ]);

    default: fail('Unknown action', 404);
    }
} catch (PDOException $e) {
    if (db()->inTransaction()) db()->rollBack();
    $m = $e->getMessage();
    $map = ['uq_person_email' => 'That email is already registered', 'pk_application' => 'You already have an application for this animal',
            'pk_medical_record' => 'This animal already has a record for that date', 'uq_shelter_name' => 'Shelter name already exists',
            'ck_animal_age' => 'Age must be 0 or greater', 'ck_animal_adoption_dates' => 'Adoption date cannot be before the intake date',
            'ck_animal_fee' => 'Fee cannot be negative', 'ck_adopter_housing' => 'Invalid housing type'];
    foreach ($map as $k => $v) if (strpos($m, $k) !== false) fail($v, 409);
    if (preg_match('/ERROR:\s+(.*?)(\n|$)/', $m, $x)) fail($x[1], 409); // trigger messages (RAISE EXCEPTION)
    fail('Database error', 500);
}
