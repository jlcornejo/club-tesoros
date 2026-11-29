import type { LucideIcon } from 'lucide-react';
import { Puzzle, BookOpen, Shirt, Gamepad2, Gift } from 'lucide-react';

const GRADIENTS = {
  pink: 'linear-gradient(135deg, #FF6B9D, #FFC93C)',
  cyan: 'linear-gradient(135deg, #4ECDC4, #667eea)',
  yellow: 'linear-gradient(135deg, #FFC93C, #FF8C42)',
  green: 'linear-gradient(135deg, #95E1D3, #38b27f)',
  purple: 'linear-gradient(135deg, #667eea, #764ba2)',
} as const;

export type Tono = keyof typeof GRADIENTS;

const SIZES = {
  sm: { box: 'w-9 h-9 rounded-xl', icon: 'w-5 h-5' },
  md: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6' },
  lg: { box: 'w-16 h-16 rounded-3xl', icon: 'w-8 h-8' },
  xl: { box: 'w-20 h-20 rounded-[1.75rem]', icon: 'w-10 h-10' },
} as const;

/** Icono Lucide dentro de un cuadrado redondeado con degradado. */
export function IconBadge({
  icon: Icon,
  tono = 'pink',
  size = 'md',
  className = '',
}: {
  icon: LucideIcon;
  tono?: Tono;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  return (
    <span
      aria-hidden
      className={`inline-flex items-center justify-center text-white shadow-lg ${s.box} ${className}`}
      style={{ background: GRADIENTS[tono], boxShadow: '0 8px 20px rgba(0,0,0,0.25)' }}
    >
      <Icon className={s.icon} strokeWidth={2.2} />
    </span>
  );
}

/** Título de página: insignia con icono + texto con degradado animado. */
export function PageTitle({
  icon,
  tono = 'pink',
  children,
}: {
  icon: LucideIcon;
  tono?: Tono;
  children: React.ReactNode;
}) {
  return (
    <h1 className="flex items-center gap-4 mb-4">
      <IconBadge icon={icon} tono={tono} size="lg" />
      <span className="stumble-title !text-4xl md:!text-5xl">{children}</span>
    </h1>
  );
}

export const CATEGORIA_ICONO: Record<string, LucideIcon> = {
  juguete: Puzzle,
  libro: BookOpen,
  ropa: Shirt,
  electronico: Gamepad2,
  otro: Gift,
};

export function CategoriaIcon({ categoria, className }: { categoria: string; className?: string }) {
  const Icon = CATEGORIA_ICONO[categoria] || Gift;
  return <Icon className={className} />;
}
