import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators, ReactiveFormsModule } from '@angular/forms';
import { RoomService } from '@features/room-management/services/room.service';
import { Sidebar } from '@layout/sidebar/sidebar';
import { Room } from '@features/room-management/models/room';
import { ClickOutsideDirective } from "@core/directives/click-outside.directive";
import { Pagination } from '@shared/component/pagination/pagination';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-room-management',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar, ReactiveFormsModule, ClickOutsideDirective, Pagination],
  templateUrl: './room-management.html',
  styleUrls: ['./room-management.css']
})
export class RoomManagement implements OnInit {
  roomForm!:FormGroup;
  Math=Math;

  rooms: Room[] = [];
  filteredRooms: Room[] = [];
  
  // Search & Sort
  searchTerm: string = '';
  sortBy: string = 'id';
  sortOrder: 'asc' | 'desc' = 'asc';
  
  // Filters
  showFilters: boolean = false;
  roomTypes: string[] = [];
  selectedTypes:Record<string,boolean> = {};
  priceFilters = { '0-3000': true, '3000-4000': true, '4000-10000': true };
  capacityFilters:Record<number,boolean> = { 1: true, 2: true, 3: true, 4: true, 5: true, 6:true };
  statusFilters:Record<string,boolean> = { 'Available': true, 'Maintenance': true };
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 6;
  totalRooms: number = 0;
  
  // Modal
  showModal: boolean = false;
  showViewModal: boolean = false;
  modalTitle: string = 'Add Room';
  selectedRoom: Room | null = null;
  selectedRoomModal: any = null;
  private carouselIntervals: { [key: string]: any } = {};
  private modalCarouselInterval: any = null;
  
  imagePreview: string[] = [];

  private searchSubject = new Subject<string>();

  constructor(private roomService:RoomService,private fb:FormBuilder){
    this.roomForm=this.fb.group({
      room_id: [0],
      type_name: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      capacity: [1, [Validators.required]],
      room_status: ['Available', Validators.required],
      details: [''],
      images: [[] as File[]],
      amenities: [[] as string[]]
    });
  }

