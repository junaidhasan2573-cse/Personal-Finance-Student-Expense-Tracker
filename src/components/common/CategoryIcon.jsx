import {
  Coffee,
  Bus,
  BookOpen,
  Home,
  ShoppingBag,
  PlayCircle,
  User,
  Heart,
  Laptop,
  GraduationCap,
  Shield,
  Smartphone,
  Target,
  ArrowDownLeft,
} from 'lucide-react';

const ICON_MAP = {
  // Expense & Income categories
  'Food & Meals': Coffee,
  food: Coffee,
  Transport: Bus,
  Transportation: Bus,
  transport: Bus,
  Education: BookOpen,
  education: BookOpen,
  'Rent & Hostel': Home,
  rent: Home,
  Shopping: ShoppingBag,
  shopping: ShoppingBag,
  Entertainment: PlayCircle,
  entertainment: PlayCircle,
  Personal: User,
  'Personal Expenses': User,
  personal: User,
  Health: Heart,
  health: Heart,
  Income: ArrowDownLeft,
  income: ArrowDownLeft,

  // Savings goal icons
  laptop: Laptop,
  Laptop: Laptop,
  tuition: GraduationCap,
  Tuition: GraduationCap,
  emergency: Shield,
  Emergency: Shield,
  phone: Smartphone,
  Phone: Smartphone,
  custom: Target,
  Custom: Target,
};

export default function CategoryIcon({
  name,
  size = 18,
  strokeWidth = 1.9,
  className = '',
}) {
  const IconComponent = ICON_MAP[name] || Target;
  return (
    <IconComponent
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    />
  );
}