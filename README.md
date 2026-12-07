# PawPal: Animal Shelter Adoption Management System

CSE 412 Database Management, Project Phase 03, **Group 27**
Talall Alabadi, Naif Almaousherji, Mohammed Alhothaify, Omar A S M Aljabaah

PawPal is a web application where adopters browse animals and apply to adopt, and shelter staff manage
animals, review applications, record adoptions and keep medical records. All business rules are enforced
inside PostgreSQL (constraints and triggers); the PHP layer only maps database errors to friendly messages.

## Stack
HTML / CSS / JavaScript (fetch, no framework) · PHP 8 (PDO, prepared statements) · PostgreSQL 14+ (tested on 16; Phase 2 used 18)

## Project layout
```
config.php            DB connection settings (env vars or edit defaults)
public/index.html     single-page UI          public/app.js    UI logic (fetch calls)
public/style.css      styles                  public/api.php   JSON API (all SQL lives here)
db/01_schema.sql      tables, constraints, indexes, triggers (Phase 2 DDL)
db/02_seed.sql        synthetic sample data (18 people, 24 animals, 31 medical records, 27 applications)
db/pawpal_full_dump.sql   01 + 02 combined, for a one-step import
docs/DEMO_GUIDE.md    video script and screenshot checklist
```

## Setup
**Prerequisites:** PHP 8.x with the `pdo_pgsql` extension, and PostgreSQL.
On Windows, open `php.ini` and uncomment `extension=pdo_pgsql` and `extension=pgsql`
(check with `php -m | findstr pgsql`). On Ubuntu: `sudo apt install php-cli php-pgsql`. On macOS: `brew install php`.

1. **Create the database**
   ```
   psql -U postgres -c "CREATE DATABASE pawpal"
   psql -U postgres -d pawpal -f db/pawpal_full_dump.sql
   ```
   (or in pgAdmin: create a database named `pawpal`, open the Query Tool, and run `01_schema.sql` then `02_seed.sql`).
   The script is re-runnable; it drops and recreates every object.
2. **Set the connection** if your credentials differ from `postgres` / `postgres` on `localhost:5432`:
   edit `config.php`, or set `PAWPAL_DB_HOST`, `PAWPAL_DB_PORT`, `PAWPAL_DB_NAME`, `PAWPAL_DB_USER`, `PAWPAL_DB_PASS`.
3. **Run the app** from the project root:
   ```
   php -S localhost:8000 -t public
   ```
4. Open <http://localhost:8000>. You should see the Browse Animals page with 10 available animals.

## Test accounts (password for every account: `password123`)
| Role | Email | Notes |
|---|---|---|
| Staff, Manager | james.carter@pawpal.org | Tempe Animal Haven; can create staff accounts |
| Staff, Veterinarian | sarah.mitchell@pawpal.org | Tempe Animal Haven |
| Staff, Manager | maria.lopez@pawpal.org | Phoenix Paws Rescue |
| Adopter | lucas.moore@example.com | has no animal 3 application yet |
| Adopter | emily.johnson@example.com | has adopted Buddy |
| Both roles | kevin.obrien@pawpal.org | Mesa shelter vet and an adopter; pick the role at login |

## Features (all backed by real SQL)
| Operation | Where | SQL |
|---|---|---|
| Query | Browse with species / breed / age / shelter filters; reports | JOIN, WHERE, ILIKE, GROUP BY, FILTER, AVG |
| Insert | Register, apply, add animal, add medical record, create staff | INSERT (transactional for person + role) |
| Update | Edit animal, approve/reject, record adoption, withdraw, edit medical record | UPDATE (triggers fire) |
| Delete | Delete animal (cascades to medical records and applications), delete medical record | DELETE ... ON DELETE CASCADE |

Rules enforced by the database, visible in the UI as error messages: applications only for Available animals;
one application per adopter per animal; approving one application reserves the animal and rejects the
other Pending ones; an adoption needs an Approved application; only Pending applications can change status;
every person is an adopter, staff, or both; no negative age or fee.

## Security notes
Passwords are stored with bcrypt (`password_hash`); every query uses PDO prepared statements; staff can only
modify animals of their own shelter; role checks run on the server for every action.
