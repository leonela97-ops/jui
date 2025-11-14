import { doc, getDoc, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp, updateDoc, Firestore } from 'firebase/firestore';
import type { UserProfile, ProviderService, Booking } from '@/lib/types';

export async function getUserProfile(firestore: Firestore, uid: string): Promise<UserProfile | null> {
  if (!firestore) {
    console.error('Firestore is not initialized.');
    return null;
  }
  try {
    const userDocRef = doc(firestore, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      return { uid: userDocSnap.id, ...userDocSnap.data() } as UserProfile;
    } else {
      console.log('No such user document!');
      return null;
    }
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
}

export async function addService(firestore: Firestore, service: Omit<ProviderService, 'id' | 'createdAt'>): Promise<{id: string, error: null} | {id: null, error: Error}> {
  if (!firestore) return { id: null, error: new Error('Firestore not initialized') };
  try {
    const docRef = await addDoc(collection(firestore, 'services'), {
      ...service,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    console.error('Error adding service:', error);
    return { id: null, error: error as Error };
  }
}

export async function getServicesForProvider(firestore: Firestore, uid: string): Promise<ProviderService[]> {
  if (!firestore) return [];
  try {
    const q = query(collection(firestore, 'services'), where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    const services: ProviderService[] = [];
    querySnapshot.forEach((doc) => {
      services.push({ id: doc.id, ...doc.data() } as ProviderService);
    });
    return services;
  } catch (error) {
    console.error('Error getting services:', error);
    return [];
  }
}

export async function getAllServices(firestore: Firestore): Promise<ProviderService[]> {
  if (!firestore) {
    console.error('Firestore is not initialized.');
    return [];
  }
  try {
    const servicesCollection = collection(firestore, 'services');
    const servicesSnapshot = await getDocs(servicesCollection);
    
    const servicesPromises = servicesSnapshot.docs.map(async (doc) => {
      const service = { id: doc.id, ...doc.data() } as ProviderService;
      const providerProfile = await getUserProfile(firestore, service.uid);
      // Only show services from active providers
      if (providerProfile && providerProfile.role === 'provider' && providerProfile.status === 'active') {
        return service;
      }
      return null;
    });

    const services = (await Promise.all(servicesPromises)).filter(Boolean);
    return services as ProviderService[];
    
  } catch (error) {
    console.error('Error getting all services:', error);
    return [];
  }
}


export async function getServiceById(firestore: Firestore, id: string): Promise<ProviderService | null> {
  if (!firestore) return null;
    try {
        const serviceDocRef = doc(firestore, 'services', id);
        const serviceDocSnap = await getDoc(serviceDocRef);

        if (serviceDocSnap.exists()) {
            const serviceData = { id: serviceDocSnap.id, ...serviceDocSnap.data() } as ProviderService;
            
            // Check if provider is active before returning service
            const providerProfile = await getUserProfile(firestore, serviceData.uid);
            if (providerProfile && providerProfile.status === 'active') {
              return serviceData;
            }
            return null; // Provider is suspended or doesn't exist

        } else {
            console.log('No such service!');
            return null;
        }
    } catch (error) {
        console.error('Error getting service by ID:', error);
        return null;
    }
}

export async function addBooking(firestore: Firestore, booking: Omit<Booking, 'id' | 'createdAt' | 'status'>): Promise<{id: string, error: null} | {id: null, error: Error}> {
  if (!firestore) return { id: null, error: new Error('Firestore not initialized') };
  try {
    const docRef = await addDoc(collection(firestore, 'bookings'), {
      ...booking,
      status: 'pending', // All new bookings start as pending
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    console.error('Error adding booking:', error);
    return { id: null, error: error as Error };
  }
}

export async function getBookingsForProvider(firestore: Firestore, uid: string): Promise<Booking[]> {
  if (!firestore) return [];
  try {
    const q = query(collection(firestore, 'bookings'), where('providerId', '==', uid));
    const querySnapshot = await getDocs(q);
    const bookings: Booking[] = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() } as Booking);
    });
    // Sort by most recent date first
    return bookings.sort((a, b) => b.date.seconds - a.date.seconds);
  } catch (error) {
    console.error('Error getting bookings:', error);
    return [];
  }
}

export async function getBookingsForClient(firestore: Firestore, uid: string): Promise<Booking[]> {
    if (!firestore) return [];
    try {
        const q = query(collection(firestore, 'bookings'), where('clientId', '==', uid));
        const querySnapshot = await getDocs(q);
        const bookings: Booking[] = [];
        const serviceNameCache: {[key: string]: string} = {};

        // Denormalize service name for display
        for (const bookingDoc of querySnapshot.docs) {
            const booking = { id: bookingDoc.id, ...bookingDoc.data() } as Booking;
            
            // Cache service names to avoid multiple lookups for the same service
            if (!serviceNameCache[booking.serviceId]) {
                const service = await getServiceById(firestore, booking.serviceId);
                serviceNameCache[booking.serviceId] = service ? service.name : 'Servicio Desconocido';
            }
            // Add serviceName to the booking object for easier display
            (booking as any).serviceName = serviceNameCache[booking.serviceId];

            bookings.push(booking);
        }
        // Sort by most recent date first
        return bookings.sort((a, b) => b.date.seconds - a.date.seconds);
    } catch (error) {
        console.error('Error getting client bookings:', error);
        return [];
    }
}

export async function updateBookingStatus(firestore: Firestore, bookingId: string, status: 'confirmed' | 'cancelled'): Promise<{error: null} | {error: Error}> {
    if (!firestore) return { error: new Error('Firestore not initialized') };
    try {
        const bookingRef = doc(firestore, 'bookings', bookingId);
        await updateDoc(bookingRef, { status });
        return { error: null };
    } catch (error) {
        console.error('Error updating booking status:', error);
        return { error: error as Error };
    }
}
