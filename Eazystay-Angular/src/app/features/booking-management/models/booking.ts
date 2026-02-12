import { Room } from "@features/room-management/models/room";

export interface Booking {
  id: number;
  checkin: Date;
  checkout: Date;
  price: number;
  status: string;
  rooms: Room[];
  feedback: any;
  booked_at:Date;
  user_id:number;
}