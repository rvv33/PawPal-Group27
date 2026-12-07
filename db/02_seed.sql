-- PawPal seed data (synthetic). Demo password for EVERY account: password123
BEGIN;
INSERT INTO shelter (shelter_id, name, address, phone) VALUES
 (1,'Tempe Animal Haven','1200 S Rural Rd, Tempe, AZ 85281','480-555-0100'),
 (2,'Phoenix Paws Rescue','845 E Roosevelt St, Phoenix, AZ 85006','602-555-0142'),
 (3,'Mesa Second Chance Shelter','320 W Main St, Mesa, AZ 85201','480-555-0177');
INSERT INTO person (person_id, name, email, phone, password_hash) VALUES
 (1,'Sarah Mitchell','sarah.mitchell@pawpal.org','480-555-0111','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (2,'James Carter','james.carter@pawpal.org','480-555-0112','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (3,'Linda Nguyen','linda.nguyen@pawpal.org','480-555-0113','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (4,'Raj Patel','raj.patel@pawpal.org','602-555-0121','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (5,'Maria Lopez','maria.lopez@pawpal.org','602-555-0122','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (6,'Tom Becker','tom.becker@pawpal.org','602-555-0123','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (7,'Aisha Khan','aisha.khan@pawpal.org','480-555-0131','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (8,'Kevin O''Brien','kevin.obrien@pawpal.org','480-555-0132','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (9,'Emily Johnson','emily.johnson@example.com','480-555-0201','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (10,'Daniel Smith','daniel.smith@example.com','602-555-0202','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (11,'Olivia Brown','olivia.brown@example.com','480-555-0203','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (12,'Noah Davis','noah.davis@example.com','623-555-0204','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (13,'Sophia Wilson','sophia.wilson@example.com','602-555-0205','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (14,'Liam Garcia','liam.garcia@example.com','480-555-0206','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (15,'Ava Martinez','ava.martinez@example.com','602-555-0207','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (16,'Ethan Anderson','ethan.anderson@example.com','480-555-0208','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (17,'Mia Thomas','mia.thomas@example.com','623-555-0209','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6'),
 (18,'Lucas Moore','lucas.moore@example.com','480-555-0210','$2y$10$UvZpqsg7BD5AQsFS2v02keKRj2guPVLNena5l/MmszCdfhbAuqIA6');
INSERT INTO staff (person_id, shelter_id, job_title, hire_date) VALUES
 (1,1,'Veterinarian','2019-03-04'),(2,1,'Manager','2017-06-12'),(3,1,'Coordinator','2021-09-20'),
 (4,2,'Veterinarian','2020-01-13'),(5,2,'Manager','2016-05-02'),(6,2,'Coordinator','2022-07-18'),
 (7,3,'Manager','2018-11-05'),(8,3,'Veterinarian','2023-02-27');
INSERT INTO adopter (person_id, housing_type, has_other_pets) VALUES
 (8,'House',TRUE),(9,'House',TRUE),(10,'Apartment',FALSE),(11,'House',TRUE),(12,'Apartment',FALSE),
 (13,'House',FALSE),(14,'Other',FALSE),(15,'House',TRUE),(16,'Apartment',TRUE),(17,'House',FALSE),(18,'Apartment',FALSE);
COMMIT;

INSERT INTO animal (animal_id, name, species, breed, age, sex, intake_date, shelter_id, status) VALUES
 (1,'Buddy','Dog','Labrador Retriever',3,'Male','2026-01-15',1,'Available'),
 (2,'Luna','Cat','Domestic Shorthair',2,'Female','2026-02-03',1,'Available'),
 (3,'Max','Dog','German Shepherd',5,'Male','2026-06-20',1,'Available'),
 (4,'Bella','Dog','Beagle',1,'Female','2026-08-05',1,'Available'),
 (5,'Oliver','Cat','Maine Coon',4,'Male','2026-07-14',1,'Available'),
 (6,'Daisy','Dog','Border Collie',2,'Female','2026-09-01',1,'Medical Hold'),
 (7,'Thumper','Rabbit','Holland Lop',1,'Male','2026-09-18',1,'Available'),
 (8,'Coco','Dog','Poodle Mix',6,'Female','2026-03-12',1,'Available'),
 (9,'Charlie','Dog','Golden Retriever',4,'Male','2026-02-10',2,'Available'),
 (10,'Milo','Cat','Siamese',3,'Male','2026-04-08',2,'Available'),
 (11,'Lucy','Dog','Pit Bull Mix',2,'Female','2026-07-01',2,'Available'),
 (12,'Nala','Cat','Bengal',1,'Female','2026-08-22',2,'Available'),
 (13,'Rocky','Dog','Boxer',7,'Male','2026-05-17',2,'Available'),
 (14,'Pepper','Cat','Domestic Longhair',5,'Female','2026-09-10',2,'Available'),
 (15,'Zeus','Dog','Siberian Husky',3,'Male','2026-10-02',2,'Medical Hold'),
 (16,'Biscuit','Rabbit','Mini Rex',2,'Female','2026-06-05',2,'Available'),
 (17,'Sadie','Dog','Dachshund',8,'Female','2026-01-28',3,'Available'),
 (18,'Simba','Cat','Orange Tabby',1,'Male','2026-05-30',3,'Available'),
 (19,'Rex','Dog','Rottweiler',4,'Male','2026-08-14',3,'Available'),
 (20,'Willow','Cat','Ragdoll',2,'Female','2026-09-25',3,'Available'),
 (21,'Ginger','Dog','Corgi',3,'Female','2026-10-10',3,'Available'),
 (22,'Hazel','Dog','Mixed Breed',0,'Female','2026-10-20',3,'Medical Hold'),
 (23,'Teddy','Dog','Shih Tzu',5,'Male','2026-06-11',3,'Available'),
 (24,'Mochi','Cat','Scottish Fold',2,'Female','2026-07-27',3,'Available');

INSERT INTO medical_record (animal_id, record_date, vet_name, treatment, notes) VALUES
 (1,'2026-01-16','Dr. Sarah Mitchell','Intake exam and rabies vaccine','Healthy, 68 lb'),
 (1,'2026-02-12','Dr. Sarah Mitchell','DHPP booster','No reaction'),
 (2,'2026-02-04','Dr. Sarah Mitchell','FVRCP vaccine and flea treatment','Healthy'),
 (2,'2026-03-01','Dr. Sarah Mitchell','Spay surgery','Recovered well'),
 (3,'2026-06-21','Dr. Sarah Mitchell','Intake exam and heartworm test','Negative'),
 (3,'2026-07-05','Dr. Sarah Mitchell','Dental cleaning','Mild tartar'),
 (4,'2026-08-06','Dr. Sarah Mitchell','Intake exam and DHPP vaccine','Healthy puppy'),
 (5,'2026-07-15','Dr. Sarah Mitchell','FVRCP vaccine','Healthy'),
 (6,'2026-09-02','Dr. Sarah Mitchell','Leg X-ray','Suspected hairline fracture; kennel rest'),
 (6,'2026-09-16','Dr. Sarah Mitchell','Follow-up exam','Healing; keep on Medical Hold'),
 (7,'2026-09-19','Dr. Sarah Mitchell','Intake exam and nail trim','Healthy'),
 (8,'2026-03-13','Dr. Sarah Mitchell','Dental extraction','Two teeth removed'),
 (9,'2026-02-11','Dr. Raj Patel','Intake exam and rabies vaccine','Healthy'),
 (10,'2026-04-09','Dr. Raj Patel','Neuter surgery','No complications'),
 (11,'2026-07-02','Dr. Raj Patel','Intake exam and DHPP vaccine','Healthy'),
 (12,'2026-08-23','Dr. Raj Patel','Deworming treatment','Healthy'),
 (13,'2026-05-18','Dr. Raj Patel','Joint supplement prescribed','Mild arthritis'),
 (14,'2026-09-11','Dr. Raj Patel','FVRCP vaccine','Healthy'),
 (15,'2026-10-03','Dr. Raj Patel','Skin infection treatment','Antibiotics for 10 days'),
 (15,'2026-10-17','Dr. Raj Patel','Follow-up exam','Improving; still on Medical Hold'),
 (16,'2026-06-06','Dr. Raj Patel','Intake exam','Healthy'),
 (17,'2026-01-29','Dr. Kevin O''Brien','Intake exam and dental cleaning','Senior dog; monitor weight'),
 (18,'2026-05-31','Dr. Kevin O''Brien','FVRCP vaccine and neuter surgery','Recovered well'),
 (19,'2026-08-15','Dr. Kevin O''Brien','Rabies vaccine','Healthy'),
 (19,'2026-08-30','Dr. Kevin O''Brien','Behavior assessment','Calm with people; needs leash training'),
 (20,'2026-09-26','Dr. Kevin O''Brien','Intake exam and FVRCP vaccine','Healthy'),
 (21,'2026-10-11','Dr. Kevin O''Brien','Intake exam and DHPP vaccine','Healthy'),
 (22,'2026-10-21','Dr. Kevin O''Brien','Parvovirus test','Lab result pending; isolated'),
 (22,'2026-10-24','Dr. Kevin O''Brien','Parvovirus test result','Negative; DHPP series started'),
 (23,'2026-06-12','Dr. Kevin O''Brien','Intake exam','Healthy'),
 (24,'2026-07-28','Dr. Kevin O''Brien','Spay surgery','Recovered well');

INSERT INTO application (adopter_id, animal_id, application_date) VALUES
 (9,1,'2026-02-25'),(10,1,'2026-02-27'),(10,2,'2026-03-20'),(12,8,'2026-04-25'),(11,8,'2026-05-02'),
 (13,9,'2026-03-10'),(14,10,'2026-05-28'),(9,16,'2026-07-01'),(15,17,'2026-02-10'),(16,18,'2026-07-20'),
 (8,23,'2026-08-20'),(11,5,'2026-10-05'),(12,5,'2026-10-08'),(15,14,'2026-10-12'),(16,14,'2026-10-15'),
 (10,3,'2026-10-20'),(13,3,'2026-10-22'),(14,4,'2026-10-18'),(17,4,'2026-10-25'),(18,11,'2026-10-21'),
 (9,13,'2026-10-23'),(11,19,'2026-10-27'),(12,19,'2026-10-28'),(18,7,'2026-10-15'),(17,12,'2026-10-26'),
 (16,20,'2026-10-29'),(13,21,'2026-10-30');

UPDATE application SET app_status='Rejected'  WHERE adopter_id=18 AND animal_id=7;
UPDATE application SET app_status='Withdrawn' WHERE adopter_id=12 AND animal_id=19;
UPDATE application SET app_status='Approved' WHERE adopter_id=9  AND animal_id=1;
UPDATE application SET app_status='Approved' WHERE adopter_id=10 AND animal_id=2;
UPDATE application SET app_status='Approved' WHERE adopter_id=12 AND animal_id=8;
UPDATE application SET app_status='Approved' WHERE adopter_id=13 AND animal_id=9;
UPDATE application SET app_status='Approved' WHERE adopter_id=14 AND animal_id=10;
UPDATE application SET app_status='Approved' WHERE adopter_id=9  AND animal_id=16;
UPDATE application SET app_status='Approved' WHERE adopter_id=15 AND animal_id=17;
UPDATE application SET app_status='Approved' WHERE adopter_id=16 AND animal_id=18;
UPDATE application SET app_status='Approved' WHERE adopter_id=8  AND animal_id=23;
UPDATE application SET app_status='Approved' WHERE adopter_id=11 AND animal_id=5;
UPDATE application SET app_status='Approved' WHERE adopter_id=15 AND animal_id=14;

UPDATE animal SET status='Adopted', adopter_id=9,  adoption_date='2026-03-10', fee=150.00 WHERE animal_id=1;
UPDATE animal SET status='Adopted', adopter_id=10, adoption_date='2026-04-02', fee=75.00  WHERE animal_id=2;
UPDATE animal SET status='Adopted', adopter_id=12, adoption_date='2026-05-20', fee=120.00 WHERE animal_id=8;
UPDATE animal SET status='Adopted', adopter_id=13, adoption_date='2026-03-28', fee=175.00 WHERE animal_id=9;
UPDATE animal SET status='Adopted', adopter_id=14, adoption_date='2026-06-15', fee=90.00  WHERE animal_id=10;
UPDATE animal SET status='Adopted', adopter_id=9,  adoption_date='2026-07-19', fee=40.00  WHERE animal_id=16;
UPDATE animal SET status='Adopted', adopter_id=15, adoption_date='2026-02-25', fee=100.00 WHERE animal_id=17;
UPDATE animal SET status='Adopted', adopter_id=16, adoption_date='2026-08-12', fee=75.00  WHERE animal_id=18;
UPDATE animal SET status='Adopted', adopter_id=8,  adoption_date='2026-09-05', fee=110.00 WHERE animal_id=23;

SELECT setval(pg_get_serial_sequence('person','person_id'),(SELECT MAX(person_id) FROM person));
SELECT setval(pg_get_serial_sequence('shelter','shelter_id'),(SELECT MAX(shelter_id) FROM shelter));
SELECT setval(pg_get_serial_sequence('animal','animal_id'),(SELECT MAX(animal_id) FROM animal));
