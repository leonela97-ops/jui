'use client';

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// This page is deprecated and now redirects to /login.
export default function RegisterPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace('/login');
    }, [router]);

    return (
        <div className="container flex min-h-[calc(100vh-145px)] items-center justify-center py-12">
            <p>Redirigiendo a la página de acceso...</p>
        </div>
    );
}
