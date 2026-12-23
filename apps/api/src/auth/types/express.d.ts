import 'express';

declare module 'express' {
  interface User {
    id: string;
    email: string;
    platformRole: 'USER' | 'ADMIN';
  }

  interface Request {
    user?: User;
  }
}