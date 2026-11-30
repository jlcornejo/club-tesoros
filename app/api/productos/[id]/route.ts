import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Producto from '@/models/Producto';
import Feria from '@/models/Feria';
import { auth } from '@/auth';
import { handleApiError, isValidId, jsonError, pick } from '@/lib/api-utils';
import { esEstadoValido } from '@/lib/producto-estado';

const CAMPOS_PERMITIDOS = [
  'nombre',
  'descripcion',
  'categoria',
  'precio',
  'imagen',
  'feriaId',
  'estado',
] as const;

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidId(id)) return jsonError('Producto no encontrado', 404);

    await dbConnect();
    const producto = await Producto.findById(id);
    if (!producto) return jsonError('Producto no encontrado', 404);

    return NextResponse.json({ success: true, data: producto });
  } catch (error) {
    return handleApiError(error, 'Error al obtener el producto');
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);

    const { id } = await params;
    if (!isValidId(id)) return jsonError('Producto no encontrado', 404);

    await dbConnect();
    const producto = await Producto.findById(id);
    if (!producto) return jsonError('Producto no encontrado', 404);

    if (producto.userId !== session.user.id && session.user.role !== 'admin') {
      return jsonError('No tienes permiso para editar este producto', 403);
    }

    const body = pick(await request.json(), CAMPOS_PERMITIDOS);

    if (body.feriaId !== undefined) {
      if (typeof body.feriaId !== 'string' || !isValidId(body.feriaId)) {
        return jsonError('feriaId inválido', 400);
      }
      if (!(await Feria.exists({ _id: body.feriaId }))) {
        return jsonError('La feria indicada no existe', 400);
      }
    }

    const cambios: Record<string, unknown> = { ...body };
    if (body.estado !== undefined) {
      if (!esEstadoValido(body.estado)) return jsonError('Estado inválido', 400);
      cambios.vendido = body.estado === 'vendido';
    }
    const productoActualizado = await Producto.findByIdAndUpdate(id, cambios, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json({ success: true, data: productoActualizado });
  } catch (error) {
    return handleApiError(error, 'Error al actualizar el producto');
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);

    const { id } = await params;
    if (!isValidId(id)) return jsonError('Producto no encontrado', 404);

    await dbConnect();
    const producto = await Producto.findById(id);
    if (!producto) return jsonError('Producto no encontrado', 404);

    if (producto.userId !== session.user.id && session.user.role !== 'admin') {
      return jsonError('No tienes permiso para eliminar este producto', 403);
    }

    await Producto.findByIdAndDelete(id);
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return handleApiError(error, 'Error al eliminar el producto');
  }
}
