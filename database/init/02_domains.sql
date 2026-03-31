-- 
-- Hash String for Table IDs, SHA256 Format, 64 Char Length
-- 
CREATE DOMAIN ID_HASH AS VARCHAR(64) NOT NULL;

-- 
-- Hash String for Passwords, SHA256 Format, 64 Char Length
-- 
CREATE DOMAIN PASSWORD_HASH AS VARCHAR(60) NOT NULL;

-- 
-- Password String, length 12, 1 special, 1 num, 1 lower, 1 upper
-- 
-- Regex credit: https://stackoverflow.com/questions/19605150/regex-for-password-must-contain-at-least-eight-characters-at-least-one-number-a
--
CREATE DOMAIN PASSWORD_STRING AS VARCHAR(12) NOT NULL CHECK (VALUE ~ '^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$');

-- 
-- Username string, 8 lowercase letters
-- 
-- CREATE DOMAIN USER_NAME AS VARCHAR(8) NOT NULL CHECK (VALUE ~ '^[a-z]{8}$');

-- 
-- Unsigned, Positive Integer
-- 
CREATE DOMAIN UINT AS INT NOT NULL DEFAULT 0 CHECK (VALUE >= 0);

-- 
-- Rating Value 0-5 stars
-- 
CREATE DOMAIN RATING AS INT NOT NULL DEFAULT 3 CHECK (VALUE >= 0 AND VALUE <= 5);

-- 
-- Enumerator of User Types
-- 
CREATE TYPE USER_TYPE AS ENUM ('app_user', 'app_sys_admin', 'app_gro_admin');

-- 
-- Store Name String
-- 
CREATE DOMAIN STORE_NAME AS VARCHAR(25) NOT NULL;

-- 
-- Store Name String
-- 
CREATE DOMAIN RECIPE_NAME AS VARCHAR(50) NOT NULL;

-- 
-- Category Name String
-- 
CREATE DOMAIN CATEGORY_NAME AS VARCHAR(50) NOT NULL;

-- 
-- Category Name String
-- 
CREATE DOMAIN CATEGORY_UNIT AS VARCHAR(50) NOT NULL;

-- 
-- Img Path String
-- 
CREATE DOMAIN IMG_PATH AS VARCHAR(250);