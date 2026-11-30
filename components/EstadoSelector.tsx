'use client';

import { ESTADOS, ESTADO_INFO, type EstadoProducto } from '@/lib/producto-estado';

/** Tres botones táctiles para elegir el estado de un producto. */
export default function EstadoSelector({
  value,
  onChange,
  compact = false,
}: {
  value: EstadoProducto;
  onChange: (estado: EstadoProducto) => void;
  compact?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Estado">
      {ESTADOS.map((e) => {
        const activo = value === e;
        return (
          <button
            key={e}
            type="button"
            aria-pressed={activo}
            onClick={() => onChange(e)}
            className={`min-h-12 rounded-xl border-2 px-1 py-2 font-semibold transition active:scale-95 ${
              compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
            } ${activo ? ESTADO_INFO[e].activo : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
          >
            {ESTADO_INFO[e].label}
          </button>
        );
      })}
    </div>
  );
}
