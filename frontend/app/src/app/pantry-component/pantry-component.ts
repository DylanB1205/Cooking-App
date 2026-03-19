import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion'
import { Pantryitem } from '../pantryitem';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Pantry } from '../services/pantry';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-pantry-component',
  imports: [
    MatCardModule, 
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTabsModule,
    MatChipsModule,
    MatMenuModule,
  ],
  templateUrl: './pantry-component.html',
  styleUrl: './pantry-component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class PantryComponent {
  
  searchQuery: string = '';
  readonly panelOpenState = signal(false);

  // Start of dummy data
// readonly spagetti = new Pantryitem(1, "Dry Spagetti", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiClWlNyldkw7aheps-tHraNVqCyWypQxu-g&s", "Protein: 10.8g\nTotal Fat: 1.6g\n Saturated Fat: 0.4g\nCarbohydrate 56.7g");
// readonly tomatosoup = new Pantryitem(2, "Canned Tomato Soup", "https://www.kroger.com/product/images/xlarge/front/0005100000011", "nutrition facts here");
// readonly ramen = new Pantryitem(3, "Ramen", "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0a2m2kYyWN2xR3Afyz2M2PyNYVKQUj8WLbw&s", "nutrition facts here");
// readonly beef = new Pantryitem(4, "Beef", "https://i5.walmartimages.com/seo/80-Lean-20-Fat-Ground-Beef-Chuck-1-lb-Tray-Fresh-All-Natural_eda2d926-ef1a-43d4-b5f3-ec02083aaf89.f688a6a033622f6b7c2eb9aeadfdcc3e.png", "nutrition facts here");
readonly tomatosauce = new Pantryitem(5, "Tomato Sauce", "https://www.kroger.com/product/images/xlarge/front/0005100002549", "Prego Traditional (1/2 cup): 70 Calories, 1.5g Total Fat, 480mg Sodium, 13g Total Carbohydrates, 3g Dietary Fiber, 10g Sugars, 2g Protein.");


// pantryItems = [
//   this.tomatosauce
// ];
// End of dummy data

// Database implementation
pantryData = new Pantry;
pantryItemName = '';
pantryItemId = '6b5af7af-80e0-4749-8c7a-8511dd215d19';

  /**
   * Search functionality: https://angular.dev/tutorials/first-app/13-search
   */

filteredPantryList: any[] = []; // Displayed pantry list based on filter from user's input

  // Currently displays first pantry name in list
  async getPantryComponent() {
    const pantryItems = await this.pantryData.getPantry();
    // this.pantryItemName = pantryItems;
    this.filteredPantryList = pantryItems.content;
  }

  async deletePantryItemComponent(itemId: string) {
    return await this.pantryData.deleteItem(itemId);
  }


  /**
   * Filters displayed pantry list through search function. Called from template.
   *
   * @param text 
   * @returns 
   */
  // searchItems(text: string) {
  //   if (!text) {
  //     this.filteredPantryList = this.pantryItems; // TODO implement database
  //     return;
  //   }

  //   this.filteredPantryList = this.pantryItems.filter(
  //     localPantryItem =>
  //       localPantryItem?.name.toLowerCase().includes(text.toLowerCase())
  //   );
  // }

  /**
   * Deletes item from users pantry list. Currently functions off of dummy data.
   * Called by onClick function in pantry-component template
   * @param item_id 
   */
  // deleteItem(item_id: number) {
  //   const updatedPantry = this.pantryItems.filter(item => item.id !== item_id);
  //   this.pantryItems = updatedPantry;
  //   this.filteredPantryList = this.pantryItems;
  // }
}