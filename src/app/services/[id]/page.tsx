'use client';

import { useEffect, useState } from 'react';
import { getServiceById } from '@/lib/firebase/firestore';
import { addBooking as addBookingAction } from '@/app/actions';
import type { ProviderService } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Calendar as CalendarIcon, Clock, DollarSign, Info, Loader2, CreditCard, Landmark, Wallet, MapPin, ShieldOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase/provider';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Link from 'next/link';
import { getIconForService } from '@/lib/service-icons';


const generateTimeSlots = () => {
    const slots = [];
    for (let i = 9; i <= 17; i++) {
        slots.push(`${i.toString().padStart(2, '0')}:00`);
        if (i < 17) slots.push(`${i.toString().padStart(2, '0')}:30`);
    }
    return slots;
};

export default function ServiceDetailPage({ params }: { params: { id: string } }) {
  const { user, firestore } = useFirebase();
  const [service, setService] = useState<ProviderService | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string | undefined>();
  const [paymentMethod, setPaymentMethod] = useState<string>('cash');
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

  const { toast } = useToast();
  const router = useRouter();


  useEffect(() => {
    if (!firestore) return;
    async function fetchService() {
      try {
        const serviceData = await getServiceById(firestore, params.id);
        if (serviceData) {
          setService(serviceData);
        } else {
          setError('Este servicio ya no está disponible o el proveedor ha sido suspendido.');
        }
      } catch (e) {
        setError('Ocurrió un error al cargar el servicio.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchService();
  }, [params.id, firestore]);

  const handleBookingRequest = () => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Debes iniciar sesión',
            description: 'Para agendar una cita, primero debes iniciar sesión o crear una cuenta.',
            action: <Button onClick={() => router.push('/login')}>Iniciar Sesión</Button>
        });
        return;
    }

    if (!date || !time) {
        toast({
            variant: 'destructive',
            title: 'Faltan datos',
            description: 'Por favor, selecciona una fecha y una hora para continuar.',
        });
        return;
    }

    setIsPaymentDialogOpen(true);
  };


  const handleBookingConfirmation = async () => {
    if (!user || !date || !time || !service) return;

    setIsBooking(true);

    const [hours, minutes] = time.split(':');
    const bookingDate = new Date(date);
    bookingDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const bookingData = {
        clientId: user.uid,
        providerId: service.uid,
        serviceId: service.id,
        date: bookingDate.toISOString(),
        paymentMethod: paymentMethod,
    };

    try {
        await addBookingAction(bookingData);
        
        setIsBooking(false);
        setIsPaymentDialogOpen(false);

        toast({
            title: '¡Cita pre-agendada!',
            description: `Has solicitado una cita para ${service?.name} el ${date.toLocaleDateString()} a las ${time}. Recibirás una confirmación pronto.`,
        });
        router.push('/profile');
    } catch (error) {
        setIsBooking(false);
        toast({
            variant: 'destructive',
            title: 'Error en la reserva',
            description: 'Hubo un problema al guardar tu cita. Por favor, intenta de nuevo.',
        });
    }
  };

  const handleMercadoPagoFlow = () => {
    // In a real scenario, you would generate a payment preference here
    // and redirect the user to the checkout URL provided by Mercado Pago.
    // For now, we just close the dialog and create the booking as pending.
    handleBookingConfirmation();
  }

  if (isLoading) {
    return (
      <div className="container py-12">
        <div className="grid md:grid-cols-2 gap-12">
            <div>
                <Skeleton className="h-10 w-3/4 mb-4" />
                <Skeleton className="h-6 w-full mb-2" />
                <Skeleton className="h-6 w-5/6 mb-6" />
                <div className="flex items-center gap-8">
                    <Skeleton className="h-12 w-32" />
                    <Skeleton className="h-12 w-32" />
                </div>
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
        <div className="container flex min-h-[calc(100vh-200px)] items-center justify-center text-center py-12">
            <Alert variant="destructive" className='max-w-md'>
                <ShieldOff className="h-4 w-4" />
                <AlertTitle>Servicio no disponible</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
                <Button variant="outline" className="mt-4" onClick={() => router.push('/')}>Volver al inicio</Button>
            </Alert>
        </div>
    );
  }

  if (!service) return null;

  const timeSlots = generateTimeSlots();

  return (
    <div className="container py-12">
        <div className="grid md:grid-cols-5 gap-12 items-start">
            <div className="md:col-span-3">
                <Card className='overflow-hidden'>
                    <CardHeader className='bg-muted/30 p-8'>
                        <div className="flex items-start gap-4">
                            <div className="bg-primary/10 p-4 rounded-lg">
                                {getIconForService(service.name, 'w-10 h-10 text-primary')}
                            </div>
                            <div>
                                <CardTitle className="text-4xl font-headline mb-2">{service.name}</CardTitle>
                                <CardDescription className="text-lg">{service.description}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8 grid gap-4 text-md">
                        <div className="flex items-center gap-4">
                            <DollarSign className="h-5 w-5 text-muted-foreground" />
                            <span className="font-bold text-xl">${service.price}</span>
                            <span className="text-muted-foreground">/{service.priceUnit === 'hourly' ? 'por hora' : 'tarifa fija'}</span>
                        </div>
                         <div className="flex items-center gap-4">
                            <MapPin className="h-5 w-5 text-muted-foreground" />
                            <span className="font-medium">{service.location}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <Info className="h-5 w-5 text-muted-foreground" />
                            <span className="text-muted-foreground">La disponibilidad puede variar. La coordinación final se hace con el proveedor.</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="md:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CalendarIcon />
                            Agendar una Cita
                        </CardTitle>
                        <CardDescription>Selecciona una fecha y hora disponibles.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <Label className='mb-2 block'>Fecha</Label>
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md border p-0"
                                disabled={(day) => day < new Date(new Date().setDate(new Date().getDate() - 1))}
                            />
                        </div>
                         <div>
                            <Label>Hora</Label>
                            <Select onValueChange={setTime} value={time}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona una hora" />
                                </SelectTrigger>
                                <SelectContent>
                                    {timeSlots.map(slot => (
                                        <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                    <CardFooter>
                         <Button className="w-full" size="lg" onClick={handleBookingRequest}>
                            Solicitar Cita
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>

        <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Confirmación y Pago</DialogTitle>
                    <DialogDescription>
                        Estás a un paso de agendar tu cita para <strong>{service.name}</strong>. Por favor, selecciona tu método de pago preferido.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                        <div className="flex items-center space-x-2 p-4 border rounded-md has-[:checked]:bg-muted has-[:checked]:border-primary">
                            <RadioGroupItem value="cash" id="r-cash" />
                            <Label htmlFor="r-cash" className="flex-1 cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <Wallet className="w-5 h-5" />
                                    <span className='font-bold'>Efectivo en el lugar</span>
                                </div>
                                <p className="text-xs text-muted-foreground pl-8 mt-1">Paga directamente al proveedor al momento del servicio.</p>
                            </Label>
                        </div>
                        <div className="flex items-center space-x-2 p-4 border rounded-md has-[:checked]:bg-muted has-[:checked]:border-primary">
                            <RadioGroupItem value="transfer" id="r-transfer" />
                            <Label htmlFor="r-transfer" className="flex-1 cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <Landmark className="w-5 h-5" />
                                    <span className='font-bold'>Transferencia Bancaria</span>
                                </div>
                                <div className="text-xs text-muted-foreground pl-8 mt-2">
                                    <p>Banco: Banco Ejemplo</p>
                                    <p>CBU: 0000111122223333444455</p>
                                    <p>Alias: JUI.SERVICIOS.MP</p>
                                    <p className='mt-1 italic'>No olvides enviar el comprobante.</p>
                                </div>
                            </Label>
                        </div>
                         <div className="flex items-center space-x-2 p-4 border rounded-md has-[:checked]:bg-muted has-[:checked]:border-primary">
                            <RadioGroupItem value="mercadopago" id="r-mp" />
                            <Label htmlFor="r-mp" className="flex-1 cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <CreditCard className="w-5 h-5" />
                                    <span className='font-bold'>Mercado Pago</span>
                                </div>
                                 <p className="text-xs text-muted-foreground pl-8 mt-1">Serás redirigido para completar el pago de forma segura.</p>
                            </Label>
                        </div>
                    </RadioGroup>
                </div>
                <DialogFooter>
                    {paymentMethod === 'mercadopago' ? (
                        <Button asChild className="w-full" onClick={handleMercadoPagoFlow}>
                            <Link href="https://link.mercadopago.com.ar/juiservicios" target="_blank">
                                Ir a Pagar ${service.price}
                            </Link>
                        </Button>
                    ) : (
                        <Button type="button" onClick={handleBookingConfirmation} disabled={isBooking} className="w-full">
                            {isBooking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Agendar y Notificar Pago
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
