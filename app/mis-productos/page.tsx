'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import ProductoModal from '@/components/ProductoModal';
import { estadoDe } from '@/lib/producto-estado';
import ProductoCard from '@/components/ProductoCard';
import { useSession } from 'next-auth/react';
import ProductoForm from '@/components/ProductoForm';
import { Gift, Package, CheckCircle2, Coins, Pencil } from 'lucide-react';
import { IconBadge, PageTitle } from '@/components/ui/icons';

interface Producto {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  feriaId: string;
  vendido?: boolean;
  estado?: string;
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

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="text-white text-2xl">Cargando...</div>
      </div>
    );
  }

  const productosVendidos = productos.filter(p => estadoDe(p) === 'vendido').length;
  const totalGanancias = productos
    .filter(p => estadoDe(p) === 'vendido')
    .reduce((sum, p) => sum + p.precio, 0);

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <PageTitle icon={Gift} tono="yellow">Mis Productos</PageTitle>
          <p className="text-white text-lg mb-6">
            Gestiona tus productos en venta
          </p>
        </motion.div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 min-[560px]:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="stumble-card p-6"
          >
            <IconBadge icon={Package} tono="cyan" className="mb-3" />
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
            <IconBadge icon={CheckCircle2} tono="green" className="mb-3" />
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
            <IconBadge icon={Coins} tono="yellow" className="mb-3" />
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
            <IconBadge icon={Package} tono="purple" size="xl" className="mb-4" />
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
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {productos.map((producto, index) => (
              <ProductoCard
                key={producto._id}
                producto={producto}
                index={index}
                onOpen={() => setSeleccionado(producto)}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    editar(producto);
                  }}
                  className="mt-3 w-full px-3 py-2 border-2 border-pink-300 rounded-xl text-pink-600 font-semibold hover:bg-pink-50 transition"
                >
                  <Pencil className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Editar
                </button>
              </ProductoCard>
            ))}
          </div>
        )}
      </div>
      <AnimatePresence>
        {seleccionado && (
          <ProductoModal key={seleccionado._id} producto={seleccionado} onClose={() => setSeleccionado(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
