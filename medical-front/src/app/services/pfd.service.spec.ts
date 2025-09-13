import { TestBed } from '@angular/core/testing';

import { PfdService } from './pdf.service';

describe('PfdService', () => {
  let service: PfdService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PfdService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
