import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HireX } from './hire-x';

describe('HireX', () => {
  let component: HireX;
  let fixture: ComponentFixture<HireX>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HireX]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HireX);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
