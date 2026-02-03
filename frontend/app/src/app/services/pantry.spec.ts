import { TestBed } from '@angular/core/testing';

import { Pantry } from './pantry';

describe('Pantry', () => {
  let service: Pantry;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Pantry);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
