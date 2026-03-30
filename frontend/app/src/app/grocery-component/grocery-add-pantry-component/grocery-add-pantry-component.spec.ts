import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroceryAddPantryComponent } from './grocery-add-pantry-component';

describe('GroceryAddPantryComponent', () => {
  let component: GroceryAddPantryComponent;
  let fixture: ComponentFixture<GroceryAddPantryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroceryAddPantryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroceryAddPantryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
