-- - - - - - - - - - - - - - - - -
-- TABLES
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- USERS + ADMINS
-- 
CREATE TABLE authschema.Users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_name USER_NAME NOT NULL,
    -- Password Hash for User
    user_password PASSWORD_HASH NOT NULL, 
    -- Enumerator: 'app_user' 'app_sys_admin' 'app_gro_admin'
    user_type USER_TYPE NOT NULL DEFAULT 'app_user',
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
CREATE TABLE cookschema.Stores (
    store_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    store_name VARCHAR(25) NOT NULL,
    store_img IMG_PATH,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.Ingredients (
    ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES cookschema.Stores (store_id),
    ingredient_name TEXT NOT NULL,
    ingredient_img IMG_PATH,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.Categories (
    category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    category_name CATEGORY_NAME NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.CategoriesIngredients (
    category_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES cookschema.Categories (category_id),
    ingredient_id UUID REFERENCES cookschema.Ingredients (ingredient_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.StoresIngredients (
    store_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES cookschema.Stores (store_id),
    ingredient_id UUID REFERENCES cookschema.Ingredients (ingredient_id),
    store_name STORE_NAME NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- PANTRIES
-- 
CREATE TABLE cookschema.Pantries (
    pantry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.PantriesIngredients (
    pantry_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pantry_id UUID REFERENCES cookschema.Pantries (pantry_id),
    ingredient_id UUID REFERENCES cookschema.Ingredients (ingredient_id),
    count UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- RECIPES
-- 
CREATE TABLE cookschema.Recipes (
    recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    recipe_name VARCHAR(25) NOT NULL,
    recipe_img IMG_PATH NOT NULL,
    num_steps UINT NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
-- When a user saves another user's recipe, save it here
CREATE TABLE authschema.UsersSavedRecipes (
    user_saved_recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    recipe_id UUID REFERENCES cookschema.Recipes (recipe_id),
    saved_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.RecipesIngredients (
    recipe_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES cookschema.Recipes (recipe_id),
    ingredient_id UUID REFERENCES cookschema.Ingredients (ingredient_id),
    count UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.Ratings (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    recipe_id UUID REFERENCES cookschema.Recipes (recipe_id),
    rating_value RATING NOT NULL,
    last_updated TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.Comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES authschema.Users (user_id),
    recipe_id UUID REFERENCES cookschema.Recipes (recipe_id),
    comment_text TEXT NOT NULL,
    last_edited_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE cookschema.CommentEdits (
    comment_edit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID REFERENCES cookschema.Comments (comment_id),
    user_id UUID REFERENCES authschema.Users (user_id),
    edited_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cookschema.RecipeSteps (
    step_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES cookschema.Recipes (recipe_id),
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