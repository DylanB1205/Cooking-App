-- -- - - - - - - - - - - - - - - - -
-- -- ROLES
-- -- - - - - - - - - - - - - - - - -

-- -- 
-- -- Dev Roles
-- -- 
-- CREATE ROLE dev_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA COOKSCHEMA TO dev_role;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA COOKSCHEMA GRANT SELECT ON TABLES TO dev_role;

-- -- 
-- -- Admin Roles
-- -- 

-- CREATE ROLE admin_role;

-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Users TO admin_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Ingredients TO admin_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Categories TO admin_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.CategoriesIngredients TO admin_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Stores TO admin_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.StoresIngredients TO admin_role;


-- -- 
-- -- User Roles
-- -- 
-- CREATE ROLE user_role;

-- GRANT SELECT, INSERT, UPDATE ON COOKSCHEMA.Pantries TO user_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.PantriesIngredients TO user_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Recipes TO user_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.RecipesIngredients TO user_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.RecipeSteps TO user_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Comments TO user_role;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON COOKSCHEMA.Ratings TO user_role;