'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, AlertCircle } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';
import EstadoSelector from '@/components/EstadoSelector';
import { CATEGORIAS } from '@/components/ProductoForm';
import { estadoDe, type EstadoProducto } from '@/lib/producto-estado';

export interface ProductoEditable {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  vendido?: boolean;
  estado?: string;
}

interface Props<T extends ProductoEditable> {
  producto: T;
  /** Se llama con el producto actualizado cada vez que se guarda un cambio. */
  onUpdated: (producto: T) => void;
  onClose: () => void;
}

const inputClass =
  'w-full px-3 py-2.5 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none transition text-base';

type Estado = 'idle' | 'guardando' | 'guardado' | 'error';

/**
 * Edición dentro de la misma tarjeta. Cada cambio se guarda solo:
 * estado, categoría e imagen al instante; textos y precio al dejar de escribir.
 */
export default function ProductoEditCard<T extends ProductoEditable>({ producto, onUpdated, onClose }: Props<T>) {
  const [form, setForm] = useState({
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    categoria: producto.categoria,
    precio: String(producto.precio),
    imagen: producto.imagen ?? '',
    estado: estadoDe(producto) as EstadoProducto,
  });
  const [guardado, setGuardado] = useState<Estado>('idle');
  const [mensaje, setMensaje] = useState('');

  // Último valor confirmado por el servidor, para no reenviar lo que no cambió.
  const base = useRef({ ...form });
  const cola = useRef<Promise<void>>(Promise.resolve());
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formRef = useRef(form);
  const onUpdatedRef = useRef(onUpdated);
  useEffect(() => {
    formRef.current = form;
    onUpdatedRef.current = onUpdated;
  });

  const guardar = () => {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = null;

    const actual = formRef.current;
    const cambios: Record<string, unknown> = {};
    for (const campo of ['nombre', 'descripcion', 'categoria', 'imagen', 'estado'] as const) {
      if (actual[campo] !== base.current[campo]) cambios[campo] = actual[campo];
    }
    if (actual.precio !== base.current.precio) cambios.precio = Number(actual.precio);

    if (Object.keys(cambios).length === 0) return;
    if ('nombre' in cambios && !actual.nombre.trim()) return setError('El nombre no puede estar vacío');
    if ('descripcion' in cambios && !actual.descripcion.trim()) return setError('La descripción no puede estar vacía');
    if ('precio' in cambios && (actual.precio === '' || !(Number(actual.precio) >= 0))) {
      return setError('El precio no es válido');
    }

    const enviado = { ...actual };
    setGuardado('guardando');
    setMensaje('');
    cola.current = cola.current.then(async () => {
      try {
        const res = await fetch(`/api/productos/${producto._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cambios),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'No se pudo guardar');
        base.current = { ...base.current, ...enviado };
        onUpdatedRef.current(data.data as T);
        setGuardado('guardado');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo guardar');
      }
    });
  };

  function setError(texto: string) {
    setGuardado('error');
    setMensaje(texto);
  }

  const programar = () => {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(guardar, 800);
  };

  // Cambios discretos: guardar al instante (esperando a que React actualice el estado).
  const cambiarYGuardar = (parcial: Partial<typeof form>) => {
    const siguiente = { ...formRef.current, ...parcial };
    formRef.current = siguiente;
    setForm(siguiente);
    guardar();
  };

  useEffect(() => () => {
    if (temporizador.current) {
      clearTimeout(temporizador.current);
      guardar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const escribir = (parcial: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...parcial }));
    formRef.current = { ...formRef.current, ...parcial };
    setGuardado('idle');
    programar();
  };

  const cerrar = () => {
    guardar();
    cola.current.then(onClose);
  };

  return (
    <div
      className="stumble-card no-lift relative p-3 sm:p-4 ring-4 ring-pink-300/70"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="space-y-3">
        {form.imagen && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={form.imagen}
            alt={form.nombre}
            className="w-full aspect-[4/3] object-contain rounded-xl bg-gray-100"
          />
        )}
        <ImageUploader value={form.imagen} onChange={(url) => cambiarYGuardar({ imagen: url })} />

        <input
          aria-label="Nombre"
          value={form.nombre}
          onChange={(e) => escribir({ nombre: e.target.value })}
          onBlur={guardar}
          placeholder="Nombre"
          className={inputClass}
        />
        <textarea
          aria-label="Descripción"
          rows={3}
          value={form.descripcion}
          onChange={(e) => escribir({ descripcion: e.target.value })}
          onBlur={guardar}
          placeholder="Descripción"
          className={inputClass}
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Categoría"
            value={form.categoria}
            onChange={(e) => cambiarYGuardar({ categoria: e.target.value })}
            className={inputClass}
          >
            {CATEGORIAS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            aria-label="Precio"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={form.precio}
            onChange={(e) => escribir({ precio: e.target.value })}
            onBlur={guardar}
            placeholder="Precio"
            className={inputClass}
          />
        </div>

        <EstadoSelector compact value={form.estado} onChange={(estado) => cambiarYGuardar({ estado })} />

        <div className="flex items-center justify-between gap-2 pt-1">
          <span
            role="status"
            aria-live="polite"
            className={`flex items-center gap-1.5 text-sm font-semibold ${
              guardado === 'error' ? 'text-red-600' : guardado === 'guardado' ? 'text-emerald-600' : 'text-gray-500'
            }`}
          >
            {guardado === 'guardando' && (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Guardando…
              </>
            )}
            {guardado === 'guardado' && (
              <>
                <Check className="w-4 h-4" /> Guardado
              </>
            )}
            {guardado === 'error' && (
              <>
                <AlertCircle className="w-4 h-4" /> {mensaje}
              </>
            )}
            {guardado === 'idle' && 'Se guarda automáticamente'}
          </span>
          <button type="button" onClick={cerrar} className="stumble-button !px-5 !py-2 text-sm">
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
