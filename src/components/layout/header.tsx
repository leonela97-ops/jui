'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Cloud, Menu, User, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase } from '@/firebase/provider';
import { signOut } from '@/lib/firebase/auth';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';


export function Header() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { user, auth, isUserLoading } = useFirebase();
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/');
  };

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderAuthButtons = () => {
    if (!isMounted || isUserLoading) {
      return (
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24" />
        </div>
      );
    }
    
    if (user) {
      return (
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link href="/profile">
              <User className="mr-2 h-4 w-4" />
              Mi Perfil
            </Link>
          </Button>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      );
    }

    return (
       <>
        <Button asChild>
          <Link href="/login">Acceder</Link>
        </Button>
      </>
    );
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isScrolled ? 'bg-background/95 shadow-md backdrop-blur-sm' : 'bg-transparent'
      )}
    >
      <div className="container flex h-20 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Cloud className="h-8 w-8 text-primary" />
          <span className="font-headline text-2xl font-bold text-primary">JUI SERVICIOS</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/#services" className="text-sm font-medium transition-colors hover:text-primary">
            Servicios
          </Link>
          <Link href="/#testimonials" className="text-sm font-medium transition-colors hover:text-primary">
            Testimonios
          </Link>
          <Link href="/login" className="text-sm font-medium transition-colors hover:text-primary">
            Ofrecer Servicios
          </Link>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {renderAuthButtons()}
        </div>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </div>
    </header>
  );
}
