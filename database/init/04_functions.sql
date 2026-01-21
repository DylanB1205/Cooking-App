-- - - - - - - - - - - - - - - - -
-- FUNCTIONS
-- - - - - - - - - - - - - - - - -

-- 
-- Get Count of All Database Users 
-- 
CREATE OR REPLACE FUNCTION COOKSCHEMA.total_users_count()
RETURNS INTEGER AS $$
    SELECT COUNT(*) 
    FROM Users;
$$ LANGUAGE SQL;
-- 
-- Get Count of All Database Recipes
-- 
CREATE OR REPLACE FUNCTION COOKSCHEMA.total_recipes_count()
RETURNS INTEGER AS $$
    SELECT COUNT(*) 
    FROM Recipes;
$$ LANGUAGE SQL;
-- 
-- Get Count of All Database Ingredients
-- 
CREATE OR REPLACE FUNCTION COOKSCHEMA.total_ingredients_count()
RETURNS INTEGER AS $$
    SELECT COUNT(*) 
    FROM Ingredients;
$$ LANGUAGE SQL;
-- 
-- Get Count of All Recipes by the Specified User
-- 
CREATE OR REPLACE FUNCTION COOKSCHEMA.user_recipes_count(@param_user_id UUID)
RETURNS INTEGER AS $$
    SELECT COUNT(*) 
    FROM Recipes
    WHERE Recipes.user_id = @param_user_id;
$$ LANGUAGE SQL;
-- 
-- Get Count of All Ratings for the Specified Recipe
--
CREATE OR REPLACE FUNCTION COOKSCHEMA.recipe_ratings_count(@param_recipe_id UUID)
RETURNS INTEGER AS $$
    SELECT COUNT(*) 
    FROM Ratings
    WHERE Ratings.recipe_id = @param_recipe_id;
$$ LANGUAGE SQL;
-- 
-- Get Count of All Comments for the Specified Recipe
--
CREATE OR REPLACE FUNCTION COOKSCHEMA.recipe_comments_count(@param_recipe_id UUID)
RETURNS INTEGER AS $$
    SELECT COUNT(*) 
    FROM Comments
    WHERE Comments.recipe_id = @param_recipe_id;
$$ LANGUAGE SQL;
-- 
-- 
--