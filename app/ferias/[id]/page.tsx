'use client';

import { useState, useEffect, use } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import ProductoModal from '@/components/ProductoModal';
import ProductoCard from '@/components/ProductoCard';
import { useSession } from 'next-auth/react';
import ProductoForm from '@/components/ProductoForm';
import ProductoEditCard from '@/components/ProductoEditCard';
import FeriaAdmin from '@/components/FeriaAdmin';
import FeriaMetricas from '@/components/FeriaMetricas';
import { estadoDe } from '@/lib/producto-estado';
import { CalendarDays, Gift, Plus, Package, Pencil } from 'lucide-react';
import { IconBadge } from '@/components/ui/icons';

interface Feria {
  _id: string;
  nombre: string;
  fecha: string;
  descripcion: string;
  estado: 'planificada' | 'activa' | 'finalizada';
  userId?: string;
}

interface Producto {
  _id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  precio: number;
  imagen?: string;
  vendedor: string;
  userId?: string;
  feriaId: string;
  vendido?: boolean;
  estado?: string;
}

export default function FeriaDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [feria, setFeria] = useState<Feria | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [seleccionado, setSeleccionado] = useState<Producto | null>(null);
  const { data: session, status } = useSession();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const actualizar = (p: Producto) =>
    setProductos((lista) => lista.map((x) => (x._id === p._id ? p : x)));
  const puedeAdministrar =
    !!session?.user && !!feria && (feria.userId === session.user.id || session.user.role === 'admin');
  const puedeEditar = (producto: Producto) =>
    !!session?.user && (producto.userId === session.user.id || session.user.role === 'admin');


  useEffect(() => {
    const loadData = async () => {
      await fetchFeria();
      await fetchProductos();
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchFeria = async () => {
    try {
      const res = await fetch(`/api/ferias/${id}`);
      const data = await res.json();
      if (data.success) {
        setFeria(data.data);
      }
    } catch (error) {
      console.error('Error al cargar feria:', error);
    }
  };

  const fetchProductos = async () => {
    try {
      const res = await fetch(`/api/productos?feriaId=${id}`);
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

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'activa':
        return 'bg-green-100 text-green-800';
      case 'planificada':
        return 'bg-yellow-100 text-yellow-800';
      case 'finalizada':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="text-white text-2xl">Cargando...</div>
      </div>
    );
  }

  if (!feria) {
    return (
      <div className="min-h-screen p-4 sm:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="stumble-card p-12 text-center">
            <h2 className="text-2xl font-bold text-gray-700">Feria no encontrada</h2>
            <Link href="/ferias" className="text-pink-500 hover:underline mt-4 inline-block">
              Volver a ferias
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href="/ferias" className="text-white hover:underline mb-4 inline-block">
            ← Volver a ferias
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="stumble-card p-8 mb-8"
        >
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-4xl font-bold" style={{ color: 'var(--stumble-pink)' }}>
              {feria.nombre}
            </h1>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getEstadoColor(feria.estado)}`}>
              {feria.estado}
            </span>
          </div>
          <p className="text-gray-700 text-lg mb-4">{feria.descripcion}</p>
          <p className="text-gray-600">
            <CalendarDays className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />{new Date(feria.fecha).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              weekday: 'long'
            })}
          </p>
        </motion.div>

        {puedeAdministrar && (
          <FeriaMetricas
            feriaId={id}
            version={productos.map((p) => `${p._id}:${estadoDe(p)}:${p.precio}`).join('|')}
          />
        )}
        {puedeAdministrar && (
          <FeriaAdmin
            feriaId={id}
            nombre={feria.nombre}
            estado={feria.estado}
            cantidadProductos={productos.length}
            onEstado={(estado) => setFeria({ ...feria, estado })}
            onNombre={(nombre) => setFeria({ ...feria, nombre })}
          />
        )}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-white">
              <Gift className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Productos ({productos.length})
            </h2>
            {status === 'authenticated' && !mostrarForm && (
              <button
                onClick={() => {
                  setEditandoId(null);
                  setMostrarForm(true);
                }}
                className="stumble-button"
              >
                <Plus className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Agregar producto
              </button>
            )}
            {status === 'unauthenticated' && (
              <Link href="/login" className="stumble-button">
                Inicia sesión para agregar productos
              </Link>
            )}
          </div>
          {mostrarForm && (
            <div id="producto-form">
              <ProductoForm
                feriaId={id}
                onCancel={() => setMostrarForm(false)}
                onSaved={() => {
                  setMostrarForm(false);
                  fetchProductos();
                }}
              />
            </div>
          )}

          {productos.length === 0 ? (
            <div className="stumble-card p-12 text-center">
              <IconBadge icon={Package} tono="purple" size="xl" className="mb-4" />
              <h3 className="text-xl font-bold text-gray-700 mb-2">
                No hay productos en esta feria
              </h3>
              <p className="text-gray-600">
                Los productos aparecerán cuando se agreguen a esta feria
              </p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 ${editandoId ? 'items-start' : ''}`}>
              {productos.map((producto, index) =>
                producto._id === editandoId ? (
                  <ProductoEditCard
                    key={producto._id}
                    producto={producto}
                    onUpdated={actualizar}
                    onClose={() => setEditandoId(null)}
                  />
                ) : (
                <ProductoCard
                  key={producto._id}
                  producto={producto}
                  index={index}
                  onOpen={() => setSeleccionado(producto)}
                >
                  {puedeEditar(producto) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMostrarForm(false);
                        setEditandoId(producto._id);
                      }}
                      className="mt-3 w-full px-3 py-2 border-2 border-pink-300 rounded-xl text-pink-600 font-semibold hover:bg-pink-50 transition"
                    >
                      <Pencil className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Editar
                    </button>
                  )}
                </ProductoCard>
                )
              )}
            </div>
          )}
        </motion.div>
      </div>
      <AnimatePresence>
        {seleccionado && (
          <ProductoModal key={seleccionado._id} producto={seleccionado} onClose={() => setSeleccionado(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
