import { Component, OnInit, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Recipe, Recipes } from '../services/recipes';
import { RecipeViewComponent } from '../recipes-component/recipe-view-component/recipe-view-component';
import { max } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-component.html',
  styleUrls: ['./home-component.scss']
})
export class HomeComponent implements OnInit {
  private recipesService = inject(Recipes);
  recipesPublic: Recipe[] = [];
  private dialog = inject(MatDialog);

  constructor() {
    // Use effect to reactively update when publicRecipes signal changes
    effect(() => {
      this.recipesPublic = this.recipesService.publicRecipes();
      console.log('Recipes updated in home component:', this.recipesPublic);
    });
  }

  ngOnInit() {
    // Initial load
    this.recipesPublic = this.recipesService.publicRecipes();
    console.log('Initial recipes load:', this.recipesPublic);
  }

  viewRecipe(recipe: Recipe) {
    this.dialog.open(RecipeViewComponent, {
      width: '1000px',
      height: '80vh',
      maxWidth: '95vw',
      maxHeight: '95vh',
      data: { recipe, mode: 'view' }
    });
  }

  reviews = [
    {
      name: 'Sarah M.',
      avatar: 'https://i.pravatar.cc/150?img=1',
      recipeName: 'Chicken Alfredo',
      text: 'This application has made cooking, so much easier and fun! I got the best recipe for Chicken Alfredo and it turned out amazing.',
      rating: 5
    },
    {
      name: 'John D.',
      avatar: 'https://i.pravatar.cc/150?img=12',
      recipeName: 'Tomato Basil Soup',
      text: 'This application has everything to manage my recipes and grocery lists. I love how easy it is to use and the variety of recipes available.',
      rating: 5
    },
    {
      name: 'Emily R.',
      avatar: 'https://i.pravatar.cc/150?img=5',
      recipeName: 'Margherita Pizza',
      text: 'As an avid cook, I was skeptical about trying a new recipe app, but this one exceeded my expectations.',
      rating: 5
    }
  ];
}