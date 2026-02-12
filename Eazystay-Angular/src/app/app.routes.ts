import { Routes } from '@angular/router';
import { ResetPassword } from '@features/auth/pages/reset-password/reset-password';
import { Home } from '@features/home/pages/home/home';
import { UserProfile } from '@features/user-management/pages/user-profile/user-profile';
import { ViewRooms } from '@features/booking-management/pages/view-rooms/view-rooms';
import { Booking } from '@features/booking-management/pages/booking/booking';
import { Payment } from '@features/payment-management/pages/payment/payment';
import { authGuard } from '@core/guards/auth-guard';
import { roleGuard } from '@core/guards/role-guard';
import { resetPasswordGuard } from '@core/guards/reset-password-guard';
import { AccessDenied } from '@shared/component/access-denied/access-denied';
import { NotFound } from '@shared/component/not-found/not-found';
import { AdminDashboard } from '@features/dashboard/pages/admin-dashboard/admin-dashboard';
import { AdminProfile } from '@features/user-management/pages/admin-profile/admin-profile';
import { UserManagement } from '@features/user-management/pages/user-management/user-management';
import { RoomManagement } from '@features/room-management/pages/room-management/room-management';
import { BookingManagement } from '@features/booking-management/pages/booking-management/booking-management';
import { ContentManagement } from '@features/content-management/pages/content-management/content-management';
import { ReportManagement } from '@features/report-management/pages/report-management/report-management';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'user-dashboard', component: UserProfile, canActivate: [authGuard, roleGuard(['user'])] },
    { path: 'reset-password', component: ResetPassword, canActivate: [resetPasswordGuard] },
    { path: 'viewrooms', component: ViewRooms },
    { path: 'booking', component: Booking, canActivate: [authGuard, roleGuard(['user'])] },
    { path: 'payment', component: Payment, canActivate: [authGuard, roleGuard(['user'])] },

    { path: 'admin-dashboard', component: AdminDashboard, canActivate: [authGuard, roleGuard(['admin'])] },
    { path: 'admin-profile', component: AdminProfile, canActivate: [authGuard, roleGuard(['admin'])] },
    { path: 'user-management', component: UserManagement, canActivate: [authGuard, roleGuard(['admin'])] },
    { path: 'room-management', component: RoomManagement, canActivate: [authGuard, roleGuard(['admin'])] },
    { path: 'booking-management', component: BookingManagement, canActivate: [authGuard, roleGuard(['admin'])] },
    { path: 'content-management', component: ContentManagement, canActivate: [authGuard, roleGuard(['admin'])] },
    { path: 'report-management', component: ReportManagement, canActivate: [authGuard, roleGuard(['admin'])] },

    { path: 'access-denied', component: AccessDenied },
    { path: '**', component: NotFound }
];
