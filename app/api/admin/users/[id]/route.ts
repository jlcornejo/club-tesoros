import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { auth } from '@/auth';
import User from '@/models/User';
import { handleApiError, isValidId, jsonError } from '@/lib/api-utils';

const ROLES = ['admin', 'user'];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);
    if (session.user.role !== 'admin') return jsonError('No autorizado', 403);

    const { id } = await params;
    if (!isValidId(id)) return jsonError('Usuario no encontrado', 404);

    // No permitir que un admin cambie su propio rol
    if (id === session.user.id) {
      return jsonError('No puedes cambiar tu propio rol', 400);
    }

    const body = await request.json();
    if (!body || typeof body.role !== 'string' || !ROLES.includes(body.role)) {
      return jsonError('Rol inválido. Usa "admin" o "user"', 400);
    }

    await dbConnect();
    const user = await User.findByIdAndUpdate(
      id,
      { role: body.role },
      { new: true, runValidators: true }
    ).select('name email image role createdAt');

    if (!user) return jsonError('Usuario no encontrado', 404);

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    return handleApiError(error, 'Error al actualizar usuario');
  }
}
