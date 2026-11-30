import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Feria from '@/models/Feria';
import Producto from '@/models/Producto';
import { auth } from '@/auth';
import { handleApiError, isValidId, jsonError, pick } from '@/lib/api-utils';

const CAMPOS_PERMITIDOS = ['nombre', 'fecha', 'descripcion', 'estado', 'imagen'] as const;

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidId(id)) return jsonError('Feria no encontrada', 404);

    await dbConnect();
    const feria = await Feria.findById(id);
    if (!feria) return jsonError('Feria no encontrada', 404);

    // Una feria finalizada solo la ven su dueño y los admin
    if (feria.estado === 'finalizada') {
      const session = await auth();
      const autorizado = session?.user && (feria.userId === session.user.id || session.user.role === 'admin');
      if (!autorizado) return jsonError('Feria no encontrada', 404);
    }

    return NextResponse.json({ success: true, data: feria });
  } catch (error) {
    return handleApiError(error, 'Error al obtener la feria');
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);

    const { id } = await params;
    if (!isValidId(id)) return jsonError('Feria no encontrada', 404);

    await dbConnect();
    const feria = await Feria.findById(id);
    if (!feria) return jsonError('Feria no encontrada', 404);

    // Solo el dueño o un admin
    if (feria.userId !== session.user.id && session.user.role !== 'admin') {
      return jsonError('No tienes permiso para editar esta feria', 403);
    }

    const body = await request.json();
    const feriaActualizada = await Feria.findByIdAndUpdate(
      id,
      pick(body, CAMPOS_PERMITIDOS),
      { new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, data: feriaActualizada });
  } catch (error) {
    return handleApiError(error, 'Error al actualizar la feria');
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);

    const { id } = await params;
    if (!isValidId(id)) return jsonError('Feria no encontrada', 404);

    await dbConnect();
    const feria = await Feria.findById(id);
    if (!feria) return jsonError('Feria no encontrada', 404);

    if (feria.userId !== session.user.id && session.user.role !== 'admin') {
      return jsonError('No tienes permiso para eliminar esta feria', 403);
    }

    await Feria.findByIdAndDelete(id);
    // Evita productos huérfanos
    await Producto.deleteMany({ feriaId: id });

    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return handleApiError(error, 'Error al eliminar la feria');
  }
}
