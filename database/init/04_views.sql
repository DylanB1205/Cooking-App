-- - - - - - - - - - - - - - - - -
-- VIEWS
-- - - - - - - - - - - - - - - - -

-- 
-- 
-- 
CREATE OR ALTER VIEW COOKSCHEMA.[user_pantry_ingredients] AS
SELECT PantriesIngredients.*, Ingredients.ingredient_name, Ingredients.img, Ingredients
FROM PantriesIngredients
INNER JOIN Pantries ON PantriesIngredients.pantry_id = Pantries.pantry_id
INNER JOIN Users ON Pantries.user_id = Users.user_id
WHERE Pantries.user_id = '12345';
-- 
-- 
-- 
