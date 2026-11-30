'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Gift } from 'lucide-react';
import { estadoDe, ESTADO_INFO } from '@/lib/producto-estado';
import { IconBadge, CategoriaIcon, CATEGORIA_ICONO } from '@/components/ui/icons';

export interface ProductoDetalle {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  vendedor?: string;
  vendido?: boolean;
  estado?: string;
}


interface Props {
  producto: ProductoDetalle;
  onClose: () => void;
}

/** Detalle de un producto con la imagen en grande. Se cierra con Esc, la X o tocando fuera. */
export default function ProductoModal({ producto, onClose }: Props) {
  const [zoom, setZoom] = useState(false);
  const estado = estadoDe(producto);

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
        className="relative w-full max-w-3xl min-[800px]:max-w-5xl min-[800px]:grid min-[800px]:grid-cols-2 max-h-[95vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3 right-3 z-10 w-11 h-11 rounded-full bg-white/90 text-gray-700 text-2xl leading-none shadow transition hover:bg-white hover:rotate-90"
        >
          <X className="w-5 h-5 mx-auto" />
        </button>
        {producto.imagen ? (
          <div
            className={`bg-gray-100 rounded-t-2xl min-[800px]:rounded-tr-none min-[800px]:rounded-l-2xl min-[800px]:flex min-[800px]:items-center ${zoom ? 'overflow-auto max-h-[70vh] min-[800px]:max-h-[95vh] cursor-zoom-out' : 'cursor-zoom-in'}`}
            onClick={() => setZoom((z) => !z)}
            title={zoom ? 'Reducir' : 'Ampliar'}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className={zoom ? 'w-[200%] max-w-none' : 'w-full max-h-[70vh] min-[800px]:max-h-[95vh] object-contain'}
            />
          </div>
        ) : (
          <div className="flex justify-center py-12 bg-gray-50 rounded-t-2xl">
            <IconBadge icon={CATEGORIA_ICONO[producto.categoria] || Gift} tono="pink" size="xl" />
          </div>
        )}
        <div className="p-6 min-[800px]:pt-16">
          <div className="flex justify-between items-start gap-4 mb-3">
            <h2 className="text-2xl font-bold text-gray-800">{producto.nombre}</h2>
            <span className="text-3xl font-bold whitespace-nowrap" style={{ color: 'var(--stumble-pink)' }}>
              ${producto.precio}
            </span>
          </div>
          {estado !== 'disponible' && (
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-3 ${ESTADO_INFO[estado].badge}`}>
              {ESTADO_INFO[estado].label}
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
