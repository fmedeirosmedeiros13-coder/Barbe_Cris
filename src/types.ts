export type UserRole = 'client' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  loyaltyPoints: number;
  avatar?: string;
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  rating: number;
  reviewsCount: number;
  avatar: string;
  specialties: string[];
  bio: string;
  workingHours: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  description: string;
  category: 'hair' | 'beard' | 'combo' | 'other';
}

export type AppointmentStatus = 'pending_payment' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentMethod = 'pix' | 'card' | 'local';
export type PaymentStatus = 'pending' | 'paid';

export interface Appointment {
  id: string;
  userId: string;
  userName: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: AppointmentStatus;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  barberId: string;
  rating: number;
  comment: string;
  date: string;
}
