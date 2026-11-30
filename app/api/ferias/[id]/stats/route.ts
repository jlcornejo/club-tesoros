import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Feria from '@/models/Feria';
import Producto from '@/models/Producto';
import { auth } from '@/auth';
import { handleApiError, isValidId, jsonError } from '@/lib/api-utils';
import { ESTADOS, type EstadoProducto } from '@/lib/producto-estado';

type Params = { params: Promise<{ id: string }> };

interface Resumen {
  cantidad: number;
  valor: number;
}

/** Estado efectivo: los productos antiguos solo tienen `vendido`. */
const ESTADO_EFECTIVO = {
  $ifNull: ['$estado', { $cond: ['$vendido', 'vendido', 'disponible'] }],
};

/** Métricas de una feria. Solo el dueño de la feria o un admin. */
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);

    const { id } = await params;
    if (!isValidId(id)) return jsonError('Feria no encontrada', 404);

    await dbConnect();
    const feria = await Feria.findById(id).select('userId');
    if (!feria) return jsonError('Feria no encontrada', 404);

    if (feria.userId !== session.user.id && session.user.role !== 'admin') {
      return jsonError('No tienes permiso para ver las métricas de esta feria', 403);
    }

    const [resultado] = await Producto.aggregate([
      { $match: { feriaId: id } },
      { $addFields: { estadoEfectivo: ESTADO_EFECTIVO } },
      {
        $facet: {
          porEstado: [
            {
              $group: {
                _id: '$estadoEfectivo',
                cantidad: { $sum: 1 },
                valor: { $sum: '$precio' },
              },
            },
          ],
          porCategoria: [
            {
              $group: {
                _id: '$categoria',
                cantidad: { $sum: 1 },
                vendidos: { $sum: { $cond: [{ $eq: ['$estadoEfectivo', 'vendido'] }, 1, 0] } },
                ingresos: {
                  $sum: { $cond: [{ $eq: ['$estadoEfectivo', 'vendido'] }, '$precio', 0] },
                },
              },
            },
            { $sort: { cantidad: -1 } },
          ],
          porVendedor: [
            {
              $group: {
                _id: '$vendedor',
                cantidad: { $sum: 1 },
                vendidos: { $sum: { $cond: [{ $eq: ['$estadoEfectivo', 'vendido'] }, 1, 0] } },
                ingresos: {
                  $sum: { $cond: [{ $eq: ['$estadoEfectivo', 'vendido'] }, '$precio', 0] },
                },
              },
            },
            { $sort: { ingresos: -1, cantidad: -1 } },
            { $limit: 20 },
          ],
        },
      },
    ]);

    const estados = Object.fromEntries(
      ESTADOS.map((e) => [e, { cantidad: 0, valor: 0 } as Resumen])
    ) as Record<EstadoProducto, Resumen>;
    for (const fila of resultado?.porEstado ?? []) {
      if (fila._id in estados) {
        estados[fila._id as EstadoProducto] = { cantidad: fila.cantidad, valor: fila.valor };
      }
    }

    const totalProductos = ESTADOS.reduce((s, e) => s + estados[e].cantidad, 0);
    const vendidos = estados.vendido;
    const ingresos = vendidos.valor;

    return NextResponse.json({
      success: true,
      data: {
        totalProductos,
        estados,
        ingresos,
        // Lo que aún puede venderse (disponible + reservado)
        ingresosPotenciales: estados.disponible.valor + estados.reservado.valor,
        valorTotalInventario: ingresos + estados.disponible.valor + estados.reservado.valor,
        porcentajeVendido: totalProductos ? Math.round((vendidos.cantidad / totalProductos) * 100) : 0,
        ticketPromedio: vendidos.cantidad ? Math.round(ingresos / vendidos.cantidad) : 0,
        porCategoria: (resultado?.porCategoria ?? []).map(
          (c: { _id: string; cantidad: number; vendidos: number; ingresos: number }) => ({
            categoria: c._id,
            cantidad: c.cantidad,
            vendidos: c.vendidos,
            ingresos: c.ingresos,
          })
        ),
        porVendedor: (resultado?.porVendedor ?? []).map(
          (v: { _id: string; cantidad: number; vendidos: number; ingresos: number }) => ({
            vendedor: v._id,
            cantidad: v.cantidad,
            vendidos: v.vendidos,
            ingresos: v.ingresos,
          })
        ),
      },
    });
  } catch (error) {
    return handleApiError(error, 'Error al obtener las métricas de la feria');
  }
}
