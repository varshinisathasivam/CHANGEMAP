import React from 'react';
import {
  Briefcase,
  HeartHandshake,
  Home,
  Landmark,
  MapPin,
  Smartphone,
  TabletSmartphone,
  Users,
  Compass,
} from 'lucide-react';

interface LifeEventIconProps {
  name: string;
  className?: string;
}

export const LifeEventIcon: React.FC<LifeEventIconProps> = ({ name, className = 'h-5 w-5' }) => {
  switch (name) {
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'MapPin':
      return <MapPin className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'TabletSmartphone':
      return <TabletSmartphone className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    default:
      return <Compass className={className} />;
  }
};
