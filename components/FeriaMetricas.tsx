'use client';

import { useEffect, useState } from 'react';
import { BarChart3, DollarSign, Loader2, Package, Percent, Receipt, TrendingUp } from 'lucide-react';
import { CategoriaIcon } from '@/components/ui/icons';
import { ESTADOS, ESTADO_INFO, type EstadoProducto } from '@/lib/producto-estado';

interface Resumen {
  cantidad: number;
  valor: number;
}

interface FilaGrupo {
  cantidad: number;
  vendidos: number;
  ingresos: number;
}

interface Metricas {
  totalProductos: number;
  estados: Record<EstadoProducto, Resumen>;
  ingresos: number;
  ingresosPotenciales: number;
  valorTotalInventario: number;
  porcentajeVendido: number;
  ticketPromedio: number;
  porCategoria: (FilaGrupo & { categoria: string })[];
  porVendedor: (FilaGrupo & { vendedor: string })[];
}

const CATEGORIA_LABEL: Record<string, string> = {
  juguete: 'Juguetes',
  libro: 'Libros',
  ropa: 'Ropa',
  electronico: 'Electrónicos',
  otro: 'Otros',
};

const BARRA_ESTADO: Record<EstadoProducto, string> = {
  disponible: 'bg-emerald-500',
  reservado: 'bg-amber-400',
  vendido: 'bg-red-500',
};

const dinero = (n: number) => `$${n.toLocaleString('es-CL')}`;

function Kpi({
  icon: Icon,
  label,
  valor,
  detalle,
}: {
  icon: typeof Package;
  label: string;
  valor: string;
  detalle?: string;
}) {
  return (
    <div className="rounded-2xl bg-gray-50 p-4">
      <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-gray-500">
        <Icon className="h-4 w-4" /> {label}
      </div>
      <div className="text-2xl font-bold text-gray-800">{valor}</div>
      {detalle && <div className="mt-0.5 text-xs text-gray-500">{detalle}</div>}
    </div>
  );
}

interface Props {
  feriaId: string;
  /** Cambia cuando cambia algún producto (estado, precio, altas/bajas) para recargar. */
  version: string;
}

/** Métricas de la feria (ventas, estados, categorías y vendedores). Solo dueño o admin. */
export default function FeriaMetricas({ feriaId, version }: Props) {
  const [datos, setDatos] = useState<Metricas | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelado = false;
    const cargar = async () => {
      try {
        const res = await fetch(`/api/ferias/${feriaId}/stats`);
        const json = await res.json();
        if (cancelado) return;
        if (!json.success) throw new Error(json.error || 'No se pudieron cargar las métricas');
        setDatos(json.data);
        setError('');
      } catch (e) {
        if (!cancelado) setError(e instanceof Error ? e.message : 'No se pudieron cargar las métricas');
      }
    };
    cargar();
    return () => {
      cancelado = true;
    };
  }, [feriaId, version]);

  return (
    <section className="stumble-card no-lift p-4 sm:p-6 mb-8" aria-label="Métricas de la feria">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-800">
        <BarChart3 className="h-5 w-5" /> Métricas de la feria
      </h2>

      {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

      {!datos && !error && (
        <p className="flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Cargando métricas…
        </p>
      )}

      {datos && datos.totalProductos === 0 && (
        <p className="text-sm text-gray-500">Aún no hay productos, así que no hay métricas que mostrar.</p>
      )}

      {datos && datos.totalProductos > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi icon={DollarSign} label="Ingresos" valor={dinero(datos.ingresos)} detalle={`${datos.estados.vendido.cantidad} vendidos`} />
            <Kpi
              icon={TrendingUp}
              label="Por vender"
              valor={dinero(datos.ingresosPotenciales)}
              detalle={`${datos.estados.disponible.cantidad + datos.estados.reservado.cantidad} productos`}
            />
            <Kpi icon={Percent} label="Vendido" valor={`${datos.porcentajeVendido}%`} detalle={`de ${datos.totalProductos} productos`} />
            <Kpi
              icon={Receipt}
              label="Precio promedio vendido"
              valor={datos.estados.vendido.cantidad ? dinero(datos.ticketPromedio) : '—'}
            />
          </div>

          <div className="mt-5">
            <h3 className="mb-2 text-sm font-bold text-gray-700">Estado de los productos</h3>
            <div
              className="flex h-4 overflow-hidden rounded-full bg-gray-200"
              role="img"
              aria-label={ESTADOS.map((e) => `${ESTADO_INFO[e].label}: ${datos.estados[e].cantidad}`).join(', ')}
            >
              {ESTADOS.map((e) => (
                <div
                  key={e}
                  className={BARRA_ESTADO[e]}
                  style={{ width: `${(datos.estados[e].cantidad / datos.totalProductos) * 100}%` }}
                />
              ))}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-700">
              {ESTADOS.map((e) => (
                <li key={e} className="flex items-center gap-1.5">
                  <span className={`h-3 w-3 rounded-full ${BARRA_ESTADO[e]}`} />
                  {ESTADO_INFO[e].label}: <strong>{datos.estados[e].cantidad}</strong>
                  <span className="text-gray-500">({dinero(datos.estados[e].valor)})</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-bold text-gray-700">Por categoría</h3>
              <ul className="divide-y divide-gray-100">
                {datos.porCategoria.map((c) => (
                  <li key={c.categoria} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="flex items-center gap-2 font-semibold text-gray-700">
                      <CategoriaIcon categoria={c.categoria} className="h-4 w-4" />
                      {CATEGORIA_LABEL[c.categoria] ?? c.categoria}
                    </span>
                    <span className="text-right text-gray-600">
                      {c.vendidos}/{c.cantidad} vendidos · <strong>{dinero(c.ingresos)}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-bold text-gray-700">Por vendedor</h3>
              <ul className="divide-y divide-gray-100">
                {datos.porVendedor.map((v) => (
                  <li key={v.vendedor} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="truncate font-semibold text-gray-700">{v.vendedor}</span>
                    <span className="shrink-0 text-right text-gray-600">
                      {v.vendidos}/{v.cantidad} vendidos · <strong>{dinero(v.ingresos)}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
