-- - - - - - - - - - - - - - - - -
-- EXTENSIONS
-- - - - - - - - - - - - - - - - -
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- - - - - - - - - - - - - - - - -
-- SCHEMAS
-- - - - - - - - - - - - - - - - -
CREATE SCHEMA COOKSCHEMA;

-- - - - - - - - - - - - - - - - -
-- TABLES
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- USERS
-- 
CREATE TABLE COOKSCHEMA.Users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_name VARCHAR(25) NOT NULL,
    user_password TEXT NOT NULL,
    is_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- INGREDIENTS
-- 
CREATE TABLE COOKSCHEMA.Ingredients (
    ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES Stores (store_id),
    ingredient_name TEXT NOT NULL,
    ingredient_img TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Categories (
    category_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_name VARCHAR(25) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.CategoriesIngredients (
    category_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES Categories (category_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- STORES
-- 
CREATE TABLE COOKSCHEMA.Stores (
    store_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_name VARCHAR(25) NOT NULL;
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE COOKSCHEMA.StoresIngredients (
    store_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID REFERENCES Stores (store_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    store_name VARCHAR(25) NOT NULL;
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
    user_id UUID REFERENCES Users (user_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.PantriesIngredients (
    pantry_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pantry_id UUID REFERENCES Pantries (pantry_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    count INT NOT NULL DEFAULT 0 CHECK (count >= 0),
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
    user_id UUID REFERENCES Users (user_id),
    recipe_name VARCHAR(25) NOT NULL,
    recipe_img TEXT NOT NULL,
    num_steps INT NOT NULL DEFAULT 0 CHECK (num_steps >= 0),
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.RecipesIngredients (
    recipe_ingredient_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    ingredient_id UUID REFERENCES Ingredients (ingredient_id),
    count INT NOT NULL DEFAULT 0 CHECK (count >= 0),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Ratings (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    rating_value INT NOT NULL DEFAULT 3 CHECK (5 >= rating_value >= 0),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.Comments (
    comment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES Users (user_id),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE COOKSCHEMA.RecipeSteps (
    step_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID REFERENCES Recipes (recipe_id),
    step_desc TEXT NOT NULL,
    step_num INT NOT NULL DEFAULT 0 CHECK (step_num >= 0),
    has_timer BOOLEAN NOT NULL DEFAULT 0,
    timer_mins INT NOT NULL DEFAULT 0 CHECK (timer_mins >= 0),
    created_at TIMESTAMP DEFAULT NOW()
);
-- 
-- 
-- - - - - - - - - - - - - - - - -

-- - - - - - - - - - - - - - - - -
-- ROLES
-- - - - - - - - - - - - - - - - -

-- 
-- Dev Roles
-- 
CREATE ROLE dev_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO dev_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO dev_role;

-- 
-- Admin Roles
-- 

CREATE ROLE admin_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON Users TO admin_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON Ingredients TO admin_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON Categories TO admin_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON CategoriesIngredients TO admin_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON Stores TO admin_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON StoresIngredients TO admin_role;


-- 
-- User Roles
-- 
CREATE ROLE user_role;

GRANT SELECT, INSERT, UPDATE ON Pantries TO user_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON PantriesIngredients TO user_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON Recipes TO user_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON RecipesIngredients TO user_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON RecipeSteps TO user_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON Comments TO user_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON Ratings TO user_role;