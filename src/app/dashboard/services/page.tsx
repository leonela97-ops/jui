'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase/provider';
import { getUserProfile, getServicesForProvider, getBookingsForProvider } from '@/lib/firebase/firestore';
import type { UserProfile, ProviderService, Booking } from '@/lib/types';
import { AddServiceForm } from '@/components/add-service-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { List, ClipboardList, PackagePlus, CalendarClock, BadgeDollarSign, Clock, Calendar as CalendarIcon, AlertCircle, TrendingUp, Handshake, Megaphone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { updateBookingStatus } from '@/app/actions';

export default function ServicesDashboardPage() {
  const { user, firestore, isUserLoading } = useFirebase();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [services, setServices] = useState<ProviderService[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
        router.push('/login');
        return;
    }
    if (!firestore) {
      setError('Servicio de base de datos no disponible.');
      setIsLoading(false);
      return;
    }
      
    const loadData = async () => {
        try {
            const profile = await getUserProfile(firestore, user.uid);
            if (profile) {
              if (profile.role !== 'provider') {
                // If the user is not a provider, they shouldn't be here.
                router.push('/profile');
              } else {
                setUserProfile(profile);
                await fetchData(user.uid);
              }
            } else {
              // This can happen if the user has auth but no profile doc yet
              router.push('/register/role');
            }
          } catch (e) {
            console.error(e)
            setError('Error al cargar el perfil.');
          } finally {
            setIsLoading(false);
          }
    }
    loadData();

  }, [user, isUserLoading, router, firestore]);
  
  const fetchData = async (uid: string) => {
    if (!firestore) return;
    // We set loading to true here to show skeleton on re-fetch
    setIsLoading(true);
    const [providerServices, providerBookings] = await Promise.all([
      getServicesForProvider(firestore, uid),
      getBookingsForProvider(firestore, uid)
    ]);
    setServices(providerServices);
    setBookings(providerBookings);
    setIsLoading(false);
  };

  const handleBookingStatusUpdate = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    await updateBookingStatus(bookingId, status);
    // Refresh the bookings list
    if(userProfile) {
        fetchData(userProfile.uid);
    }
  }

  const handleServiceAdded = () => {
    if(userProfile) {
        fetchData(userProfile.uid);
    }
  }

  if (isLoading || isUserLoading) {
    return (
        <div className="container py-12">
            <Skeleton className="h-12 w-1/3 mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
                <div>
                    <Skeleton className="h-96 w-full" />
                </div>
            </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="container py-12">
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        </div>
    );
  }

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service ? service.name : 'Servicio Desconocido';
  }
  
  const getBadgeVariant = (status: 'pending' | 'confirmed' | 'cancelled') => {
    switch (status) {
      case 'confirmed':
        return 'default';
      case 'cancelled':
        return 'destructive';
      case 'pending':
      default:
        return 'secondary';
    }
  }

  return (
    <div className="container py-12">
      <h1 className="font-headline text-4xl font-bold mb-2 tracking-tight">Panel de Proveedor</h1>
      <p className='text-muted-foreground mb-8'>Bienvenido de nuevo, {userProfile?.displayName}.</p>

      {userProfile?.status === 'suspended' && (
          <Alert variant="destructive" className="mb-8">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Cuenta Suspendida</AlertTitle>
              <AlertDescription>
                  Tu cuenta ha sido suspendida. Tus servicios no son visibles para los clientes y no puedes recibir nuevas reservas. Por favor, contacta a <strong>JUI SERVICIOS</strong> para regularizar tu situación.
              </AlertDescription>
          </Alert>
      )}

      {userProfile?.status === 'active' && (
         <Card className="mb-8 bg-gradient-to-r from-blue-50 to-gray-50 dark:from-blue-950/30 dark:to-gray-950/30 border-blue-100 dark:border-blue-900">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                    <TrendingUp /> ¡Tu cuenta está activa!
                </CardTitle>
            </CardHeader>
             <CardContent>
                <p className="text-muted-foreground mb-4">Tus servicios están visibles y puedes recibir reservas. Para mantener tu cuenta activa, recuerda gestionar las comisiones de tus citas completadas.</p>
                <Button>
                    <Handshake className='mr-2' /> Ver mis comisiones
                </Button>
            </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarClock /> Mis Citas Recibidas
                    </CardTitle>
                    <CardDescription>
                        Estas son las próximas citas que tus clientes han solicitado.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     {bookings.length > 0 ? (
                        <ul className="space-y-4">
                            {bookings.map(booking => (
                                <li key={booking.id} className="p-4 border rounded-lg bg-muted/20">
                                    <div className="flex justify-between items-start">
                                      <div>
                                          <h3 className="font-bold text-lg">{getServiceName(booking.serviceId)}</h3>
                                          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                            <CalendarIcon className="w-4 h-4" /> 
                                            {new Date(booking.date.seconds * 1000).toLocaleDateString()}
                                            <Clock className="w-4 h-4 ml-2" />
                                            {new Date(booking.date.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                          </p>
                                          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                            <BadgeDollarSign className="w-4 h-4" />
                                            Método de pago: {booking.paymentMethod}
                                          </p>
                                      </div>
                                      <Badge variant={getBadgeVariant(booking.status)}>{booking.status}</Badge>
                                    </div>
                                    {booking.status === 'pending' && (
                                        <div className="mt-4 flex gap-2">
                                            <Button size="sm" onClick={() => handleBookingStatusUpdate(booking.id, 'confirmed')}>Confirmar</Button>
                                            <Button size="sm" variant="destructive" onClick={() => handleBookingStatusUpdate(booking.id, 'cancelled')}>Rechazar</Button>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-12 border-2 border-dashed rounded-lg">
                            <CalendarClock className="mx-auto h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-2 text-sm font-medium text-foreground">No tienes citas agendadas</h3>
                            <p className="mt-1 text-sm text-muted-foreground">Cuando un cliente agende una cita, la verás aquí.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <List /> Mis Servicios Publicados
                    </CardTitle>
                    <CardDescription>
                        Aquí puedes ver y gestionar los servicios que has publicado en la plataforma.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {services.length > 0 ? (
                        <ul className="space-y-4">
                            {services.map(service => (
                                <li key={service.id} className="p-4 border rounded-lg flex justify-between items-center bg-muted/20">
                                    <div>
                                        <h3 className="font-bold text-lg">{service.name}</h3>
                                        <p className="text-sm text-muted-foreground">{service.description}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-lg">${service.price}</p>
                                        <p className="text-xs text-muted-foreground">/{service.priceUnit === 'hourly' ? 'hora' : 'fijo'}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-12 border-2 border-dashed rounded-lg">
                            <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-2 text-sm font-medium text-foreground">No tienes servicios publicados</h3>
                            <p className="mt-1 text-sm text-muted-foreground">Utiliza el formulario para añadir tu primer servicio.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="space-y-8">
            <Card className={userProfile?.status === 'suspended' ? 'opacity-50 pointer-events-none' : ''}>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <PackagePlus /> Añadir Nuevo Servicio
                    </CardTitle>
                    <CardDescription>
                        Publica un nuevo servicio para que los clientes puedan encontrarte.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {userProfile && <AddServiceForm uid={userProfile.uid} onServiceAdded={handleServiceAdded} />}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Megaphone /> Anuncios Publicitarios
                    </CardTitle>
                    <CardDescription>
                        Destaca tus servicios y llega a más clientes.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className='text-sm text-muted-foreground mb-4'>
                        Aumenta tu visibilidad en la plataforma apareciendo en la sección de "Servicios Destacados" de la página principal.
                    </p>
                    <Button className='w-full'>Crear mi Campaña</Button>
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}
