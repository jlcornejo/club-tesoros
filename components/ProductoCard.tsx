'use client';

import SpotlightCard from '@/components/ui/SpotlightCard';
import type { ProductoDetalle } from '@/components/ProductoModal';
import { estadoDe, ESTADO_INFO } from '@/lib/producto-estado';
import { Search, Gift } from 'lucide-react';
import { IconBadge, CATEGORIA_ICONO } from '@/components/ui/icons';


interface Props {
  producto: ProductoDetalle;
  index?: number;
  onOpen: () => void;
  children?: React.ReactNode;
}

/** Tarjeta de producto: imagen completa (sin recortar), efecto de luz y zoom al pasar el mouse. */
export default function ProductoCard({ producto, index = 0, onOpen, children }: Props) {
  const estado = estadoDe(producto);
  return (
    <SpotlightCard
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: Math.min(index, 12) * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      className="group cursor-pointer p-3 sm:p-4 hover:shadow-[0_18px_45px_rgba(255,107,157,0.35)]"
      role="button"
      tabIndex={0}
      aria-label={`Ver ${producto.nombre}`}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="relative aspect-[4/3] mb-3 overflow-hidden rounded-xl bg-gray-100">
        {producto.imagen ? (
          <>
            {/* Fondo difuminado con la misma foto para rellenar los costados */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={producto.imagen}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-70"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={producto.imagen}
              alt={producto.nombre}
              loading="lazy"
              className={`relative w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 ${estado === 'vendido' ? 'grayscale opacity-70' : ''}`}
            />
            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-[11px] font-semibold text-white opacity-0 translate-y-1 transition group-hover:opacity-100 group-hover:translate-y-0 pointer-coarse:opacity-100 pointer-coarse:translate-y-0">
              <Search className="inline w-3 h-3 -mt-0.5 mr-1" />Ver completa
            </span>
          </>
        ) : (
          <div className="flex h-full items-center justify-center animate-float">
            <IconBadge icon={CATEGORIA_ICONO[producto.categoria] || Gift} tono="pink" size="xl" />
          </div>
        )}
        {estado !== 'disponible' && (
          <span className={`absolute top-2 left-2 rounded-full px-3 py-1 text-xs font-bold shadow ${ESTADO_INFO[estado].badge}`}>
            {ESTADO_INFO[estado].label}
          </span>
        )}
      </div>
      <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1 line-clamp-1">{producto.nombre}</h3>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{producto.descripcion}</p>
      <div className="flex justify-between items-center">
        <span className="text-xl sm:text-2xl font-extrabold" style={{ color: 'var(--stumble-pink)' }}>
          ${producto.precio}
        </span>
      </div>
      {producto.vendedor && <p className="mt-2 text-xs text-gray-500">Vendedor: {producto.vendedor}</p>}
      {children}
    </SpotlightCard>
  );
}
