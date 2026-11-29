import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Imagen from '@/models/Imagen';
import { handleApiError, isValidId, jsonError } from '@/lib/api-utils';

export const runtime = 'nodejs';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!isValidId(id)) return jsonError('Imagen no encontrada', 404);

    await dbConnect();
    const imagen = await Imagen.findById(id);
    if (!imagen) return jsonError('Imagen no encontrada', 404);

    const bytes = imagen.data as Buffer;
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': imagen.contentType,
        'Content-Length': String(bytes.length),
        // El contenido de un id nunca cambia
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    return handleApiError(error, 'Error al obtener la imagen');
  }
}
