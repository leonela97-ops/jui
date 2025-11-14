'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addService } from '@/app/actions';
import type { ProviderService } from '@/lib/types';

const serviceFormSchema = z.object({
  name: z.string().min(3, { message: 'El nombre debe tener al menos 3 caracteres.' }),
  description: z.string().min(10, { message: 'La descripción debe tener al menos 10 caracteres.' }),
  location: z.string().min(3, { message: 'La ubicación debe tener al menos 3 caracteres.' }),
  price: z.coerce.number().min(0, { message: 'El precio debe ser un número positivo.' }),
  priceUnit: z.enum(['hourly', 'fixed'], {
    required_error: 'Debes seleccionar una unidad de precio.',
  }),
});

type ServiceFormValues = z.infer<typeof serviceFormSchema>;

interface AddServiceFormProps {
  uid: string;
  onServiceAdded: () => void;
}

export function AddServiceForm({ uid, onServiceAdded }: AddServiceFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: '',
      description: '',
      location: '',
      price: 0,
      priceUnit: 'fixed',
    },
  });

  async function onSubmit(data: ServiceFormValues) {
    setIsLoading(true);

    try {
      const serviceData = {
        uid,
        name: data.name,
        description: data.description,
        location: data.location,
        price: data.price,
        priceUnit: data.priceUnit,
      };

      await addService(serviceData);
      
      toast({
        title: '¡Servicio añadido!',
        description: 'Tu nuevo servicio ha sido publicado exitosamente.',
      });

      form.reset();
      onServiceAdded();

    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error al añadir el servicio',
        description:
          'Hubo un problema al guardar tu servicio. Por favor, intenta de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre del Servicio</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: Corte de pelo para caballero"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe tu servicio en detalle..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ubicación</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Av. Siempreviva 742" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Precio ($)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Ej: 2500" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="priceUnit"
            render={({ field }) => (
              <FormItem className="pt-2">
                <FormLabel className="mb-3 block">Unidad de cobro</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex space-x-4"
                  >
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <RadioGroupItem value="fixed" />
                      </FormControl>
                      <FormLabel className="font-normal">Fijo</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <RadioGroupItem value="hourly" />
                      </FormControl>
                      <FormLabel className="font-normal">Por Hora</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Añadir Servicio
        </Button>
      </form>
    </Form>
  );
}
