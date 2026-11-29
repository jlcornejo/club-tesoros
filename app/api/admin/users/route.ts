import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { auth } from '@/auth';
import User from '@/models/User';
import { handleApiError, jsonError } from '@/lib/api-utils';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) return jsonError('No autenticado', 401);
    if (session.user.role !== 'admin') return jsonError('No autorizado', 403);

    await dbConnect();
    const users = await User.find({})
      .select('name email image role createdAt')
      .sort({ createdAt: -1 })
      .limit(1000);

    return NextResponse.json({ success: true, data: users });
  } catch (error) {
    return handleApiError(error, 'Error al obtener usuarios');
  }
}
