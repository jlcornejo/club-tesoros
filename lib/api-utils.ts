import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export function isValidId(id: string): boolean {
  return mongoose.isValidObjectId(id) && String(new mongoose.Types.ObjectId(id)) === id;
}

/** Copia solo las claves permitidas del body (evita mass assignment). */
export function pick<T extends string>(
  body: unknown,
  keys: readonly T[]
): Partial<Record<T, unknown>> {
  const result: Partial<Record<T, unknown>> = {};
  if (!body || typeof body !== 'object') return result;
  for (const key of keys) {
    if (key in (body as Record<string, unknown>)) {
      result[key] = (body as Record<string, unknown>)[key];
    }
  }
  return result;
}

export function jsonError(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

/**
 * Convierte errores de Mongoose/JSON en respuestas HTTP apropiadas.
 * Errores de validación -> 400 con el detalle; el resto -> fallbackStatus.
 */
export function handleApiError(
  error: unknown,
  fallbackMessage: string,
  fallbackStatus = 500
) {
  if (error instanceof mongoose.Error.ValidationError) {
    const message = Object.values(error.errors)
      .map((e) => e.message)
      .join('. ');
    return jsonError(message, 400);
  }
  if (error instanceof mongoose.Error.CastError) {
    return jsonError('Datos inválidos', 400);
  }
  if (error instanceof SyntaxError) {
    return jsonError('JSON inválido', 400);
  }
  console.error(fallbackMessage, error);
  return jsonError(fallbackMessage, fallbackStatus);
}
