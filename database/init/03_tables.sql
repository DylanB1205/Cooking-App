-- - - - - - - - - - - - - - - - -
-- TABLES
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- USERS + ADMINS
-- 
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_name VARCHAR(8) NOT NULL,
    -- Password Hash for User
    user_password VARCHAR(60) NOT NULL, 
    -- Enumerator: 'app_user' 'app_sys_admin' 'app_gro_admin'
    user_type VARCHAR(14) NOT NULL DEFAULT 'app_user',
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    -- Check in program for 3 attempts, wipe to 0 when successful
    incorrect_attempts INT NOT NULL DEFAULT 0,
    last_incorrect_attempt_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- INGREDIENTS + STORES
-- 
CREATE TABLE stores (
    store_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    store_name VARCHAR(25) NOT NULL,
    store_img IMG_PATH,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ingredients (
    ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ingredient_name TEXT NOT NULL,
    ingredient_img IMG_PATH,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE categories (
    category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    category_name CATEGORY_NAME NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE categoriesingredients (
    category_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES Categories (category_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE storesingredients (
    store_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES Stores (store_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    count UINT NOT NULL,
    -- store_name STORE_NAME NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- PANTRIES
-- 
CREATE TABLE pantries (
    pantry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE usersingredients (
    user_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users (user_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    store_id UUID REFERENCES Stores (store_id),
    count UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- RECIPES
-- 
CREATE TABLE recipes (
    recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    recipe_name VARCHAR(25) NOT NULL,
    recipe_img IMG_PATH,
    num_steps UINT NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);
-- When a user saves another user's recipe, save it here
CREATE TABLE userssavedrecipes (
    user_saved_recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    saved_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE recipesingredients (
    recipe_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    count UINT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ratings (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    rating_value RATING NOT NULL,
    last_updated TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    comment_text TEXT NOT NULL,
    last_edited_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE commentEdits (
    comment_edit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id UUID REFERENCES Comments (comment_id),
    user_id UUID REFERENCES Users (user_id),
    edited_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE recipeSteps (
    step_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES Recipes (recipe_id),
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