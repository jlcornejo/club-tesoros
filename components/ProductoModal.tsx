'use client';

import { useEffect } from 'react';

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

const EMOJIS: Record<string, string> = {
  juguete: '🧸',
  libro: '📚',
  ropa: '👕',
  electronico: '🎮',
  otro: '🎁',
};

interface Props {
  producto: ProductoDetalle;
  onClose: () => void;
}

/** Detalle de un producto con la imagen en grande. Se cierra con Esc, la X o tocando fuera. */
export default function ProductoModal({ producto, onClose }: Props) {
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={producto.nombre}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[95vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 text-gray-700 text-2xl leading-none shadow hover:bg-white"
        >
          ×
        </button>
        {producto.imagen ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="w-full max-h-[70vh] object-contain bg-gray-100 rounded-t-2xl"
          />
        ) : (
          <div className="text-8xl text-center py-12 bg-gray-50 rounded-t-2xl">
            {EMOJIS[producto.categoria] || '🎁'}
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
            {EMOJIS[producto.categoria] || '🎁'} {producto.categoria}
            {producto.vendedor && <> · Vendedor: {producto.vendedor}</>}
          </p>
        </div>
      </div>
    </div>
  );
}
