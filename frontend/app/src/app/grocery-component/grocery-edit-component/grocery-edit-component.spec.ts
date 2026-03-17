import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroceryEditComponent } from './grocery-edit-component';

describe('GroceryEditComponent', () => {
  let component: GroceryEditComponent;
  let fixture: ComponentFixture<GroceryEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroceryEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroceryEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
