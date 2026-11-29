import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { auth } from '@/auth';
import { handleApiError, jsonError } from '@/lib/api-utils';
import User from '@/models/User';
import Feria from '@/models/Feria';
import Producto from '@/models/Producto';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) return jsonError('No autenticado', 401);
    if (session.user.role !== 'admin') return jsonError('No autorizado', 403);
    
    await dbConnect();
    
    const [
      totalUsuarios,
      totalFerias,
      totalProductos,
      productosVendidos,
      feriasActivas,
    ] = await Promise.all([
      User.countDocuments(),
      Feria.countDocuments(),
      Producto.countDocuments(),
      Producto.countDocuments({ vendido: true }),
      Feria.countDocuments({ estado: 'activa' }),
    ]);
    
    const [ganancias] = await Producto.aggregate([
      { $match: { vendido: true } },
      { $group: { _id: null, total: { $sum: '$precio' } } },
    ]);
    const totalGanancias: number = ganancias?.total ?? 0;
    
    return NextResponse.json({
      success: true,
      data: {
        totalUsuarios,
        totalFerias,
        totalProductos,
        productosVendidos,
        productosDisponibles: totalProductos - productosVendidos,
        feriasActivas,
        totalGanancias,
      },
    });
  } catch (error) {
    return handleApiError(error, 'Error al obtener estadísticas');
  }
}
