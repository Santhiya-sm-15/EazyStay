import { Component, OnInit, OnDestroy } from '@angular/core';
import { Navbar } from '@layout/navbar/navbar';
import { GetRooms } from '../../components/get-rooms/get-rooms';
import { ToastService } from '@core/services/toast.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RoomService } from '@features/room-management/services/room.service';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@features/auth/services/auth.service';
import { Login } from '@features/auth/pages/login/login';
import { Signup } from '@features/auth/pages/signup/signup';
import { ForgetPassword } from '@features/auth/pages/forget-password/forget-password';
import { WebsocketService } from '@core/services/websocket.service';
import { lastValueFrom, take } from 'rxjs';
import { ClickOutsideDirective } from '@core/directives/click-outside.directive';
import { Pagination } from "@shared/component/pagination/pagination";
import { BookingService } from '@features/booking-management/services/booking.service';
import { Room } from '@features/room-management/models/room';

@Component({
  selector: 'app-view-rooms',
  imports: [Navbar, GetRooms, CommonModule, FormsModule, Login, Signup, ForgetPassword, ClickOutsideDirective, Pagination],
  templateUrl: './view-rooms.html',
  styleUrl: './view-rooms.css',
})
export class ViewRooms implements OnInit {
  currentStep = 0;
  filteredRooms: any[] = [];
  selectedRooms: any[] = [];
  availableRooms: any[] = [];
  today = '';
  checkIn = '';
  checkOut = '';
  checkoutMin = '';
  rooms: any[] = [{ people: 1 }];
  nights = 1;
  filterOpen = false;
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalRooms: number = 0;

  roomTypes: string[] = [];
  selectedTypes: any = {};
  priceRanges = [
    { id: 'lt3000', label: 'Less than ₹3,000' },
    { id: '3000-4000', label: '₹3,000 - ₹4,000' },
    { id: 'gt4000', label: 'More than ₹4,000' },
  ];
  selectedPrices: any = { lt3000: false, '3000-4000': false, gt4000: false };

  selectedRoomModal: any = null;
  private carouselIntervals: { [key: string]: any } = {};
  private modalCarouselInterval: any = null;

  constructor(private toast: ToastService, private router: Router, private roomService: RoomService, private authService: AuthService, private ws: WebsocketService,private bookingService:BookingService) {}

  ngOnInit() {
    this.authService.restoreLoginState();
    const data = history.state;
    if (data && Object.keys(data).length > 0) {
      this.checkIn = data.checkIn;
      this.checkOut = data.checkOut;
      this.checkoutMin = data.checkoutMin;
      this.rooms = data.rooms;
    } 
    if(!this.checkIn) {
      const t = new Date();
      this.today = t.toISOString().split('T')[0];
      this.checkIn = this.today;
      this.checkOut = this.today;
      this.checkoutMin = this.checkIn;
      this.rooms = [{ people: 1 }];
    }

    this.fetchRoomTypes();
    this.fetchRooms();
    this.initWebSocket();

    this.rooms.forEach(room => {
      room.currentImageIndex = 0;
      room.modalImageIndex = 0;
      if (!room.images || room.images.length === 0) {
        room.images = [room.image_url];
      }
      this.startCarousel(room);
    });
  }

  ngOnDestroy() {
    Object.values(this.carouselIntervals).forEach(interval => clearInterval(interval));
    if (this.modalCarouselInterval) {
      clearInterval(this.modalCarouselInterval);
    }
  }

  initWebSocket() {
    this.ws.connect();

    this.ws.onMessage((msg) => {

      if (msg.event === "room_locked") {
        this.availableRooms = this.availableRooms.filter(r => r.room_id !== msg.room_id);
        this.availableRooms.sort((a, b) => a.room_id - b.room_id);
        this.applyRoomFilter();
      }

      if (msg.event === "room_unlocked") {
        this.availableRooms = this.availableRooms.filter(r => r.room_id !== msg.room.room_id);
        this.availableRooms.push(msg.room);
        this.availableRooms.sort((a, b) => a.room_id - b.room_id);
        this.applyRoomFilter();
        this.currentPage=1;
      }
    });
  }

  fetchRoomTypes() {
    this.roomService.fetchRoomTypes().subscribe({
      next: (res: any[]) => {
        this.roomTypes = res.map(t => t.type_name);
        this.roomTypes.forEach(type => (this.selectedTypes[type] = false));
      },
      error: (err) => console.error('Failed to fetch room types:', err),
    });
  }

  get roomIds(): number[] {
    return this.selectedRooms.map(r => r.room_id);
  }

  toggleFilters() {
    this.filterOpen = !this.filterOpen;
  }

  filter() {
    this.toggleFilters();
    const types = Object.keys(this.selectedTypes).filter(t => this.selectedTypes[t]);
    const prices = Object.keys(this.selectedPrices).filter(p => this.selectedPrices[p]);

    this.filteredRooms = this.availableRooms.filter(room => {
      const typeMatch = types.length ? types.includes(room.type_name) : true;
      let priceMatch = true;
      const price = room.price;
      if (prices.includes('lt3000')) priceMatch = priceMatch && price < 3000;
      if (prices.includes('3000-4000')) priceMatch = priceMatch && price >= 3000 && price <= 4000;
      if (prices.includes('gt4000')) priceMatch = priceMatch && price > 4000;
      return typeMatch && priceMatch;
    });
  }

  clearFilter() {
    this.toggleFilters();
    Object.keys(this.selectedTypes).forEach(k => (this.selectedTypes[k] = false));
    Object.keys(this.selectedPrices).forEach(k => (this.selectedPrices[k] = false));
    this.filteredRooms = [...this.availableRooms];
  }

