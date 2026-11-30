/** Estados de un producto. Se usa tanto en servidor como en cliente. */
export const ESTADOS = ['disponible', 'reservado', 'vendido'] as const;
export type EstadoProducto = (typeof ESTADOS)[number];

export function esEstadoValido(valor: unknown): valor is EstadoProducto {
  return typeof valor === 'string' && (ESTADOS as readonly string[]).includes(valor);
}

/** Productos antiguos solo tienen `vendido`; los nuevos tienen `estado`. */
export function estadoDe(p: { estado?: string; vendido?: boolean }): EstadoProducto {
  if (esEstadoValido(p.estado)) return p.estado;
  return p.vendido ? 'vendido' : 'disponible';
}

export const ESTADO_INFO: Record<EstadoProducto, { label: string; badge: string; activo: string }> = {
  disponible: {
    label: 'Disponible',
    badge: 'bg-emerald-500 text-white',
    activo: 'bg-emerald-500 border-emerald-500 text-white',
  },
  reservado: {
    label: 'Reservado',
    badge: 'bg-amber-400 text-amber-950',
    activo: 'bg-amber-400 border-amber-400 text-amber-950',
  },
  vendido: {
    label: 'Vendido',
    badge: 'bg-red-500 text-white',
    activo: 'bg-red-500 border-red-500 text-white',
  },
};
