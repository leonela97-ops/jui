'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { signInWithGoogle, signInWithFacebook, handleRedirectResult } from '@/lib/firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useFirebase } from '@/firebase/provider';
import { getUserProfile } from '@/lib/firebase/firestore';

const GoogleIcon = () => (
  <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const FacebookIcon = () => (
    <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v7.028C18.343 21.128 22 16.991 22 12z"></path>
    </svg>
);

export default function LoginPage() {
  const { auth, firestore, user: currentUser, isUserLoading } = useFirebase();
  const [isLoading, setIsLoading] = useState<'google' | 'facebook' | 'redirect' | null>('redirect');
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) {
        // Still checking auth state, do nothing
        return;
    }

    if (currentUser) {
        // User is already logged in, redirect to profile
        router.push('/profile');
        return;
    }
    
    // If not logged in and not loading, handle redirect result
    if (!auth || !firestore) {
        setIsLoading(null);
        return;
    }

    const checkRedirect = async () => {
        try {
            const { user, error } = await handleRedirectResult(auth);
            
            if (user) {
                // A user signed in via redirect. Check if they have a profile.
                const userProfile = await getUserProfile(firestore, user.uid);
                if (userProfile && userProfile.role) {
                    // Existing user, go to profile
                    toast({ title: '¡Bienvenido de nuevo!', description: 'Has iniciado sesión correctamente.' });
                    router.push('/profile');
                } else {
                    // New user, go to role selection
                    router.push('/register/role');
                }
            } else if (error) {
                handleAuthError(error);
                setIsLoading(null);
            } else {
                // No redirect result, ready for user to click a button
                setIsLoading(null);
            }
        } catch (e) {
            handleAuthError(e as Error);
            setIsLoading(null);
        }
    };

    checkRedirect();
  // We only want to run this once on mount after initial user check
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUserLoading]);


  const handleSignIn = async (provider: 'google' | 'facebook') => {
    if (!auth) {
      toast({ variant: 'destructive', title: 'Error', description: 'Servicios de Firebase no disponibles.' });
      return;
    }
    
    setIsLoading(provider);
    const signInFunction = provider === 'google' ? signInWithGoogle : signInWithFacebook;

    try {
        await signInFunction(auth);
        // On success, the page will redirect, so no need to do anything here.
        // We set loading to 'redirect' to show a spinner while redirection happens.
        setIsLoading('redirect'); 
    } catch (error) {
        handleAuthError(error as Error);
        setIsLoading(null);
    }
  };

  const handleAuthError = (error: Error) => {
    let description = 'Ocurrió un error inesperado. Por favor, intenta de nuevo.';
    if (error instanceof FirebaseError) {
      switch (error.code) {
        case 'auth/operation-not-allowed':
          description = 'El inicio de sesión con este método no está habilitado. Contacta al administrador.';
          break;
        case 'auth/account-exists-with-different-credential':
          description = 'Ya existe una cuenta con el mismo email pero con un método de inicio de sesión diferente.';
          break;
        case 'auth/popup-closed-by-user':
          description = 'El proceso de inicio de sesión fue cancelado.';
          break;
        case 'auth/cancelled-popup-request':
        case 'auth/popup-blocked':
          description = 'El popup de inicio de sesión fue bloqueado por el navegador. Por favor, habilita las ventanas emergentes.';
          break;
        default:
          description = `No se pudo iniciar sesión. Código: ${error.code}`;
          break;
      }
    }
    console.error("Authentication error:", error);
    toast({ variant: 'destructive', title: 'Error al iniciar sesión', description });
  }

  if (isUserLoading || isLoading === 'redirect') {
    return (
        <div className="container flex min-h-[calc(100vh-145px)] items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin" />
        </div>
    )
  }

  return (
    <div className="container flex min-h-[calc(100vh-145px)] items-center justify-center py-12">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader className='text-center'>
          <CardTitle className="text-2xl">Accede a tu Cuenta</CardTitle>
          <CardDescription>
            Usa tu cuenta de Google o Facebook para ingresar o registrarte.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={() => handleSignIn('google')}
              disabled={!!isLoading}
            >
              {isLoading === 'google' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GoogleIcon />}
              Continuar con Google
            </Button>
            <Button 
              variant="outline" 
              className="w-full bg-[#1877F2] text-white hover:bg-[#1877F2]/90 hover:text-white"
              onClick={() => handleSignIn('facebook')}
              disabled={!!isLoading}
            >
              {isLoading === 'facebook' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FacebookIcon />}
              Continuar con Facebook
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
