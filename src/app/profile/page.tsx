'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase/provider';
import { getUserProfile, getBookingsForClient } from '@/lib/firebase/firestore';
import type { UserProfile, Booking } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Shield, LayoutDashboard, MoveRight, CheckCircle, AlertCircle, CalendarDays, Clock, BadgeDollarSign, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ProfilePage() {
  const { user, isUserLoading, firestore } = useFirebase();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (!firestore) {
      setIsLoading(false);
      return;
    }

    const fetchProfileData = async () => {
      const profile = await getUserProfile(firestore, user.uid);
      
      if (!profile || !profile.role) {
        // If profile is incomplete, redirect to role selection
        router.push('/register/role');
        return;
      }

      setUserProfile(profile);
      if (profile?.role === 'client') {
          const clientBookings = await getBookingsForClient(firestore, user.uid);
          setBookings(clientBookings);
      }
      setIsLoading(false);
    }
    
    fetchProfileData();

  }, [user, isUserLoading, router, firestore]);

  if (isLoading || isUserLoading) {
    return (
      <div className="container grid max-w-4xl gap-8 px-4 py-12 md:grid-cols-3 md:px-6">
        <div className="md:col-span-1">
          <Card>
            <CardHeader className="items-center text-center">
              <Skeleton className="h-24 w-24 rounded-full" />
              <Skeleton className="h-8 w-48 mt-4" />
              <Skeleton className="h-5 w-32 mt-2" />
            </CardHeader>
            <CardContent className="grid gap-4 mt-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-6 w-6" />
                  <Skeleton className="h-5 w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <div className="space-y-8 md:col-span-2">
           <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return null; // Should be handled by the redirect
  }

  const getInitials = (displayName: string | null) => {
    if (!displayName) return '...';
    const names = displayName.split(' ');
    if (names.length > 1) {
      return `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
    }
    return displayName.charAt(0).toUpperCase();
  };

  const getRoleDisplayName = (role: 'client' | 'provider') => {
    const roles = {
      client: 'Cliente',
      provider: 'Proveedor'
    };
    return roles[role] || 'Usuario';
  }

  const getStatusInfo = (status?: 'active' | 'suspended') => {
    if (!status) return null;
    if (status === 'active') {
      return {
        text: 'Activo',
        icon: <CheckCircle className="mr-1 h-4 w-4 text-green-500" />,
        variant: 'secondary'
      };
    }
    return {
      text: 'Suspendido',
      icon: <AlertCircle className="mr-1 h-4 w-4 text-red-500" />,
      variant: 'destructive'
    };
  }

  const statusInfo = userProfile.role === 'provider' ? getStatusInfo(userProfile.status) : null;

  return (
    <div className="container grid max-w-5xl gap-12 px-4 py-12 md:grid-cols-3 md:px-6 items-start">
      <div className="md:col-span-1">
        <Card className="w-full shadow-lg">
          <CardHeader className="items-center text-center bg-muted/30 p-6">
            <Avatar className="h-24 w-24 mb-4">
              {userProfile.photoURL && <AvatarImage src={userProfile.photoURL} alt={userProfile.displayName || 'Avatar'} />}
              <AvatarFallback>{getInitials(userProfile.displayName)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl font-headline">
              {userProfile.displayName}
            </CardTitle>
            <div className="flex items-center gap-2 mt-2">
               <Badge variant={userProfile.role === 'provider' ? 'default' : 'secondary'}>
                  {getRoleDisplayName(userProfile.role)}
                </Badge>
                {statusInfo && (
                  <Badge variant={statusInfo.variant as any} className='flex items-center'>
                    {statusInfo.icon}
                    {statusInfo.text}
                  </Badge>
                )}
            </div>
          </CardHeader>
          <CardContent className="p-6 grid gap-4">
            <div className="flex items-center gap-4">
              <User className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">{userProfile.displayName}</span>
            </div>
            <div className="flex items-center gap-4">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">{userProfile.email}</span>
            </div>
            <div className="flex items-center gap-4">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm capitalize">{getRoleDisplayName(userProfile.role)}</span>
            </div>
          </CardContent>
          {userProfile.role === 'provider' && (
            <CardFooter className='p-4 bg-muted/30 border-t'>
              <Button asChild className='w-full'>
                <Link href="/dashboard/services">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Ir al Panel de Proveedor
                  <MoveRight className="ml-auto h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
      
      {userProfile.role === 'client' && (
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarDays /> Mis Citas Agendadas
                    </CardTitle>
                    <CardDescription>
                        Aquí puedes ver el historial de los servicios que has solicitado.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     {bookings.length > 0 ? (
                        <ul className="space-y-4">
                            {bookings.map(booking => (
                                <li key={booking.id} className="p-4 border rounded-lg bg-muted/20">
                                    <div className="flex justify-between items-start">
                                      <div>
                                          <h3 className="font-bold text-lg">{booking.serviceName}</h3>
                                          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                            <CalendarDays className="w-4 h-4" /> 
                                            {new Date(booking.date.seconds * 1000).toLocaleDateString()}
                                            <Clock className="w-4 h-4 ml-2" />
                                            {new Date(booking.date.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                          </p>
                                          <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                            <BadgeDollarSign className="w-4 h-4" />
                                            Pago: {booking.paymentMethod}
                                          </p>
                                      </div>
                                      <Badge variant={booking.status === 'confirmed' ? 'default' : booking.status === 'cancelled' ? 'destructive' : 'secondary'}>{booking.status}</Badge>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-12 border-2 border-dashed rounded-lg">
                            <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-2 text-sm font-medium">No tienes citas agendadas</h3>
                            <p className="mt-1 text-sm text-muted-foreground">Cuando agendes una cita, la verás aquí.</p>
                            <Button variant="outline" className='mt-4' asChild><Link href="/">Explorar Servicios</Link></Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
}
