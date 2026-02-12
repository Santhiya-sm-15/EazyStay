export interface Room {
  room_id:number;
  type_name:string;
  price:number;
  capacity:number;
  amenities:string[];
  details:string;
  status:string;
  images:string[];
  currentImageIndex:number;
  modalImageIndex:number;
}