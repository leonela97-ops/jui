import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  MoveRight,
  Heart,
  Star,
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ServiceList } from '@/components/service-list';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const getPlaceholderImage = (id: string) => {
  return PlaceHolderImages.find(p => p.id === id);
};

function HeroSection() {
  const heroImage = getPlaceholderImage('hero-background');
  return (
    <section id="home" className="relative w-full h-[80vh] min-h-[600px] flex items-center justify-center text-center overflow-hidden">
      {heroImage && (
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          fill
          className="object-cover"
          priority
          data-ai-hint={heroImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="relative z-10 container px-4 md:px-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <h1 className="font-headline text-5xl md:text-7xl lg:text-8xl tracking-tight text-foreground drop-shadow-lg">
            Tu Tiempo, Tus Reglas. Contrata Servicios Fácilmente.
          </h1>
          <p className="font-body text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto drop-shadow-md">
            Encuentra y agenda citas con los mejores profesionales cerca de ti. Desde clases de tenis hasta peluquería, JUI SERVICIOS lo tiene todo.
          </p>
          <div className="flex justify-center">
            <Button size="lg" asChild>
              <a href="#services">
                Explorar Servicios
                <MoveRight className="ml-2" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section id="services" className="py-20 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight">Servicios Destacados</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Descubre lo que nuestros profesionales pueden hacer por ti.
          </p>
        </div>
        <ServiceList />
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      id: 1,
      name: 'Laura Gómez',
      role: 'Cliente Satisfecha',
      avatarId: 'avatar-laura',
      quote: '¡La mejor plataforma! Encontré una profesora de yoga increíble cerca de mi casa en minutos. La facilidad para agendar y pagar es espectacular. ¡Totalmente recomendado!'
    },
    {
      id: 2,
      name: 'Carlos Rivas',
      role: 'Emprendedor',
      avatarId: 'avatar-carlos',
      quote: 'La comodidad de agendar un corte de pelo desde mi oficina no tiene precio. El servicio fue excelente, el profesional muy puntual y el pago fue transparente. Una experiencia de 10.'
    },
     {
      id: 3,
      name: 'Ana Fernández',
      role: 'Madre y Profesional',
      avatarId: 'avatar-ana',
      quote: 'Como madre ocupada, esta app es mi salvación. Contraté un servicio de limpieza profunda para mi hogar mientras estaba en una reunión. ¡Mi casa quedó impecable!'
    }
  ]

  return (
    <section id="testimonials" className="py-20 lg:py-32 bg-secondary/30">
      <div className="container px-4 md:px-6">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h2 className="font-headline text-4xl md:text-5xl flex items-center justify-center gap-4 font-bold tracking-tight">
            <Heart className="w-10 h-10 text-primary" />
            La confianza de nuestros clientes
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Nos encanta por la simplicidad, seguridad y la calidad de los profesionales que encuentras en nuestra plataforma.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map(testimonial => {
            const avatar = getPlaceholderImage(testimonial.avatarId)
            return (
              <Card key={testimonial.id} className="flex flex-col items-center text-center p-8 transform hover:-translate-y-2 transition-transform duration-300 ease-in-out shadow-lg hover:shadow-2xl">
                <Avatar className="w-20 h-20 mb-4 border-4 border-primary/20">
                  {avatar && <AvatarImage src={avatar.imageUrl} alt={avatar.description} data-ai-hint={avatar.imageHint} />}
                  <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground italic">"{testimonial.quote}"</p>
                </CardContent>
                <CardFooter className="flex-col items-center border-t pt-4 mt-4">
                  <h3 className="font-bold text-lg">{testimonial.name}</h3>
                  <p className="text-sm text-primary">{testimonial.role}</p>
                   <div className="flex mt-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function FinalCtaSection() {
  return (
    <section id="register" className="py-20 lg:py-32 bg-primary text-primary-foreground">
      <div className="container px-4 md:px-6 text-center">
        <h2 className="font-headline text-4xl md:text-6xl tracking-tight">¿Ofreces un Servicio?</h2>
        <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-primary-foreground/90">
          Únete a nuestra creciente comunidad de profesionales. Regístrate hoy y empieza a conectar con nuevos clientes.
        </p>
        <div className="mt-8">
          <Button size="lg" variant="secondary" asChild>
            <Link href="/login">
              Regístrate como Profesional
              <MoveRight className="ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}


export default function Home() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <TestimonialsSection />
      <FinalCtaSection />
    </>
  );
}
