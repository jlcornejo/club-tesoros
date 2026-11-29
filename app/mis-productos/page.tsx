'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import ProductoModal from '@/components/ProductoModal';
import { useSession } from 'next-auth/react';
import ProductoForm from '@/components/ProductoForm';

interface Producto {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  feriaId: string;
  vendido: boolean;
}

export default function MisProductosPage() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      window.location.href = '/login';
    },
  });
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [seleccionado, setSeleccionado] = useState<Producto | null>(null);
  const [editando, setEditando] = useState<Producto | null>(null);
  const editar = (producto: Producto) => {
    setEditando(producto);
    setTimeout(() => document.getElementById('producto-form')?.scrollIntoView({ behavior: 'smooth' }), 0);
  };

  useEffect(() => {
    if (status === 'authenticated') {
      fetchMisProductos();
    }
  }, [status]);

  const fetchMisProductos = async () => {
    try {
      const res = await fetch('/api/productos?misProductos=true');
      const data = await res.json();
      if (data.success) {
        setProductos(data.data);
      }
    } catch (error) {
      console.error('Error al cargar mis productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoriaEmoji = (categoria: string) => {
    const emojis: Record<string, string> = {
      juguete: '🧸',
      libro: '📚',
      ropa: '👕',
      electronico: '🎮',
      otro: '🎁',
    };
    return emojis[categoria] || '🎁';
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="text-white text-2xl">Cargando...</div>
      </div>
    );
  }

  const productosVendidos = productos.filter(p => p.vendido).length;
  const totalGanancias = productos
    .filter(p => p.vendido)
    .reduce((sum, p) => sum + p.precio, 0);

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="stumble-title text-5xl mb-4">🎁 Mis Productos</h1>
          <p className="text-white text-lg mb-6">
            Gestiona tus productos en venta
          </p>
        </motion.div>

        {/* Estadísticas */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="stumble-card p-6"
          >
            <div className="text-4xl mb-2">📦</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--stumble-cyan)' }}>
              {productos.length}
            </div>
            <div className="text-gray-600">Total Productos</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="stumble-card p-6"
          >
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--stumble-green)' }}>
              {productosVendidos}
            </div>
            <div className="text-gray-600">Vendidos</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="stumble-card p-6"
          >
            <div className="text-4xl mb-2">💰</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--stumble-yellow)' }}>
              ${totalGanancias}
            </div>
            <div className="text-gray-600">Ganancias</div>
          </motion.div>
        </div>

        {editando && (
          <div id="producto-form">
            <ProductoForm
              key={editando._id}
              feriaId={editando.feriaId}
              producto={editando}
              onCancel={() => setEditando(null)}
              onSaved={() => {
                setEditando(null);
                fetchMisProductos();
              }}
            />
          </div>
        )}
        {productos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="stumble-card p-12 text-center"
          >
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">
              No tienes productos aún
            </h2>
            <p className="text-gray-600 mb-6">
              Crea una feria primero y luego agrega productos
            </p>
            <Link href="/mis-ferias">
              <button className="stumble-button">
                Ir a Mis Ferias
              </button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {productos.map((producto, index) => (
              <motion.div
                key={producto._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="stumble-card p-5 cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Ver ${producto.nombre}`}
                  onClick={() => setSeleccionado(producto)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSeleccionado(producto);
                    }
                  }}
              >
                {producto.imagen ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={producto.imagen}
                    alt={producto.nombre}
                    loading="lazy"
                    className="w-full h-40 object-cover rounded-xl mb-3"
                  />
                ) : (
                  <div className="text-5xl mb-3 text-center">
                    {getCategoriaEmoji(producto.categoria)}
                  </div>
                )}
                <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">
                  {producto.nombre}
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {producto.descripcion}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold" style={{ color: 'var(--stumble-pink)' }}>
                    ${producto.precio}
                  </span>
                  {producto.vendido ? (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                      Vendido
                    </span>
                  ) : (
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                      Disponible
                    </span>
                  )}
                </div>
                <button
                  onClick={(e) => {
                        e.stopPropagation();
                        editar(producto);
                      }}
                  className="mt-3 w-full px-3 py-2 border-2 border-pink-300 rounded-xl text-pink-600 font-semibold hover:bg-pink-50 transition"
                >
                  ✏️ Editar
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      {seleccionado && (
        <ProductoModal producto={seleccionado} onClose={() => setSeleccionado(null)} />
      )}
    </div>
  );
}
