-- Sample student records for testing email/password authentication
-- Run these INSERT statements in your Supabase SQL editor

-- Insert sample students with email and password
INSERT INTO "Students" (id, name, email, password, gender, attendance_pct, marks_pct) 
VALUES 
  (gen_random_uuid(), 'Aisha Singh', 'aisha@example.com', '1234', 'Female', 85.5, 90.0),
  (gen_random_uuid(), 'Rahul Kumar', 'rahul@example.com', '1234', 'Male', 78.2, 85.5),
  (gen_random_uuid(), 'Priya Sharma', 'priya@example.com', '1234', 'Female', 92.1, 88.7),
  (gen_random_uuid(), 'Arjun Patel', 'arjun@example.com', '1234', 'Male', 81.3, 79.2),
  (gen_random_uuid(), 'Sneha Reddy', 'sneha@example.com', '1234', 'Female', 89.6, 93.4);

-- Verify the inserted records
SELECT id, name, email, gender, attendance_pct, marks_pct 
FROM "Students" 
ORDER BY name;

-- Test login query example:
-- SELECT * FROM "Students" 
-- WHERE email = 'aisha@example.com' AND password = '1234';