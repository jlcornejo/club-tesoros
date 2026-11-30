'use client';

import { useState } from 'react';
import ImageUploader from '@/components/ImageUploader';
import EstadoSelector from '@/components/EstadoSelector';
import type { EstadoProducto } from '@/lib/producto-estado';

export const CATEGORIAS = [
  { value: 'juguete', label: 'Juguete' },
  { value: 'libro', label: 'Libro' },
  { value: 'ropa', label: 'Ropa' },
  { value: 'electronico', label: 'Electrónico' },
  { value: 'otro', label: 'Otro' },
];

const inputClass =
  'w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-400 focus:outline-none transition';


interface Props {
  feriaId: string;
  onSaved: () => void;
  onCancel: () => void;
}

export default function ProductoForm({ feriaId, onSaved, onCancel }: Props) {
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    categoria: 'juguete',
    precio: '',
    imagen: '',
    estado: 'disponible' as EstadoProducto,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const datos = { ...form, precio: Number(form.precio) };
      const res = await fetch('/api/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...datos, imagen: form.imagen || undefined, feriaId }),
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
        Nuevo producto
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
        <EstadoSelector value={form.estado} onChange={(estado) => setForm({ ...form, estado })} />
      </fieldset>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="stumble-button">
          {saving ? 'Guardando...' : 'Guardar producto'}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 text-gray-600 hover:underline">
          Cancelar
        </button>
      </div>
    </form>
  );
}
