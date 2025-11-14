'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase/provider';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User as UserIcon, Briefcase } from 'lucide-react';
import { createUserProfile } from '@/lib/firebase/auth';

export default function RoleSelectionPage() {
  const { user, firestore, isUserLoading } = useFirebase();
  const [role, setRole] = useState<'client' | 'provider' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // If auth is still loading, do nothing.
    if (isUserLoading) return;
    
    // If no user is logged in, redirect to the login page.
    if (!user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleRoleSubmit = async () => {
    if (!role) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Por favor, selecciona un rol.',
      });
      return;
    }
    if (!user || !firestore) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo conectar a Firebase. Intenta de nuevo.',
      });
      return;
    }

    setIsLoading(true);
    const { success, error } = await createUserProfile(firestore, user, role);
    setIsLoading(false);

    if (success) {
      toast({
        title: '¡Perfil completado!',
        description: 'Tu cuenta ha sido configurada correctamente.',
      });
      router.push('/profile');
    } else {
      toast({
        variant: 'destructive',
        title: 'Error al guardar el rol',
        description: error?.message || 'Ocurrió un error. Por favor, intenta de nuevo.',
      });
    }
  };

  if (isUserLoading || !user) {
    return (
      <div className="container flex min-h-[calc(100vh-145px)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container flex min-h-[calc(100vh-145px)] items-center justify-center py-12">
      <Card className="mx-auto max-w-md w-full">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Un último paso...</CardTitle>
          <CardDescription>
            ¡Hola, {user.displayName}! Para completar tu perfil, dinos cómo usarás JUI SERVICIOS.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={role ?? ''}
            onValueChange={(value: 'client' | 'provider') => setRole(value)}
            className="grid grid-cols-1 gap-4"
          >
            <Label htmlFor="role-client" className={`flex flex-col items-center justify-center rounded-md border-2 p-4 hover:border-primary cursor-pointer transition-colors ${role === 'client' ? 'border-primary bg-primary/5' : 'border-muted'}`}>
                <RadioGroupItem value="client" id="role-client" className="sr-only" />
                <UserIcon className="w-12 h-12 mb-2 text-primary" />
                <span className="font-bold text-lg">Soy un Cliente</span>
                <p className="text-sm text-muted-foreground">Quiero encontrar y contratar servicios.</p>
            </Label>
            <Label htmlFor="role-provider" className={`flex flex-col items-center justify-center rounded-md border-2 p-4 hover:border-primary cursor-pointer transition-colors ${role === 'provider' ? 'border-primary bg-primary/5' : 'border-muted'}`}>
                <RadioGroupItem value="provider" id="role-provider" className="sr-only" />
                <Briefcase className="w-12 h-12 mb-2 text-primary" />
                <span className="font-bold text-lg">Soy un Proveedor</span>
                <p className="text-sm text-muted-foreground">Quiero ofrecer mis servicios a la comunidad.</p>
            </Label>
          </RadioGroup>
        </CardContent>
        <CardFooter>
          <Button
            className="w-full"
            onClick={handleRoleSubmit}
            disabled={!role || isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Continuar
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
