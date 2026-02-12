import { Component, OnDestroy, OnInit, ViewChild, ElementRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Subscription } from 'rxjs';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Sidebar } from "@layout/sidebar/sidebar";
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomService } from '@features/room-management/services/room.service';
import { BookingService } from '@features/booking-management/services/booking.service';
import { UserService } from '@features/user-management/services/user.service';
import { Room } from '@features/room-management/models/room';
import { Booking } from '@features/booking-management/models/booking';
import { User } from '@features/user-management/models/user';
import { Router } from '@angular/router';
Chart.register(...registerables);

@Component({
  selector: 'app-admin-dashboard',
  imports: [Sidebar,DecimalPipe,FormsModule,CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit,OnDestroy {
  @ViewChild('bookingsCanvas', { static: true }) bookingsCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('revenueCanvas', { static: true }) revenueCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('statusPieCanvas', { static: true }) statusPieCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('roomTypePieCanvas', { static: true }) roomTypePieCanvas!: ElementRef<HTMLCanvasElement>;

  // Data containers
  bookings: Booking[] = [];
  rooms: Room[] = [];
  users: User[] = [];

  // Chart instances
  bookingsChart?: Chart;
  revenueChart?: Chart;
  statusPieChart?: Chart;
  roomTypePieChart?: Chart;

  // counters + UI state
  totalBookings = 0;
  totalUsers = 0;
  ongoingBookings = 0;
  totalRevenue = 0;
  cancelledBookings = 0;

  recentBookings: Booking[] = [];

  bookingsFilter: 'daily'|'weekly'|'monthly' = 'daily';
  revenueFilter: 'daily'|'weekly'|'monthly' = 'daily';

  private sub?: Subscription;

  constructor(private roomService:RoomService,private userService:UserService,private bookingService:BookingService,private router:Router) {}

  ngOnInit() {
    // fetch and wire data
    this.fetchDashboardData();
    this.createBookingsChart();
    this.createRevenueChart();
    this.createStatusPieChart();
    this.createRoomTypePieChart();
  }

  ngOnDestroy(): void {
    this.destroyCharts();
    if (this.sub) this.sub.unsubscribe();
  }

  // Fetching data
  fetchDashboardData() {
    const bookingsReq = this.bookingService.getAllBookings();
    const roomsReq = this.roomService.getAllRooms();
    const usersReq = this.userService.getAllUsers();

    this.sub = forkJoin({bookings: bookingsReq,rooms: roomsReq,users: usersReq}).subscribe({
      next: ({ bookings, rooms, users }) => {
        this.bookings = bookings["bookings"] || [];
        this.rooms = rooms || [];
        this.users = users["users"] || [];
        console.log(this.bookings);
        this.updateCounters();
        this.updateRecentBookings();
        
        this.updateBookingsChart(this.bookingsFilter);
        this.updateRevenueChart(this.revenueFilter);
        this.updateStatusPieChart();
        this.updateRoomTypePieChart();
      },
      error: (err) => console.error("Dashboard fetch error:", err)
    });
  }

  // Chart creation
  createBookingsChart() {
    const ctx = this.bookingsCanvas.nativeElement.getContext('2d')!;
    this.bookingsChart = new Chart(ctx, {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'Bookings', data: [], borderColor: 'rgb(59, 130, 246)', backgroundColor: 'rgba(59, 130, 246, 0.1)', tension: 0.1 }] },
      options: {
        maintainAspectRatio: true,
        scales: {
          y: {
            ticks: {
              stepSize: 1,
              callback: function(value: any) {
                return Number.isInteger(value) ? value : null;
              }
            },
            beginAtZero: true
          },
          x: {
            ticks: { autoSkip: false }
          }
        }
      }
    } as ChartConfiguration);
  }

  createRevenueChart() {
    const ctx = this.revenueCanvas.nativeElement.getContext('2d')!;
    this.revenueChart = new Chart(ctx, {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'Revenue', data: [], borderColor: 'rgb(16, 185, 129)', backgroundColor: 'rgba(16, 185, 129, 0.1)', tension: 0.1 }] },
      options: { maintainAspectRatio: true }
    } as ChartConfiguration);
  }

  createStatusPieChart() {
    const ctx = this.statusPieCanvas.nativeElement.getContext('2d')!;
    this.statusPieChart = new Chart(ctx, {
      type: 'pie',
      data: { labels: [], datasets: [{ data: [], backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#e6299a'] }] },
      options: { maintainAspectRatio: true }
    } as ChartConfiguration);
  }

  createRoomTypePieChart() {
    const ctx = this.roomTypePieCanvas.nativeElement.getContext('2d')!;
    this.roomTypePieChart = new Chart(ctx, {
      type: 'pie',
      data: { labels: [], datasets: [{ data: [], backgroundColor: ['#6366F1', '#EC4899', '#F59E0B', '#10B981'] }] },
      options: { maintainAspectRatio: true }
    } as ChartConfiguration);
  }

  destroyCharts() {
    this.bookingsChart?.destroy();
    this.revenueChart?.destroy();
    this.statusPieChart?.destroy();
    this.roomTypePieChart?.destroy();
  }

  private groupByPeriod(bookings: Booking[], period: string) {
    const grouped: Record<string, { count: number; revenue: number; sortKey: number }> = {};

    bookings.forEach(b => {
      if (!b.checkin) return;
      const date = new Date(b.checkin);

      let key = '';
      let sortKey = 0;

      switch (period) {
        case 'daily':
          key = date.toLocaleDateString('en-GB');
          sortKey = date.getTime();
          break;
        case 'weekly':
          const week = Math.ceil(date.getDate() / 7);
          key = `${date.toLocaleString('default', { month: 'short' })} W${week}`;
          sortKey = date.getFullYear() * 1000 + date.getMonth() * 10 + week;
          break;
        case 'monthly':
        default:
          key = date.toLocaleString('default', { month: 'short', year: 'numeric' });
          sortKey = date.getFullYear() * 100 + date.getMonth();
          break;
      }

      if (!grouped[key]) grouped[key] = { count: 0, revenue: 0, sortKey };
      grouped[key].count += 1;
      grouped[key].revenue += (b.price || 0);
    });

    return grouped;
  }

  // Chart updates
  updateBookingsChart(filter: 'daily'|'weekly'|'monthly') {
    if (!this.bookingsChart) return;
    const grouped = this.groupByPeriod(this.bookings, filter);
    const labels = Object.keys(grouped).sort((a, b) => grouped[a].sortKey - grouped[b].sortKey);
    const data = labels.map(l => grouped[l].count);
    this.bookingsChart.data.labels = labels;
    (this.bookingsChart.data.datasets![0].data as any) = data;
    this.bookingsChart.update();
  }

  updateRevenueChart(filter: 'daily'|'weekly'|'monthly') {
    if (!this.revenueChart) return;
    const grouped = this.groupByPeriod(this.bookings, filter);
    const labels = Object.keys(grouped).sort((a, b) => grouped[a].sortKey - grouped[b].sortKey);
    const data = labels.map(l => grouped[l].revenue);
    this.revenueChart.data.labels = labels;
    (this.revenueChart.data.datasets![0].data as any) = data;
    this.revenueChart.update();
  }

  updateStatusPieChart() {
    if (!this.statusPieChart) return;
    const statusCounts = this.bookings.reduce((acc: Record<string, number>, b) => {
      const s = b.status || 'Unknown';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});
    this.statusPieChart.data.labels = Object.keys(statusCounts);
    (this.statusPieChart.data.datasets![0].data as any) = Object.values(statusCounts);
    this.statusPieChart.update();
  }

  updateRoomTypePieChart() {
    if (!this.roomTypePieChart) return;
    const roomMap = (this.rooms || []).reduce((acc: Record<number, string>, r) => {
      acc[r.room_id] = r.type_name || 'Unknown';
      return acc;
    }, {});

    const roomTypeCounts: Record<string, number> = {};
    this.bookings.forEach(b => {
      (b.rooms || []).forEach(rid => {
        const type = roomMap[rid.room_id] || 'Unknown';
        roomTypeCounts[type] = (roomTypeCounts[type] || 0) + 1;
      });
    });

    this.roomTypePieChart.data.labels = Object.keys(roomTypeCounts);
    (this.roomTypePieChart.data.datasets![0].data as any) = Object.values(roomTypeCounts);
    this.roomTypePieChart.update();
  }

  // Counters & recent bookings
  updateCounters() {
    this.totalBookings = this.bookings.length;
    this.totalUsers = (this.users || []).length;
    this.totalRevenue = this.bookings.reduce((sum, b) => sum + Number(b.price || 0), 0);
    this.ongoingBookings = this.bookings.filter(b => b.status === 'Ongoing').length;
    this.cancelledBookings = this.bookings.filter(b => b.status === 'Cancelled').length;
  }

  updateRecentBookings() {
    this.recentBookings = [...(this.bookings || [])]
      .sort((a, b) => new Date(b.booked_at || 0).getTime() - new Date(a.booked_at || 0).getTime())
      .slice(0, 5);
  }

  findUserName(userId: number) {
    const u = this.users.find(x => String(x.id) === String(userId));
    return u?.name || 'N/A';
  }

  getRoomIds(rooms:Room[]) {
    return rooms.map(r=>r.room_id);
  }

  formatDate(d?: Date) {
    if (!d) return '';

    const date = new Date(d);
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();

    return `${dd}-${mm}-${yyyy}`;
  }

  statusClass(status?: string) {
    const map: Record<string, string> = {
      'Completed': 'bg-green-100 text-green-800',
      'Ongoing': 'bg-blue-100 text-blue-800',
      'Confirmed': 'bg-yellow-100 text-yellow-800',
      'Cancelled': 'bg-red-100 text-red-800',
      'Rescheduled': 'bg-purple-100 text-purple-800',
      'Pending': 'bg-amber-100 text-amber-800',
      'No-Show': 'bg-gray-100 text-gray-800'
    };
    return map[status || ''];
  }

  onBookingsFilterChange() {
    this.updateBookingsChart(this.bookingsFilter);
  }

  onRevenueFilterChange() {
    this.updateRevenueChart(this.revenueFilter);
  }
}