'use client';

import { useState } from 'react';
import ImageUploader from '@/components/ImageUploader';
import { ESTADOS, ESTADO_INFO, estadoDe, type EstadoProducto } from '@/lib/producto-estado';

const CATEGORIAS = [
  { value: 'juguete', label: 'Juguete' },
  { value: 'libro', label: 'Libro' },
  { value: 'ropa', label: 'Ropa' },
  { value: 'electronico', label: 'Electrónico' },
  { value: 'otro', label: 'Otro' },
];

const inputClass =
  'w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none transition';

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

interface Props {
  feriaId: string;
  /** Si se pasa, el formulario edita este producto en vez de crear uno nuevo. */
  producto?: ProductoEditable;
  onSaved: () => void;
  onCancel: () => void;
}

export default function ProductoForm({ feriaId, producto, onSaved, onCancel }: Props) {
  const editando = !!producto;
  const [form, setForm] = useState({
    nombre: producto?.nombre ?? '',
    descripcion: producto?.descripcion ?? '',
    categoria: producto?.categoria ?? 'juguete',
    precio: producto ? String(producto.precio) : '',
    imagen: producto?.imagen ?? '',
    estado: (producto ? estadoDe(producto) : 'disponible') as EstadoProducto,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const datos = { ...form, precio: Number(form.precio) };
      const res = await fetch(editando ? `/api/productos/${producto._id}` : '/api/productos', {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Al editar se envía imagen '' para poder quitarla; al crear se omite.
        body: JSON.stringify(
          editando ? datos : { ...datos, imagen: form.imagen || undefined, feriaId }
        ),
      });
      const data = await res.json();
      if (data.success) {
        onSaved();
      } else {
        setError(data.error || 'Error al guardar el producto');
      }
    } catch {
      setError('Error al guardar el producto');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stumble-card p-6 mb-8 space-y-4">
      <h3 className="text-2xl font-bold text-gray-800">
        {editando ? 'Editar producto' : 'Nuevo producto'}
      </h3>
      <input
        required
        placeholder="Nombre *"
        value={form.nombre}
        onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        className={inputClass}
      />
      <textarea
        required
        rows={3}
        placeholder="Descripción *"
        value={form.descripcion}
        onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        className={inputClass}
      />
      <div className="grid md:grid-cols-2 gap-4">
        <select
          value={form.categoria}
          onChange={(e) => setForm({ ...form, categoria: e.target.value })}
          className={inputClass}
        >
          {CATEGORIAS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          required
          type="number"
          min={0}
          step="any"
          placeholder="Precio *"
          value={form.precio}
          onChange={(e) => setForm({ ...form, precio: e.target.value })}
          className={inputClass}
        />
      </div>
      <ImageUploader value={form.imagen} onChange={(url) => setForm({ ...form, imagen: url })} />
      <fieldset>
        <legend className="mb-2 font-semibold text-gray-700">Estado</legend>
        <div className="grid grid-cols-3 gap-2">
          {ESTADOS.map((e) => {
            const activo = form.estado === e;
            return (
              <button
                key={e}
                type="button"
                aria-pressed={activo}
                onClick={() => setForm({ ...form, estado: e })}
                className={`min-h-12 rounded-xl border-2 px-2 py-2 text-sm sm:text-base font-semibold transition active:scale-95 ${
                  activo ? ESTADO_INFO[e].activo : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {ESTADO_INFO[e].label}
              </button>
            );
          })}
        </div>
      </fieldset>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="stumble-button">
          {saving ? 'Guardando...' : editando ? 'Guardar cambios' : 'Guardar producto'}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 hover:underline">
          Cancelar
        </button>
      </div>
    </form>
  );
}
