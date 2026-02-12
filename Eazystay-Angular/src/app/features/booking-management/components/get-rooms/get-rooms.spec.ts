import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetRooms } from './get-rooms';

describe('GetRooms', () => {
  let component: GetRooms;
  let fixture: ComponentFixture<GetRooms>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GetRooms]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetRooms);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
