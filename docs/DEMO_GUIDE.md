# Demo video script (max 10 min, all four members narrate) and screenshot checklist

Record at 1080p, browser zoom 100%, with pgAdmin open in a second window for the "show the database" moments.
Run `db/pawpal_full_dump.sql` fresh before recording so the data matches this script.
Suggested split: Talall (intro, browse, apply), Naif (staff animals CRUD), Mohammed (applications, adoption, triggers), Omar (medical, reports, team, wrap-up).

| Time | Who | Do | Say |
|---|---|---|---|
| 0:00-0:45 | Talall | Show the Browse page | Introduce PawPal and the problem (spreadsheets, email, paper). Mention PHP + PostgreSQL + JS. Quickly show pgAdmin with the 7 tables. |
| 0:45-1:30 | Talall | Filter: Dog, max age 5, search. Open Max's profile | Query with filters: joins animal and shelter, only Available shown to the public. |
| 1:30-2:30 | Talall | Register a new adopter (Grace Lee), then log in | INSERT into person + adopter in one transaction; deferred trigger enforces "every person has a role". Password stored as a bcrypt hash (show the row in pgAdmin). |
| 2:30-3:30 | Talall | Apply to Max. Open My Applications. Try applying again | INSERT into application, status Pending. Duplicate blocked by the composite primary key. |
| 3:30-4:30 | Naif | Log out. Log in as sarah.mitchell@pawpal.org (Staff). Manage Animals page | Staff only see their shelter's animals. Show status filter. |
| 4:30-5:30 | Naif | Add animal; Edit it (change age/status); Delete it | INSERT / UPDATE / DELETE on animal. Try age -2 to show the CHECK constraint message. |
| 5:30-7:00 | Mohammed | Applications page: approve one applicant for Max | UPDATE fires trigger: Max becomes Reserved, other Pending applicants auto-Rejected (show filter "Rejected"). |
| 7:00-7:40 | Mohammed | Manage Animals, Record adoption for Max (fee 120) | UPDATE of animal, BEFORE trigger checks the Approved application. Show the adopted row in pgAdmin. |
| 7:40-8:10 | Mohammed | As adopter Lucas apply to Buddy (Adopted) | Trigger error: animal is not Available. |
| 8:10-9:00 | Omar | Medical button: add, edit, delete a record. Add the same date twice | Weak entity: composite key (animal_id, record_date); duplicate date rejected. |
| 9:00-9:40 | Omar | Reports page | Four reports: GROUP BY with FILTER, monthly adoptions, AVG days, pending applications. |
| 9:40-10:00 | Omar | Team page as manager (james.carter@pawpal.org) | Manager creates a staff account. Wrap up. |

## Screenshot checklist (for the manual, section 6)
1. Browse page with filters applied (Dog, max age 5)
2. Animal profile dialog
3. Register form, then the new row in pgAdmin (INSERT)
4. My Applications after applying (INSERT) and the duplicate-application error toast
5. Staff Manage Animals page
6. Add animal dialog and the negative-age error toast (INSERT + CHECK)
7. Edit animal dialog (UPDATE)
8. Delete confirmation and the table afterwards (DELETE)
9. Applications page before and after approving (trigger rejects the others)
10. Record adoption dialog and the Adopted row
11. Apply-to-Adopted-animal error toast (trigger rule)
12. Medical records dialog
13. Reports page
14. Team page (manager)
