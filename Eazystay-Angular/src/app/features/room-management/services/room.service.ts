import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Room } from '@features/room-management/models/room';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root',
})

//API calls related to rooms 
export class RoomService {

  apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  fetchRoomTypes():Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/room-types`);
  }

  lockRoom(room_id: number) {
    return this.http.post(`${this.apiUrl}/rooms/lock`, { room_id });
  }

  unlockRoom(room_id: number) {
    return this.http.post(`${this.apiUrl}/rooms/unlock`, { room_id  });
  }

  getAllRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/rooms`,{withCredentials:true});
  }

  filterRooms(currentPage:number,itemsPerPage:number,min_price:number,max_price:number,room_types:string[],capacity:number[],status:string[],searchText:string,sort_by:string,sort_order:string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/rooms/filter`,{params:{currentPage:currentPage,itemsPerPage:itemsPerPage,min_price:min_price,max_price:max_price,room_types:room_types,capacity:capacity,status:status,searchText:searchText,sort_by:sort_by,sort_order:sort_order},withCredentials:true});
  }

  createRoom(data:any) {
    return this.http.post(`${this.apiUrl}/rooms/create`,data,{withCredentials:true});
  }

  deleteRoom(id:number) {
    return this.http.delete(`${this.apiUrl}/rooms/delete`,{params:{room_id:id},withCredentials:true});
  }

  updateRoomImages(room_id:number,images:File[]) {
    if(images) {
      this.http.put(`${this.apiUrl}/rooms/update-image`,{room_id,images},{withCredentials:true});
    }
  }
}