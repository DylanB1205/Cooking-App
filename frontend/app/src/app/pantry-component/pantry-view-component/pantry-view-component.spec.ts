import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PantryViewComponent } from './pantry-view-component';

describe('PantryViewComponent', () => {
  let component: PantryViewComponent;
  let fixture: ComponentFixture<PantryViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PantryViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PantryViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
