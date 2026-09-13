import React from 'react';
import * as LucideIcons from 'lucide-react';

interface IconProps {
  name: string;
  size?: number | string;
  color?: string;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, color = 'currentColor', className = '' }) => {
  const IconComponent = (LucideIcons as any)[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in lucide-react`);
    return null;
  }

  return <IconComponent size={size} color={color} className={className} aria-hidden="true" />;
};

// Re-export commonly used icons for direct import
export {
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Filter,
  Download,
  Activity,
  Package,
  Trophy,
  AlertTriangle,
  CheckCircle2,
  Target
} from 'lucide-react';