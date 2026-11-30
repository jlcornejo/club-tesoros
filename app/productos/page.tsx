'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import ProductoModal from '@/components/ProductoModal';
import CardSkeletons from '@/components/ui/Skeletons';
import ProductoCard from '@/components/ProductoCard';
import { Gift, Package } from 'lucide-react';
import { IconBadge, PageTitle } from '@/components/ui/icons';

interface Producto {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  vendedor: string;
  vendido?: boolean;
  estado?: string;
}

export default function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [seleccionado, setSeleccionado] = useState<Producto | null>(null);

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    try {
      const res = await fetch('/api/productos');
      const data = await res.json();
      if (data.success) {
        setProductos(data.data);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href="/" className="text-white hover:underline mb-4 inline-block">
            ← Volver al inicio
          </Link>
          <PageTitle icon={Gift} tono="cyan">Productos</PageTitle>
        </motion.div>

        {loading ? (
          <CardSkeletons />
        ) : productos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="stumble-card p-12 text-center"
          >
            <IconBadge icon={Package} tono="purple" size="xl" className="mb-4" />
            <h2 className="text-2xl font-bold text-gray-700 mb-2">
              No hay productos disponibles
            </h2>
            <p className="text-gray-600">
              Los productos aparecerán cuando se creen ferias
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {productos.map((producto, index) => (
              <ProductoCard
                key={producto._id}
                producto={producto}
                index={index}
                onOpen={() => setSeleccionado(producto)}
              />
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
