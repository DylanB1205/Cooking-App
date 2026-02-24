//    recipe_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    // user_id UUID REFERENCES Users (user_id),
    // recipe_name VARCHAR(25) NOT NULL,
    // recipe_img IMG_PATH,
    // num_steps UINT NOT NULL,
    // is_public BOOLEAN NOT NULL DEFAULT FALSE,
    // created_at TIMESTAMP DEFAULT NOW()

export class RecipeItem {
    user_id: number;
    recipe_name: string;
    recipe_img: string;
    num_steps: number;
    is_public: boolean;
    created_at: number;

    constructor(
        user_id: number,
        recipe_name: string,
        recipe_img: string,
        num_steps: number,
        is_public: boolean,
        created_at: number
    ) {
        this.user_id = user_id;
        this.recipe_name = recipe_name;
        this.recipe_img = recipe_img;
        this.num_steps = num_steps;
        this.is_public = is_public;
        this.created_at = created_at;
    }
}

