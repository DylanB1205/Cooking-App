-- 
-- Hash String for Table IDs, SHA256 Format, 64 Char Length
-- 
CREATE DOMAIN ID_HASH AS VARCHAR(64) NOT NULL;

-- 
-- Hash String for Table IDs, SHA256 Format, 64 Char Length
-- 
CREATE DOMAIN PASSWORD_HASH AS VARCHAR(64) NOT NULL;

-- 
-- Username string
-- 
CREATE DOMAIN USER_NAME AS VARCHAR(25) NOT NULL;

-- 
-- Unsigned, Positive Integer
-- 
CREATE DOMAIN UINT AS INT NOT NULL DEFAULT 0 CHECK (VALUE >= 0);

-- 
-- Rating Value 0-5 stars
-- 
CREATE DOMAIN RATING AS INT NOT NULL DEFAULT 3 CHECK (VALUE >= 0 AND VALUE <= 5);

-- 
-- 
-- 