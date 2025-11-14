import { Timestamp } from 'firebase/firestore';

export type Service = {
  icon: React.ComponentType<{ className?: string }>;
  name: string;
  description: string;
  price: string;
  priceDetail: string;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'client' | 'provider';
  status?: 'active' | 'suspended';
  createdAt: Timestamp;
  firstName?: string;
  lastName?: string;
};

export type Testimonial = {
  logoId: string;
  company: string;
  quote: string;
  author: string;
  authorRole: string;
};

export interface ProviderService {
  id: string;
  uid: string;
  name: string;
  description: string;
  price: number;
  priceUnit: 'hourly' | 'fixed';
  location: string;
  createdAt: any;
}

export type Booking = {
  id: string;
  serviceId: string;
  serviceName: string;
  clientId: string;
  providerId: string;
  date: any;
  status: 'pending' | 'confirmed' | 'cancelled';
  paymentMethod?: string;
  createdAt: Timestamp;
};
