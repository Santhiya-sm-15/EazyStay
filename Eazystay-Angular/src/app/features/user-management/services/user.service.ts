import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '../models/user';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root',
})

//API calls related to users
export class UserService {
  
  apiUrl = environment.apiUrl;

  constructor(private http:HttpClient) {}

  updateUser(user_id:number,name:string,mobile_number:string,date_of_birth:Date) {
    return this.http.put(`${this.apiUrl}/users/update-profile`,{id:user_id,name:name,mobile_number:mobile_number,date_of_birth:date_of_birth},{withCredentials:true});
  }

  updateProfileImage(user_id:number,image:File|null) {
    const formData=new FormData();
    formData.append("user_id",String(user_id));
    if(image)
      formData.append("img",image);
    return this.http.put(`${this.apiUrl}/users/update-profile-image`,formData,{withCredentials:true})
  }

  getAllUsers(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users`,{withCredentials:true});
  }

  createUser(formData:any) {
    console.log(formData);
    return this.http.post(`${this.apiUrl}/users/create?role_id=2`,formData,{withCredentials:true});
  }

  filterUsers(data:any): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/filter`,{params:data,withCredentials:true});
  }
}
