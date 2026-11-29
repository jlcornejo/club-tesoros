'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Gift } from 'lucide-react';
import { IconBadge, CategoriaIcon, CATEGORIA_ICONO } from '@/components/ui/icons';

export interface ProductoDetalle {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  vendedor?: string;
  vendido: boolean;
}


interface Props {
  producto: ProductoDetalle;
  onClose: () => void;
}

/** Detalle de un producto con la imagen en grande. Se cierra con Esc, la X o tocando fuera. */
export default function ProductoModal({ producto, onClose }: Props) {
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-label={producto.nombre}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[95vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 text-gray-700 text-2xl leading-none shadow transition hover:bg-white hover:rotate-90"
        >
          <X className="w-5 h-5 mx-auto" />
        </button>
        {producto.imagen ? (
          <div
            className={`bg-gray-100 rounded-t-2xl ${zoom ? 'overflow-auto max-h-[70vh] cursor-zoom-out' : 'cursor-zoom-in'}`}
            onClick={() => setZoom((z) => !z)}
            title={zoom ? 'Reducir' : 'Ampliar'}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className={zoom ? 'w-[200%] max-w-none' : 'w-full max-h-[70vh] object-contain'}
            />
          </div>
        ) : (
          <div className="flex justify-center py-12 bg-gray-50 rounded-t-2xl">
            <IconBadge icon={CATEGORIA_ICONO[producto.categoria] || Gift} tono="pink" size="xl" />
          </div>
        )}
        <div className="p-6">
          <div className="flex justify-between items-start gap-4 mb-3">
            <h2 className="text-2xl font-bold text-gray-800">{producto.nombre}</h2>
            <span className="text-3xl font-bold whitespace-nowrap" style={{ color: 'var(--stumble-pink)' }}>
              ${producto.precio}
            </span>
          </div>
          {producto.vendido && (
            <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold mb-3">
              Vendido
            </span>
          )}
          <p className="text-gray-700 whitespace-pre-line mb-4">{producto.descripcion}</p>
          <p className="text-sm text-gray-500">
            <CategoriaIcon categoria={producto.categoria} className="inline w-4 h-4 -mt-0.5 mr-1" />{producto.categoria}
            {producto.vendedor && <> · Vendedor: {producto.vendedor}</>}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
