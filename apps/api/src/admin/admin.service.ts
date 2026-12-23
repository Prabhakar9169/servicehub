import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService {
  getDashboard() {
    return {
      message: 'Welcome to ServiceHub Admin Dashboard',
      stats: {
        totalBusinesses: 0,
        totalUsers: 0,
        activeSubscriptions: 0,
        totalRevenue: 0,
      },
    };
  }
}