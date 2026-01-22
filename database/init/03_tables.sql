-- - - - - - - - - - - - - - - - -
-- TABLES
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- USERS + ADMINS
-- 
CREATE TABLE COOKSCHEMA.Users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_name USER_NAME NOT NULL,
    -- Password Hash for User
    user_password PASSWORD_HASH NOT NULL, 
    -- Enumerator: 'user' 'system_admin' 'grocery_admin'
    user_type USER_TYPE NOT NULL DEFAULT 'user',
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    -- Check in program for 3 attempts, wipe to 0 when successful
    incorrect_attempts UINT NOT NULL DEFAULT 0,
    last_incorrect_attempt_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- INGREDIENTS + STORES
-- 
CREATE TABLE COOKSCHEMA.Stores (
    store_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grocery_admin_id REFERENCES COOKSCHEMA.GroceryAdmins (grocery_admin_id),
    store_name VARCHAR(25) NOT NULL,
    store_img IMG_PATH,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Ingredients (
    ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES COOKSCHEMA.Stores (store_id),
    ingredient_name TEXT NOT NULL,
    ingredient_img IMG_PATH,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Categories (
    category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    category_name CATEGORY_NAME NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.CategoriesIngredients (
    category_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES COOKSCHEMA.Categories (category_id),
    ingredient_id UUID REFERENCES COOKSCHEMA.Ingredients (ingredient_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.StoresIngredients (
    store_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES COOKSCHEMA.Stores (store_id),
    ingredient_id UUID REFERENCES COOKSCHEMA.Ingredients (ingredient_id),
    store_name STORE_NAME NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- PANTRIES
-- 
CREATE TABLE COOKSCHEMA.Pantries (
    pantry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.PantriesIngredients (
    pantry_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pantry_id UUID REFERENCES COOKSCHEMA.Pantries (pantry_id),
    ingredient_id UUID REFERENCES COOKSCHEMA.Ingredients (ingredient_id),
    count UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- RECIPES
-- 
CREATE TABLE COOKSCHEMA.Recipes (
    recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    recipe_name VARCHAR(25) NOT NULL,
    recipe_img IMG_PATH NOT NULL,
    num_steps UINT NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
-- When a user saves another user's recipe, save it here
CREATE TABLE COOKSCHEMA.UsersSavedRecipes (
    user_saved_recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    recipe_id UUID REFERENCES COOKSCHEMA.Recipes (recipe_id),
    saved_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.RecipesIngredients (
    recipe_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES COOKSCHEMA.Recipes (recipe_id),
    ingredient_id UUID REFERENCES COOKSCHEMA.Ingredients (ingredient_id),
    count UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Ratings (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    recipe_id UUID REFERENCES COOKSCHEMA.Recipes (recipe_id),
    rating_value RATING NOT NULL,
    last_updated TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    recipe_id UUID REFERENCES COOKSCHEMA.Recipes (recipe_id),
    comment_text TEXT NOT NULL,
    last_edited_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE COOKSCHEMA.CommentEdits (
    comment_edit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID REFERENCES COOKSCHEMA.Comments (comment_id),
    user_id UUID REFERENCES COOKSCHEMA.Users (user_id),
    edited_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.RecipeSteps (
    step_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES COOKSCHEMA.Recipes (recipe_id),
    step_desc TEXT NOT NULL,
    step_num UINT NOT NULL DEFAULT 1,
    -- For steps with integrated timer
    has_timer BOOLEAN NOT NULL DEFAULT FALSE,
    timer_mins UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
-- 
-- 
-- - - - - - - - - - - - - - - - -