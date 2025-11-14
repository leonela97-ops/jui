import { Dumbbell, Scissors, Sparkles, Tag } from 'lucide-react';

// Helper function to get an icon for a service
export const getIconForService = (serviceName: string, className = 'w-8 h-8 text-primary') => {
  const lowerCaseName = serviceName.toLowerCase();
  if (lowerCaseName.includes('tenis')) {
    return <Dumbbell className={className} />;
  }
  if (lowerCaseName.includes('peluquería') || lowerCaseName.includes('corte')) {
    return <Scissors className={className} />;
  }
   if (lowerCaseName.includes('limpieza')) {
    return <Sparkles className={className} />;
  }
  return <Tag className={className} />;
};
