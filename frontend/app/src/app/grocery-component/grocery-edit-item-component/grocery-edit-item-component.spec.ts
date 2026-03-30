import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroceryEditItemComponent } from './grocery-edit-item-component';

describe('GroceryEditItemComponent', () => {
  let component: GroceryEditItemComponent;
  let fixture: ComponentFixture<GroceryEditItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroceryEditItemComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroceryEditItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
