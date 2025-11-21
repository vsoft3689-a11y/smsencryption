-- SQL script to fix the role column constraint
-- Run this in H2 console if needed: http://localhost:8080/h2-console

-- Drop the existing constraint if it exists
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

-- The role column should now accept SENDER, RECEIVER, and ADMIN values
-- Hibernate will recreate the table with the correct enum values on next startup