  //fetch available rooms based on dates
  fetchRooms() {
    this.bookingService.fetchRooms(this.checkIn, this.checkOut, this.rooms,this.currentPage,this.itemsPerPage).subscribe({
      next: (data: any) => {
        this.totalRooms=data.total_rooms
        this.availableRooms = data.rooms.map((room:Room) => ({
          ...room,
          currentImageIndex: 0,
          modalImageIndex: 0,
          images: room.images 
        }));

        this.availableRooms.forEach(r => this.startCarousel(r));

        this.applyRoomFilter();
      },
      error: (err) => console.error(err),
    });
  }

  updateDates(data: any) {
    this.checkIn = data.checkIn;
    this.checkOut = data.checkOut;
    this.rooms = data.rooms;
    this.calculateNights();
    this.fetchRooms();
    this.clearSelection();
  }

  calculateNights() {
    const inDate = new Date(this.checkIn);
    const outDate = new Date(this.checkOut);
    const diffTime = outDate.getTime() - inDate.getTime();
    this.nights = Math.max(Math.ceil(diffTime / (1000 * 60 * 60 * 24)), 1);
  }

  getTaxPercent(price: number): number {
    if (price > 7500) return 18;
    if (price >= 1001 && price <= 7500) return 5;
    return 0;
  }

  applyRoomFilter() {
    const needed = this.rooms[this.currentStep].people;
    this.filteredRooms = this.availableRooms.filter(r => r.capacity >= needed);
  }

  selectRoom(room: any) {
    if (this.currentStep >= this.rooms.length) return;

    this.roomService.lockRoom(room.room_id).subscribe({
      next: () => {
        this.selectedRooms.push(room);
        if (this.currentStep + 1 !== this.rooms.length) this.currentStep++;
        if (this.currentStep < this.rooms.length) this.applyRoomFilter();
        this.fetchRooms();
      },
      error: () => {
        this.toast.showToast('error', 'Room is already locked by someone else!');
        this.fetchRooms();
      },
    });
  }

  clearSelection() {
    if (!this.selectedRooms.length) return;

    const unlockRequests = this.selectedRooms.map(room =>
      this.roomService.unlockRoom(room.room_id)
    );

    Promise.all(unlockRequests.map(obs => lastValueFrom(obs)))
      .then(() => {
        this.currentStep = 0;
        this.selectedRooms = [];
        this.fetchRooms();
        this.currentPage=1;
      })
      .catch(err => console.error('Failed to unlock rooms:', err));
  }

  subtotal(): number {
    return this.selectedRooms.reduce((sum, r) => sum + r.price * this.nights, 0);
  }

  getTaxAmount(price: number): number {
    return (this.getTaxPercent(price) / 100) * price;
  }

  total(): number {
    const sub = this.subtotal();
    return sub + this.getTaxAmount(sub);
  }

  //navigate to booking 
  continueToBooking() {
    this.authService.currentUser$.pipe(take(1)).subscribe(user => {
      if (!user) {
        this.toast.showToast('error', 'You must be logged in!');
        document.getElementById('login-modal')?.classList.remove('hidden');
        return;
      }

      const payload = {
        checkin: this.checkIn,
        checkout: this.checkOut,
        rooms: this.selectedRooms,
        nights: this.nights,
        subtotal: this.subtotal(),
        tax: this.getTaxAmount(this.subtotal()),
        total: this.total(),
        user_id: user.id,
        name: user.name,
        email: user.email
      };
      this.router.navigate(['/booking'], { state: payload });
    });
  }

  getData(page:number) {
    this.currentPage=page;
    this.fetchRooms();
  }

  startCarousel(room: any) {
    if (room.images.length <= 1) return; 
    
    this.carouselIntervals[room.id] = setInterval(() => {
      room.currentImageIndex = (room.currentImageIndex + 1) % room.images.length;
    }, 3000); // Change image every 3 seconds
  }

  setRoomImage(room: any, index: number, event: Event) {
    event.stopPropagation(); 
    room.currentImageIndex = index;
    
    clearInterval(this.carouselIntervals[room.room.id]);
    this.startCarousel(room);
  }

  openRoomModal(room: any) {
    this.selectedRoomModal = { ...room };
    this.selectedRoomModal.modalImageIndex = 0;
 
    this.startModalCarousel();
    
    document.body.style.overflow = 'hidden';
  }

  closeRoomModal() {
    this.selectedRoomModal = null;
    
    if (this.modalCarouselInterval) {
      clearInterval(this.modalCarouselInterval);
      this.modalCarouselInterval = null;
    }
    document.body.style.overflow = 'auto';
  }

  startModalCarousel() {
    if (!this.selectedRoomModal || this.selectedRoomModal.images.length <= 1) return;
    
    this.modalCarouselInterval = setInterval(() => {
      this.selectedRoomModal.modalImageIndex = 
        (this.selectedRoomModal.modalImageIndex + 1) % this.selectedRoomModal.images.length;
    }, 3000); // Change image every 3 seconds
  }

  nextModalImage() {
    if (!this.selectedRoomModal) return;
    
    this.selectedRoomModal.modalImageIndex = (this.selectedRoomModal.modalImageIndex + 1) % this.selectedRoomModal.images.length;
    
    clearInterval(this.modalCarouselInterval);
    this.startModalCarousel();
  }

  previousModalImage() {
    if (!this.selectedRoomModal) return;
    
    this.selectedRoomModal.modalImageIndex = (this.selectedRoomModal.modalImageIndex - 1 + this.selectedRoomModal.images.length) % this.selectedRoomModal.images.length;
    
    clearInterval(this.modalCarouselInterval);
    this.startModalCarousel();
  }
}