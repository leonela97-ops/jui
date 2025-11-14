'use server';

import { revalidatePath } from 'next/cache';
import {
  addService as addServiceToFirestore,
  updateBookingStatus as updateBookingStatusInFirestore,
  addBooking as addBookingToFirestore,
} from '@/lib/firebase/firestore'; 
import type { Booking, ProviderService } from '@/lib/types';
import { Timestamp } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

// Helper function to get a server-side Firestore instance.
// Using a unique app name to avoid conflicts in serverless environments.
const getFirestoreInstance = () => {
    const app = initializeApp(firebaseConfig, `server-action-${Date.now()}`);
    return getFirestore(app);
}

export async function addService(
  service: Omit<ProviderService, 'id' | 'createdAt'>
) {
  const firestore = getFirestoreInstance();
  const { id, error } = await addServiceToFirestore(firestore, service);
  if (error) {
    throw new Error('Error al añadir el servicio');
  }
  revalidatePath('/dashboard/services');
  return { id };
}

export async function addBooking(
  bookingData: Omit<Booking, 'id' | 'createdAt' | 'status' | 'serviceName'>
) {
  const firestore = getFirestoreInstance();
  const { date, ...rest } = bookingData;
  const bookingWithTimestamp = {
    ...rest,
    date: Timestamp.fromDate(new Date(date)),
  };

  const { id, error } = await addBookingToFirestore(firestore, bookingWithTimestamp as any);
  if (error) {
    throw new Error('Error en la reserva');
  }
  // Revalidate paths for both client and provider
  revalidatePath('/profile');
  revalidatePath(`/dashboard/services`);
  return { id };
}

export async function updateBookingStatus(bookingId: string, status: 'confirmed' | 'cancelled') {
    const firestore = getFirestoreInstance();
    const { error } = await updateBookingStatusInFirestore(firestore, bookingId, status);

    if (error) {
        return { success: false, message: 'Error al actualizar el estado de la cita.' };
    }
    
    // Revalidate paths for both client and provider to see the update
    revalidatePath('/dashboard/services');
    revalidatePath('/profile');
    
    return { success: true, message: `La cita ha sido ${status === 'confirmed' ? 'confirmada' : 'cancelada'}.` };
}
