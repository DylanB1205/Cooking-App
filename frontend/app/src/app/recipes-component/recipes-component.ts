import { Component, OnInit, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { Auth } from '../services/auth';
import { Recipes, Recipe } from '../services/recipes';
import { RecipeViewComponent } from './recipe-view-component/recipe-view-component';
import { RecipeCreateComponent } from './recipe-create-component/recipe-create-component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-recipes-component',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTabsModule,
    MatChipsModule,
    MatMenuModule,
    RecipeCreateComponent
  ],
  templateUrl: './recipes-component.html',
  styleUrl: './recipes-component.scss',
})
export class RecipesComponent implements OnInit {
  searchQuery: string = '';
  private recipesService = inject(Recipes);

  myRecipes: Recipe[] = [];
  publicRecipes: Recipe[] = [];

  filteredMyRecipes: Recipe[] = [];
  filteredPublicRecipes: Recipe[] = [];

  constructor(
    public auth: Auth,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
  ) {
    // React to changes in recipes signals
    effect(() => {
      this.myRecipes = this.recipesService.myRecipes();
      this.publicRecipes = this.recipesService.publicRecipes();

      // Apply current search filter
      this.applyFilters();
    });
  }

  get isLoggedIn() {
    return this.auth.isLoggedIn();
  }

  ngOnInit() {
    // Initial load
    this.myRecipes = this.recipesService.myRecipes();
    this.publicRecipes = this.recipesService.publicRecipes();
    this.applyFilters();
  }

  applyFilters() {
    const query = this.searchQuery.toLowerCase();

    this.filteredMyRecipes = this.myRecipes.filter(recipe =>
      recipe.recipe_name.toLowerCase().includes(query)
    );

    this.filteredPublicRecipes = this.publicRecipes.filter(recipe =>
      recipe.recipe_name.toLowerCase().includes(query)
    );
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.applyFilters();
  }

  clearSearch() {
    this.searchQuery = '';
    this.applyFilters();
  }

  createRecipe() {
    const dialogRef = this.dialog.open(RecipeCreateComponent, {
      width: '700px',
      maxHeight: '90vh',
      maxWidth: '95vw',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          const response = await this.recipesService.createRecipe('', result);

          if (response?.ok) {
            this.snackBar.open('Recipe created successfully!', 'Close', { duration: 3000 });
            await this.recipesService.getMyRecipe(); // Refresh my recipes list
            await this.recipesService.getPublicRecipes(); // Refresh public recipes list
          }
        } catch (error) {
          console.error('Error creating recipe:', error);
          this.snackBar.open('Error creating recipe. Please try again.', 'Close', { duration: 3000 });
        }
      }
    });

  }

  editRecipe(recipe: Recipe) {
    const dialogRef = this.dialog.open(RecipeViewComponent, {
      width: '800px',
      data: { recipe, mode: 'edit' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Update the recipe with edited data
        console.log('Recipe updated:', result);
        // TODO: Save to backend
      }
    });
  }

  deleteRecipe(recipe: Recipe) {
    console.log('Delete recipe:', recipe);
    // TODO: Add confirmation dialog then delete
  }

  toggleVisibility(recipe: Recipe) {
    recipe.is_public = !recipe.is_public;
    console.log('Toggled visibility for recipe:', recipe);
    // TODO: Update backend
  }

  viewRecipe(recipe: Recipe) {
    this.dialog.open(RecipeViewComponent, {
      width: '1000px',
      height: '80vh',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: { recipe, mode: 'view' }
    });
  }
}