  ngOnInit() {
    this.fetchRoomTypes();
    this.searchSubject
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.currentPage = 1;
        this.loadData();
      });
  }

  fetchRoomTypes() {
    this.roomService.fetchRoomTypes().subscribe({
      next: (res: any[]) => {
        this.roomTypes = res.map(t => t.type_name);
        this.roomTypes.forEach(type => this.selectedTypes[type] = true);
        this.loadData();
      },
      error: (err) => console.error('Failed to fetch room types:', err)
    });
  }

  loadData() {
    let data = this.applyData();
    this.roomService.filterRooms(this.currentPage,this.itemsPerPage,data.min_price,data.max_price,data.room_types,data.capacity,data.status,this.searchTerm,this.sortBy,this.sortOrder).subscribe({
      next: (data)=>{
        this.rooms=data["rooms"];
        this.totalRooms=data["total_rooms"]
        this.rooms.forEach(room => {
          room.currentImageIndex = 0;
          room.modalImageIndex = 0;
          this.startCarousel(room);
        });
      }
    })
  }

  getPage(page:number) {
    this.currentPage=page;
    this.loadData();
  }

  ngOnDestroy() {
    Object.values(this.carouselIntervals).forEach(interval => clearInterval(interval));
    if (this.modalCarouselInterval) {
      clearInterval(this.modalCarouselInterval);
    }
  }
  
  startCarousel(room: Room) {
    if (room.images.length <= 1) return; 
    
    this.carouselIntervals[room.room_id] = setInterval(() => {
      room.currentImageIndex = (room.currentImageIndex + 1) % room.images.length;
    }, 3000); // Change image every 3 seconds
  }

  setRoomImage(room: Room, index: number, event: Event) {
    event.stopPropagation(); 
    room.currentImageIndex = index;
    
    clearInterval(this.carouselIntervals[room.room_id]);
    this.startCarousel(room);
  }

  openRoomModal(room: Room) {
    this.showViewModal = true;
    this.selectedRoomModal = { ...room };
    this.selectedRoomModal.modalImageIndex = 0;
 
    this.startModalCarousel();
    
    document.body.style.overflow = 'hidden';
  }

  closeRoomModal() {
    
    if (this.modalCarouselInterval) {
      clearInterval(this.modalCarouselInterval);
      this.modalCarouselInterval = null;
    }
    this.selectedRoomModal = null;
    document.body.style.overflow = 'auto';
  }

  startModalCarousel() {
    if (!this.selectedRoomModal || this.selectedRoomModal.images.length <= 1) return;
    
    this.modalCarouselInterval = setInterval(() => {
      if(!this.selectedRoomModal) return;
      this.selectedRoomModal.modalImageIndex = (this.selectedRoomModal.modalImageIndex + 1) % this.selectedRoomModal.images.length;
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

  onSearch() {
    this.searchSubject.next(this.searchTerm);
  }

  onSort(field: string) {
    if (this.sortBy === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'asc' : 'desc';
    } else {
      this.sortBy = field;
      this.sortOrder = 'asc';
    }
    this.applyFilters();
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  applyData() {
    console.log(this.selectedTypes)
    const room_types = Object.keys(this.selectedTypes).filter(key=>this.selectedTypes[key]===true);
    const capacity = Object.keys(this.capacityFilters).map(Number).filter(key=>this.capacityFilters[key]);
    const status = Object.keys(this.statusFilters).filter(key=>this.statusFilters[key]);
    let min_price=10000,max_price=0;
    if(this.priceFilters['0-3000']) {
      min_price=this.Math.min(0,min_price);
      max_price=this.Math.max(2999,max_price);
    }
    if(this.priceFilters['3000-4000']) {
      min_price=this.Math.min(3000,min_price);
      max_price=this.Math.max(4000,max_price);
    }
    if(this.priceFilters['4000-10000']) {
      min_price=this.Math.min(4001,min_price);
      max_price=this.Math.max(10000,max_price);
    }
    return {
      min_price:min_price,
      max_price:max_price,
      room_types:room_types,
      capacity:capacity,
      status:status
    }
  }

  applyFilters() {
    this.currentPage=1;
    this.loadData();
    this.showFilters=false;
  }

  clearFilter() {
    this.roomTypes.forEach(type => this.selectedTypes[type] = true);
    this.priceFilters = { '0-3000': true, '3000-4000': true, '4000-10000': true };
    this.capacityFilters = { 1: true, 2: true, 3: true, 4: true, 5: true };
    this.statusFilters = { 'Available': true, 'Maintenance': true };
    this.currentPage=1;
    this.loadData();
    this.showFilters=false;
  }

  openAddRoomModal() {
    this.modalTitle = 'Add Room';
    this.resetForm();
    this.showModal = true;
  }

  openEditRoomModal(room: Room) {
    this.modalTitle = 'Edit Room';
    this.roomForm.patchValue({
      room_id: room.room_id,
      type: room.type_name,
      price: room.price,
      capacity: room.capacity,
      room_status: room.status,
      details: room.details,
      images: [...room.images],
      amenities: [...room.amenities]
    });
    this.imagePreview = [...room.images];
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.resetForm();
  }

  closeViewModal() {
    this.showViewModal = false;
    this.selectedRoomModal = null;
  }

  resetForm() {
    // this.roomForm = {
    //   id: 0,
    //   type: '',
    //   price: 0,
    //   capacity: 0,
    //   status: 'Available',
    //   details: '',
    //   images: [],
    //   amenities: []
    // };
    // this.imagePreview = '';
  }

  onImageSelect(event: any) {
    const files: FileList = event.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview.push(e.target.result);

        const currentImages = this.roomForm.get('images')?.value || [];
        this.roomForm.patchValue({
          images: [...currentImages, e.target.result]
        });
      };
      reader.readAsDataURL(file);
    });

    // reset input (same file reselect support)
    event.target.value = '';
    }

  removeImage(index: number) {
    this.imagePreview.splice(index, 1);

    const images = this.roomForm.get('images')?.value || [];
    images.splice(index, 1);

    this.roomForm.patchValue({
      images: images
    });
  }


  onSubmit() {
    if(this.modalTitle==="Add room") {
      this.roomService.createRoom(this.roomForm).subscribe({
        next:(data:any)=>{
          let room_id = data.room_id;

          // this.roomService.updateRoomImages(0,this.roomForm.get("images"))
        },
        error:()=>{

        }
      });
    }
    // if (this.roomForm.id === 0) {
    //   // Add new room
    //   const newRoom: Room = {
    //     ...this.roomForm,
    //     id: Math.max(...this.rooms.map(r => r.room_id), 0) + 1,
    //     currentImageIndex: 0,
    //     images: this.roomForm.images.length > 0 ? this.roomForm.images : ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800']
    //   };
    //   this.rooms.push(newRoom);
    // } else {
    //   // Edit existing room
    //   const index = this.rooms.findIndex(r => r.id === this.roomForm.id);
    //   if (index !== -1) {
    //     this.rooms[index] = { 
    //       ...this.rooms[index], 
    //       ...this.roomForm,
    //       currentImageIndex: this.rooms[index].currentImageIndex
    //     };
    //   }
    // }
    else {

    }
    this.applyFilters();
    this.closeModal();
  }

  deleteRoom(id: number) {
    if (confirm('Are you sure you want to delete this room?')) {
      this.rooms = this.rooms.filter(r => r.room_id !== id);
      this.applyFilters();
    }
  }

  exportData() {
    const csvContent = [
      ['ID', 'Type', 'Price', 'Capacity', 'Status', 'Bed Type', 'Details'],
      ...this.filteredRooms.map(r => [
        r.room_id,
        r.type_name,
        r.price,
        r.capacity,
        r.status,
        `"${r.details}"`
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rooms_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  printData() {
    window.print();
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'Maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'Unavailable': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}