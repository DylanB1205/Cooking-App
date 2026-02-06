-- -- - - - - - - - - - - - - - - - -
-- -- ROLES
-- -- - - - - - - - - - - - - - - - -

-- 
-- app_user
-- 
create role app_user nologin;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO app_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO app_user;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT ON TABLES TO app_user;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT EXECUTE ON FUNCTIONS TO app_user;
-- 
-- app_sys_admin
-- 
create role app_sys_admin nologin;
-- 
-- app_gro_admin
-- 
create role app_gro_admin nologin;


-- 
-- 
-- 

-- 
-- authenticator
-- 
create role authenticator noinherit login password 'mysecretpassword';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticator;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticator;
GRANT INSERT ON ALL TABLES IN SCHEMA public TO authenticator;
GRANT UPDATE ON ALL TABLES IN SCHEMA public TO authenticator;
GRANT DELETE ON ALL TABLES IN SCHEMA public TO authenticator;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT ON TABLES TO authenticator;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT EXECUTE ON FUNCTIONS TO authenticator;

GRANT app_user TO authenticator;