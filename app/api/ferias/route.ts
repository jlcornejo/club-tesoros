import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Feria from '@/models/Feria';
import { auth } from '@/auth';
import { handleApiError, jsonError, pick } from '@/lib/api-utils';

const CAMPOS_PERMITIDOS = ['nombre', 'fecha', 'descripcion', 'estado', 'imagen'] as const;

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const session = await auth();

    const misFerias = request.nextUrl.searchParams.get('misFerias') === 'true';

    // "mis ferias" requiere sesión; antes devolvía todas si no la había
    if (misFerias && !session?.user?.id) {
      return jsonError('No autenticado', 401);
    }

    // Las ferias finalizadas se ocultan al público. Las ve su dueño (en "mis ferias") y un admin.
    const query: Record<string, unknown> = misFerias
      ? { userId: session!.user.id }
      : session?.user?.role === 'admin'
        ? {}
        : { estado: { $ne: 'finalizada' } };
    const ferias = await Feria.find(query).sort({ fecha: -1 }).limit(500);

    return NextResponse.json({ success: true, data: ferias });
  } catch (error) {
    return handleApiError(error, 'Error al obtener las ferias');
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return jsonError('No autenticado', 401);
    }

    await dbConnect();
    const body = await request.json();

    const feria = await Feria.create({
      ...pick(body, CAMPOS_PERMITIDOS),
      userId: session.user.id,
      createdBy: session.user.name,
    });

    return NextResponse.json({ success: true, data: feria }, { status: 201 });
  } catch (error) {
    return handleApiError(error, 'Error al crear la feria');
  }
}
