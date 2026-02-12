import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Navbar } from '@layout/navbar/navbar';
import { AuthService } from '@features/auth/services/auth.service';
import { BookingService } from '@features/booking-management/services/booking.service';
import { ToastService } from '@core/services/toast.service';
import { Router } from '@angular/router';
import { UserService } from '@features/user-management/services/user.service';
import { switchMap } from 'rxjs';
import { ClickOutsideDirective } from '@core/directives/click-outside.directive';
import { CancellationPolicy } from "@shared/modals/cancellation-policy/cancellation-policy";
import { Pagination } from "@shared/component/pagination/pagination";
import { Booking } from '@features/booking-management/models/booking';
import { Room } from '@features/room-management/models/room';

@Component({
  selector: 'app-user-profile',
  imports: [CommonModule, FormsModule, Navbar, ClickOutsideDirective, CancellationPolicy, Pagination],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.css',
})
export class UserProfile implements OnInit {
  profile: any={};
  bookings:Booking[]=[];
  isEditing: boolean = false;
  originalProfile: any = {};
  private carouselIntervals: { [key: string]: any } = {};

  sortOptions=[
    { value: 'date-desc', label: 'Date (Newest)' },
    { value: 'date-asc', label: 'Date (Oldest)' },
    { value: 'price-desc', label: 'Price (High to Low)' },
    { value: 'price-asc', label: 'Price (Low to High)' }
  ]

  filterOpen = false;
  sortOpen = false;
  selectedFilters: string[] = [];
  sortBy = 'date-desc';

  currentPage = 1;
  itemsPerPage = 3;
  total_bookings = 0;

  rescheduleModel = false;
  feedbackModel = false;
  stars = [1, 2, 3, 4, 5];
  cancelModel = false;
  termsAccepted: boolean = false;
  showTermsError: boolean = false;

  reschedule: {booking:Booking|null,checkin:string,checkoutmin:string,checkout:string} = {
    booking:null,
    checkin: '',
    checkout: '',
    checkoutmin:''
  };

  cancel: {booking:Booking|null,unavailable_rooms:number[],cancelled_rooms:number[]} = {
    booking: null,
    unavailable_rooms:[],
    cancelled_rooms:[]
  }

  feedback = {
    title:'Add Feedback',
    booking_id:0,
    comment:'',
    rating:0
  };

  constructor(private authService:AuthService,private bookingService:BookingService,private toast:ToastService,private router:Router,private userService:UserService) {}

  ngOnInit() {
    this.authService.restoreLoginState().subscribe(user => {
      this.profile= user;
    });
    this.loadData();
  }

  loadData() {
    this.bookingService.getBookings(this.currentPage,this.itemsPerPage).subscribe({
      next: (data)=>{
        this.total_bookings=data.total_bookings;
        this.bookings=data.bookings;
      },
      error: (err)=>{
        this.toast.showToast('error',"Bookings fetch failed!");
      }
    });
    this.bookings.forEach(b=>{
      b.rooms.forEach(room => {
        room.currentImageIndex = 0;
        this.startCarousel(room);
      });
    });
  }

  getPage(page:number){
    this.currentPage=page;
    this.loadData();
  }

  getRoomId(rooms:Room[]) {
    if(rooms)
      return rooms.map(r=>r.room_id);
    return []
  }

  handleImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.profile.image =file;
  }

  handleRemoveImage() {
    this.profile.image = null;
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  toggleFilter() {
    this.filterOpen=!this.filterOpen;
  }

  toggleSort() {
    this.sortOpen=!this.sortOpen;
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      Pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      Ongoing: 'bg-blue-100 text-blue-800 border-blue-300',
      Completed: 'bg-green-100 text-green-800 border-green-300',
      Confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      Rescheduled: 'bg-purple-100 text-purple-800 border-purple-300',
      Cancelled: 'bg-red-100 text-red-800 border-red-300'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  startCarousel(room: any) {
    if (room.images.length <= 1) return;
    
    this.carouselIntervals[room.id] = setInterval(() => {
      room.currentImageIndex = (room.currentImageIndex + 1) % room.images.length;
    }, 3000); 
  }

  setRoomImage(room: any, index: number, event: Event) {
    event.stopPropagation(); 
    room.currentImageIndex = index;
    
    clearInterval(this.carouselIntervals[room.room.id]);
    this.startCarousel(room);
  }
  
  downloadInvoice(booking_id: number) {
    this.bookingService.downloadInvoice(booking_id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `invoice_${booking_id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.toast.showToast('error', "Invoice download failed!");
      }
    });
  }

  handlePayment(booking: Booking): void {
    const checkinDate = new Date(booking.checkin);
    const checkoutDate = new Date(booking.checkout);
    const payload = {
      checkin: checkinDate.toISOString().split('T')[0],
      checkout: checkoutDate.toISOString().split('T')[0],
      rooms: booking.rooms,
      nights: Math.max(Math.ceil((checkinDate.getTime() - checkoutDate.getTime()) / (1000 * 60 * 60 * 24)),1),
      total: booking.price,
      user_id: this.profile.id,
      name: this.profile.name,
      email: this.profile.email,
      booking: booking.id
    };
    this.router.navigate(['/booking'],{state:{ payload }});
  }

  openReschedule(booking: Booking) {
    this.rescheduleModel = true;
    this.reschedule.booking = booking;
    this.reschedule.checkin = booking.checkin.toString().split('T')[0];
    this.reschedule.checkout = booking.checkout.toString().split('T')[0];
    this.reschedule.checkoutmin = new Date().toISOString().split('T')[0];
  }

  updateCheckoutMin() {
    this.reschedule.checkoutmin = this.reschedule.checkin;

    if (this.reschedule.checkout && this.reschedule.checkout <= this.reschedule.checkoutmin) {
      this.reschedule.checkout = '';
    }
  }

  closeReschedule() {
    this.rescheduleModel = false;
  }

  saveReschedule(booking:Booking|null) {
    const checkinDate = new Date(this.reschedule.checkin);
    const checkoutDate = new Date(this.reschedule.checkout);
    this.bookingService.rescheduleBooking(this.reschedule.booking!.id,checkinDate,checkoutDate).subscribe({
      next: (res: any) => {
        if (res.unavailable_rooms) {
          if(confirm(`Rooms ${res.unavailable_rooms.join(', ')} unavailable. You can cancel that rooms and book some other. Do you want to continue?`))
            this.openCancel(booking,res.unavailable_rooms);
          return;
        }

        if (res.refund) {
          this.toast.showToast("success", `Booking Rescheduled. Refund ₹${res.refund} will be processed within two days!`);
          this.loadData();
          return;
        }

        if (res.extra_payment) {
          if(confirm("Additional payment required. Are you sure want to continue?"))
            this.router.navigate(['/payment'], {state: { booking_id: this.reschedule.booking?.id,new_checkin:this.reschedule.checkin,new_checkout:this.reschedule.checkout,amount: res.extra_payment,reschedule:true}});
          return;
        }

        this.toast.showToast("success", "Booking Rescheduled!");
        this.loadData();
      },
      error: () => {
        this.toast.showToast("error", "Reschedule failed!");
      }
    });
    this.rescheduleModel = false;
  }

  toggleRoom(id:number) {
    if(this.cancel.unavailable_rooms.includes(id))
      return;
    if (this.cancel.cancelled_rooms.includes(id)) 
      this.cancel.cancelled_rooms = this.cancel.cancelled_rooms.filter(r => r !== id);
    else 
      this.cancel.cancelled_rooms.push(id);
  }

  openCancel(booking:Booking|null,unavailable_rooms=[]) {
    this.cancelModel=true;
    this.cancel.booking=booking;
    if(unavailable_rooms) {
      this.cancel.unavailable_rooms=unavailable_rooms;
      this.cancel.cancelled_rooms=[...this.cancel.unavailable_rooms];
    }
    else
      this.cancel.cancelled_rooms=[];
  }

  saveCancel() {
    if (!this.termsAccepted) {
      this.showTermsError = true;
      return;
    }

    this.showTermsError = false;
    if(this.cancel.cancelled_rooms.length==0)
      this.toast.showToast('error',"Select rooms to cancel");
    else if(confirm("Are you sure want to cancel the rooms?")) {
      this.bookingService.cancelBooking(this.cancel.booking!.id,this.cancel.cancelled_rooms).subscribe({
        next: (data)=>{
          this.cancelModel=false;
          this.toast.showToast('success',"Rooms cancelled successfully");
          this.loadData();
        },
        error: (err)=>{
          this.toast.showToast('error',"Cancellation failed!");
        }
      });
    }
  }

  openCancellationPolicy() {
    document.getElementById("cancel-modal")?.classList.remove("hidden");
  }

  onTermsChange() {
    if (this.termsAccepted) 
      this.showTermsError = false;
  }

  openFeedback(booking_id:number,fb:any) {
    this.feedbackModel=true;
    this.feedback.booking_id=booking_id;
    if(fb!=null)
    {
      this.feedback.title="Edit Feedback";
      this.feedback.comment=fb.comment;
      this.feedback.rating=fb.rating;
    }
  }

  setRating(value: number) {
    this.feedback.rating = value;
  }

  closeFeedback() {
    this.feedbackModel=false;
  }

  saveFeedback() {
    if(this.feedback.title=="Add Feedback") {
      this.bookingService.addFeedback(this.feedback.booking_id,this.feedback.comment,this.feedback.rating).subscribe({
        next: (data)=>{
          this.feedbackModel = false;
          this.toast.showToast('success',"Feedback added!");
          this.loadData();
        },
        error: (err)=>{
          this.toast.showToast('error',"Feedback adding failed!");
        }
      });
      this.feedbackModel = false;
    }
    else {
      this.bookingService.editFeedback(this.feedback.booking_id,this.feedback.comment,this.feedback.rating).subscribe({
        next: (data)=>{
          this.feedbackModel = false;
          this.toast.showToast('success',"Feedback edited!");
          this.loadData();
        },
        error: (err)=>{
          this.toast.showToast('error',"Feedback editing failed!");
        }
      });
      this.feedbackModel = false;
    }
  }

  applyFilter(filter: string): void {
    const index = this.selectedFilters.indexOf(filter);
    if (index > -1) {
      this.selectedFilters.splice(index, 1);
    } else {
      this.selectedFilters.push(filter);
    }
    this.currentPage = 1;
  }

  handleSort(sortOption: string): void {
    this.sortBy = sortOption;
    this.sortOpen = false;
    this.currentPage = 1;
  }

  get filteredBookings(): Booking[] {
    return this.selectedFilters.length > 0 ? this.bookings.filter(b => this.selectedFilters.includes(b.status)) : this.bookings;
  }

  get sortedBookings(): Booking[] {
    return [...this.filteredBookings].sort((a, b) => {
      switch (this.sortBy) {
        case 'date-asc':
          return new Date(a.booked_at).getTime() - new Date(b.booked_at).getTime();
        case 'date-desc':
          return new Date(b.booked_at).getTime() - new Date(a.booked_at).getTime();
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        default:
          return 0;
      }
    });
  }

  handleEditProfile() {
    this.originalProfile = { ...this.profile };
    this.isEditing = true;
  }

  handleSaveProfile() {
    this.isEditing = false;

    this.userService.updateUser(this.profile.id,this.profile.name,this.profile.mobile_number,this.profile.date_of_birth).pipe(
      switchMap(() => this.userService.updateProfileImage(this.profile.id, this.profile.image)),
      switchMap(() => this.authService.fetchAndSetUser())
    )
    .subscribe({
      next: (updatedUser) => {
        if (updatedUser) {
          this.profile = updatedUser;
        }
        this.toast.showToast('success', "Profile updated!");
      },
      error: (err) => {
        this.toast.showToast('error', "Profile update failed!");
        this.profile = { ...this.originalProfile };
      }
    });
  }

  handleCancelEdit() {
    this.profile = { ...this.originalProfile };
    this.isEditing = false;
  }

  handleResetPassword() {
    this.authService.sendResetPasswordMail(this.profile.email).subscribe({
      next:(data)=>{
        this.toast.showToast('info',"Password resetting link will be sent to your mail");
      },
      error: (err)=>{
        this.toast.showToast('error',"Oops! Something went wrong.");
      }
    })
  }
}