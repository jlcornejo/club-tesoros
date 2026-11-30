'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Check, EyeOff, Loader2, Pencil, Settings, Trash2 } from 'lucide-react';

type EstadoFeria = 'planificada' | 'activa' | 'finalizada';

const ESTADOS: { value: EstadoFeria; label: string; activo: string }[] = [
  { value: 'planificada', label: 'Planificada', activo: 'bg-amber-400 border-amber-400 text-amber-950' },
  { value: 'activa', label: 'Activa', activo: 'bg-emerald-500 border-emerald-500 text-white' },
  { value: 'finalizada', label: 'Finalizada', activo: 'bg-gray-600 border-gray-600 text-white' },
];

interface Props {
  feriaId: string;
  nombre: string;
  estado: EstadoFeria;
  cantidadProductos: number;
  onEstado: (estado: EstadoFeria) => void;
  onNombre: (nombre: string) => void;
}

/** Panel para el dueño o admin: cambiar el estado (guarda solo) y eliminar la feria. */
export default function FeriaAdmin({ feriaId, nombre, estado, cantidadProductos, onEstado, onNombre }: Props) {
  const router = useRouter();
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [nombreEdit, setNombreEdit] = useState(nombre);
  const nombreLimpio = nombreEdit.trim();
  const nombreCambiado = nombreLimpio !== nombre && nombreLimpio.length > 0;

  const guardarNombre = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreCambiado || guardando) return;
    setGuardando(true);
    setGuardado(false);
    setError('');
    try {
      const res = await fetch(`/api/ferias/${feriaId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nombreLimpio }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudo guardar');
      onNombre(data.data.nombre);
      setNombreEdit(data.data.nombre);
      setGuardado(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (nuevo: EstadoFeria) => {
    if (nuevo === estado || guardando) return;
    setGuardando(true);
    setGuardado(false);
    setError('');
    try {
      const res = await fetch(`/api/ferias/${feriaId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevo }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudo guardar');
      onEstado(nuevo);
      setGuardado(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    setEliminando(true);
    setError('');
    try {
      const res = await fetch(`/api/ferias/${feriaId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'No se pudo eliminar');
      router.push('/mis-ferias');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar');
      setEliminando(false);
      setConfirmando(false);
    }
  };

  return (
    <div className="stumble-card no-lift p-4 sm:p-6 mb-8">
      <h2 className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-3">
        <Settings className="w-5 h-5" /> Administrar feria
      </h2>

      <form onSubmit={guardarNombre} className="mb-4">
        <label htmlFor="feria-nombre" className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-gray-600">
          <Pencil className="w-4 h-4" /> Nombre de la feria
        </label>
        <div className="flex gap-2">
          <input
            id="feria-nombre"
            value={nombreEdit}
            onChange={(e) => setNombreEdit(e.target.value)}
            maxLength={100}
            className="min-h-12 w-full rounded-xl border-2 border-gray-200 px-4 py-2 text-gray-800 focus:border-pink-400 focus:outline-none transition"
          />
          <button
            type="submit"
            disabled={!nombreCambiado || guardando}
            className="min-h-12 shrink-0 rounded-xl bg-pink-500 px-5 font-semibold text-white transition hover:bg-pink-600 active:scale-95 disabled:opacity-40"
          >
            Guardar
          </button>
        </div>
      </form>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Estado de la feria">
        {ESTADOS.map((e) => (
          <button
            key={e.value}
            type="button"
            aria-pressed={estado === e.value}
            disabled={guardando}
            onClick={() => cambiarEstado(e.value)}
            className={`min-h-12 rounded-xl border-2 px-1 py-2 text-sm sm:text-base font-semibold transition active:scale-95 ${
              estado === e.value ? e.activo : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {e.label}
          </button>
        ))}
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
        <EyeOff className="w-4 h-4 shrink-0" />
        Al finalizar, la feria y sus productos se ocultan al público. Tú sigues viéndola en Mis Ferias.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span role="status" aria-live="polite" className={`flex items-center gap-1.5 text-sm font-semibold ${error ? 'text-red-600' : 'text-emerald-600'}`}>
          {guardando && (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Guardando…
            </>
          )}
          {!guardando && guardado && !error && (
            <>
              <Check className="w-4 h-4" /> Guardado
            </>
          )}
          {error}
        </span>
        <button
          type="button"
          onClick={() => setConfirmando(true)}
          className="min-h-11 inline-flex items-center gap-2 rounded-xl border-2 border-red-300 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-50 active:scale-95"
        >
          <Trash2 className="w-4 h-4" /> Eliminar feria
        </button>
      </div>

      {confirmando &&
        createPortal(
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="eliminar-titulo"
          onClick={() => !eliminando && setConfirmando(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 id="eliminar-titulo" className="text-xl font-bold text-gray-800 mb-2">
              ¿Eliminar esta feria?
            </h3>
            <p className="text-gray-600 mb-6">
              Se borrará la feria
              {cantidadProductos > 0
                ? ` junto con sus ${cantidadProductos} producto${cantidadProductos === 1 ? '' : 's'}`
                : ''}
              . Esta acción no se puede deshacer. Si solo quieres ocultarla, márcala como Finalizada.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={eliminando}
                onClick={() => setConfirmando(false)}
                className="min-h-11 px-4 py-2 font-semibold text-gray-600 hover:underline"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminando}
                onClick={eliminar}
                className="min-h-11 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2 font-semibold text-white transition hover:bg-red-700 active:scale-95 disabled:opacity-60"
              >
                {eliminando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                Sí, eliminar
              </button>
            </div>
          </motion.div>
        </motion.div>,
        document.body
        )}
    </div>
  );
}
