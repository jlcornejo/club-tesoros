import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Imagen from '@/models/Imagen';
import { auth } from '@/auth';
import { handleApiError, jsonError } from '@/lib/api-utils';
import { comprimirImagen, MAX_UPLOAD_BYTES } from '@/lib/imagen-utils';

export const runtime = 'nodejs';

/** Sube una imagen (multipart, campo "file"), la comprime y la guarda en MongoDB. */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return jsonError('No autenticado', 401);

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) return jsonError('Falta el archivo (campo "file")', 400);
    if (!file.type.startsWith('image/')) return jsonError('El archivo debe ser una imagen', 400);
    if (file.size > MAX_UPLOAD_BYTES) return jsonError('La imagen supera los 10 MB', 413);

    let data: Buffer;
    try {
      data = await comprimirImagen(Buffer.from(await file.arrayBuffer()));
    } catch {
      return jsonError('No se pudo procesar la imagen', 400);
    }

    await dbConnect();
    const imagen = await Imagen.create({
      data,
      contentType: 'image/webp',
      size: data.length,
      userId: session.user.id,
    });

    return NextResponse.json(
      { success: true, data: { id: String(imagen._id), url: `/api/imagenes/${imagen._id}`, size: data.length } },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, 'Error al subir la imagen');
  }
}
