import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastService } from '@core/services/toast.service';
import { RoomService } from '@features/room-management/services/room.service';
import { ClickOutsideDirective } from '@core/directives/click-outside.directive';

@Component({
  selector: 'app-get-rooms',
  imports: [CommonModule,FormsModule,ClickOutsideDirective],
  templateUrl: './get-rooms.html',
  styleUrl: './get-rooms.css',
})
export class GetRooms {
  @Input() mode: 'home' | 'view' = 'home';
  @Input() initialCheckIn = '';
  @Input() initialCheckOut = '';
  @Input() initialCheckoutMin = '';
  @Input() initialRooms: any[] = [];

  @Output() dataChanged = new EventEmitter<any>();

  panelOpen = false;
  today = '';
  checkIn: string='';
  checkOut: string='';
  rooms: any[]=[];
  checkoutMin: string='';

  constructor(private route:Router,private toast:ToastService,private roomService:RoomService) {}

  ngOnInit() {
    const t = new Date();
    this.today = t.toISOString().split('T')[0];
    this.checkIn = this.initialCheckIn || this.today;
    this.checkOut = this.initialCheckOut || this.today;
    this.checkoutMin = this.initialCheckoutMin || this.checkIn;
    this.rooms = this.initialRooms.length ? JSON.parse(JSON.stringify(this.initialRooms)) : [{ people: 1 }];
  }

  updateCheckoutMin() {
    this.checkoutMin = this.checkIn;
    if (this.checkOut && this.checkOut <= this.checkoutMin) {
      this.checkOut = '';
    }
  }

  togglePanel() {
    this.panelOpen = !this.panelOpen;
  }

  addRoom() {
    this.rooms.push({ people: 1 });
  }

  removeRoom() {
    if (this.rooms.length > 1) 
      this.rooms.pop();
  }

  increment(index: number) {
    this.rooms[index].people++;
  }

  decrement(index: number) {
    if (this.rooms[index].people > 1) {
      this.rooms[index].people--;
    }
  }

  totalGuests() {
    return this.rooms.reduce((sum, r) => sum + r.people, 0);
  }

  //navigate to viewrooms page and get available rooms
  getRooms() {
    if(!this.checkIn) {
      this.toast.showToast('error',"Check in date must be selected");
      return;
    }
    if(!this.checkOut) {
      this.toast.showToast('error',"Check out date must be selected");
      return;
    }
    if(this.checkOut<this.checkIn) {
      this.toast.showToast('error',"Check out date should be after Check in date");
      return;
    }
    if (this.mode === 'home') {
      const payload = {
        checkIn: this.checkIn,
        checkOut: this.checkOut,
        checkoutMin: this.checkoutMin,
        rooms: this.rooms,
        totalGuests: this.totalGuests(),
        openPanel: true
      };
      this.route.navigate(['/viewrooms'],{state:payload});
    }
    else{
      this.dataChanged.emit({
        checkIn: this.checkIn,
        checkOut: this.checkOut,
        rooms: JSON.parse(JSON.stringify(this.rooms))
      });
    }
  }
}