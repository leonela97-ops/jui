'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllServices } from '@/lib/firebase/firestore';
import type { ProviderService } from '@/lib/types';
import { getIconForService } from '@/lib/service-icons';
import { formatCurrency } from '@/lib/utils';
import { useFirebase } from '@/firebase/provider';


export function ServiceList() {
  const { firestore } = useFirebase();
  const [services, setServices] = useState<ProviderService[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firestore) return;
    const fetchServices = async () => {
      setIsLoading(true);
      const fetchedServices = await getAllServices(firestore);
      setServices(fetchedServices);
      setIsLoading(false);
    };

    fetchServices();
  }, [firestore]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-12 w-12 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-6 w-3/4 mb-2" />
              <Skeleton className="h-4 w-full" />
               <Skeleton className="h-4 w-1/2 mt-1" />
            </CardContent>
            <CardFooter className="flex-col items-start">
               <Skeleton className="h-8 w-24 mb-4" />
               <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }
  
  if (services.length === 0) {
    return (
      <div className="text-center col-span-full py-12">
        <h3 className="text-xl font-medium">No hay servicios disponibles en este momento.</h3>
        <p className="text-muted-foreground mt-2">Vuelve a intentarlo más tarde o sé el primero en ofrecer un servicio.</p>
      </div>
    )
  }


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {services.map((service) => (
        <Card key={service.id} className="flex flex-col transform hover:-translate-y-2 transition-transform duration-300 ease-in-out shadow-lg hover:shadow-2xl">
          <CardHeader className="items-start">
            <div className="bg-primary/10 p-3 rounded-lg">
              {getIconForService(service.name)}
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <h3 className="font-headline text-2xl mb-2">{service.name}</h3>
            <p className="text-muted-foreground line-clamp-3">{service.description}</p>
          </CardContent>
          <CardFooter className='flex-col items-start'>
            <div className="text-3xl font-bold mb-4">
              {formatCurrency(service.price)}
              <span className="text-sm font-normal text-muted-foreground">/{service.priceUnit === 'hourly' ? 'hora' : 'fijo'}</span>
            </div>
            <Button className='w-full' asChild>
              <Link href={`/services/${service.id}`}>Agendar Ahora</Link>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
