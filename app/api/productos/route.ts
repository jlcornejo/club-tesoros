import { NextRequest, NextResponse } from 'next/server';
import type { FilterQuery } from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Producto, { type IProducto } from '@/models/Producto';
import Feria from '@/models/Feria';
import { auth } from '@/auth';
import { handleApiError, isValidId, jsonError, pick } from '@/lib/api-utils';

const CAMPOS_PERMITIDOS = [
  'nombre',
  'descripcion',
  'categoria',
  'precio',
  'imagen',
  'feriaId',
  'vendido',
] as const;

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const searchParams = request.nextUrl.searchParams;
    const feriaId = searchParams.get('feriaId');
    const misProductos = searchParams.get('misProductos') === 'true';
    const session = await auth();

    if (misProductos && !session?.user?.id) {
      return jsonError('No autenticado', 401);
    }

    const query: FilterQuery<IProducto> = {};
    if (feriaId) {
      if (!isValidId(feriaId)) return jsonError('feriaId inválido', 400);
      query.feriaId = feriaId;
    }
    if (misProductos) {
      query.userId = session!.user.id;
    }

    const productos = await Producto.find(query).sort({ createdAt: -1 }).limit(500);
    return NextResponse.json({ success: true, data: productos });
  } catch (error) {
    return handleApiError(error, 'Error al obtener los productos');
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return jsonError('No autenticado', 401);
    }

    await dbConnect();
    const body = pick(await request.json(), CAMPOS_PERMITIDOS);

    // La feria debe existir
    if (typeof body.feriaId !== 'string' || !isValidId(body.feriaId)) {
      return jsonError('El ID de la feria es requerido y debe ser válido', 400);
    }
    if (!(await Feria.exists({ _id: body.feriaId }))) {
      return jsonError('La feria indicada no existe', 400);
    }

    const producto = await Producto.create({
      ...body,
      userId: session.user.id,
      vendedor: session.user.name,
    });

    return NextResponse.json({ success: true, data: producto }, { status: 201 });
  } catch (error) {
    return handleApiError(error, 'Error al crear el producto');
  }
}
