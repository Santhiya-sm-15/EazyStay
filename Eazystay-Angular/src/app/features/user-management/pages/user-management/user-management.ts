import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { User } from '@features/user-management/models/user';
import { UserService } from '@features/user-management/services/user.service';
import { Sidebar } from '@layout/sidebar/sidebar';
import { ClickOutsideDirective } from "@core/directives/click-outside.directive";
import { ToastService } from '@core/services/toast.service';
import { Pagination } from "@shared/component/pagination/pagination";

export function minimumAgeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const dob = new Date(control.value);
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    return age >= 18 ? null : { tooYoung: true };
  };
}

// Password strength validator
export function strongPasswordValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;

  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasDigit = /[0-9]/.test(value);
  const hasSpecial = /[@$!%*?&#^()_+\-=]/.test(value);
  const validLength = value.length >= 6;

  return hasUpper && hasLower && hasDigit && hasSpecial && validLength ? null : { weakPassword: true };
}

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, Sidebar, FormsModule, ClickOutsideDirective, ReactiveFormsModule, Pagination],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.css']
})
export class UserManagement implements OnInit {
  userForm!:FormGroup;

  users: User[] = [];
  filteredUsers: User[] = [];

  // Search & Filter
  searchTerm: string = '';
  showFilters: boolean = false;
  roleFilters = { admin: true, user: true };
  statusFilters = { login: true, logout: true };
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalUsers: number = 1;
  
  // Modal
  showModal: boolean = false;
  showViewModal: boolean = false;
  selectedUser: User | null = null;

  constructor(private userService: UserService,private fb:FormBuilder,private toast:ToastService) {
    this.userForm=this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
      date_of_birth: ['', [Validators.required, minimumAgeValidator()]],
      mobile_number: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      password: ['', [Validators.required, strongPasswordValidator]]
    });
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.userService.getAllUsers().subscribe(data => {
      this.users = data["users"];
      this.totalUsers = data["users"].length;
      console.log(this.users);
      this.applyFilters();  
    });
  }

  getPage(page:number) {
    this.currentPage=page;
    this.loadData();
  }

  onSearch() {
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(u =>
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.role.toLowerCase().includes(term) ||
      u.status.toLowerCase().includes(term)
    );
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  clearFilter() {
    this.roleFilters = { admin: true, user: true };
    this.statusFilters = { login: true, logout: true };
    this.showFilters = false;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = this.users.filter(user => {
      const matchesRole = this.roleFilters[user.role];
      const matchesStatus = this.statusFilters[user.status];
      return matchesRole && matchesStatus;
    });
    console.log(filtered);
    this.showFilters=false;
    this.filteredUsers = filtered;
  }

  openAddUserModal() {
    this.showModal = true;
  }

  openViewUserModal(user: User) {
    this.selectedUser = user;
    this.showViewModal = true;
  }

  closeModal() {
    this.userForm.reset();
    this.showModal = false;
  }

  closeViewModal() {
    this.showViewModal = false;
    this.selectedUser = null;
  }

  onSubmit() {
    if (this.userForm.invalid) {
      this.toast.showToast('error',"Enter valid details");
      return;
    }
    this.userService.createUser(this.userForm.value).subscribe({
      next: (data)=>{
        this.toast.showToast('success',"New user created!");
        this.loadData();
      },
      error: (err)=>{
        this.toast.showToast('error',"Oops! Something went wrong.");
      }
    });
    this.closeModal();
    this.userForm.reset();
  }

  exportData() {
    const csvContent = [
      ['ID', 'Name', 'Email', 'Mobile', 'DOB', 'Role', 'Status'],
      ...this.filteredUsers.map(u => [u.id,u.name,u.email,u.mobile_number,u.date_of_birth,u.role,u.status])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  getStatusClass(status: string) {
    return status === 'login' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  getRoleClass(role: string) {
    return role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800';
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }
}