'use client';

import { useRef, useState } from 'react';
import { Camera, Image as ImageIcon } from 'lucide-react';

const MAX_BYTES = 10 * 1024 * 1024; // debe coincidir con MAX_UPLOAD_BYTES del servidor
const MAX_SIDE = 2048; // px; el servidor luego reduce a 1280

/**
 * Reduce la foto en el navegador antes de subirla. Vercel limita el cuerpo
 * de las funciones a 4,5 MB y las fotos de celular/tablet suelen superarlo.
 * Si el navegador no puede decodificarla (p. ej. HEIC), se sube el original.
 */
async function reducirEnNavegador(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85)
    );
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

interface Props {
  value?: string;
  onChange: (url: string) => void;
}

/** Selecciona una imagen, la sube a /api/imagenes y devuelve la URL guardada. */
export default function ImageUploader({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/')) return setError('El archivo debe ser una imagen');
    if (file.size > MAX_BYTES) return setError('La imagen supera los 10 MB');

    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', await reducirEnNavegador(file), 'imagen.jpg');
      const res = await fetch('/api/imagenes', { method: 'POST', body });
      const data = await res.json();
      if (data.success) {
        onChange(data.data.url);
      } else {
        setError(data.error || 'Error al subir la imagen');
      }
    } catch {
      setError('Error al subir la imagen');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
      if (cameraRef.current) cameraRef.current.value = '';
    }
  };

  return (
    <div>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="Vista previa"
          className="w-full h-48 object-cover rounded-xl mb-3 border-2 border-gray-200"
        />
      )}
      <label className="block text-gray-700 font-semibold mb-2">Imagen (opcional)</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
        aria-label="Elegir imagen de la galería"
      />
      {/* capture abre la cámara directamente en celulares y tablets */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        disabled={uploading}
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
        aria-label="Tomar foto con la cámara"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={uploading}
          onClick={() => cameraRef.current?.click()}
          className="px-4 py-3 border-2 border-dashed border-pink-300 rounded-xl text-pink-600 font-semibold hover:bg-pink-50 transition disabled:opacity-50"
        >
          {uploading ? 'Subiendo...' : <><Camera className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Tomar foto</>}
        </button>
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="px-4 py-3 border-2 border-dashed border-pink-300 rounded-xl text-pink-600 font-semibold hover:bg-pink-50 transition disabled:opacity-50"
        >
          {value ? <><ImageIcon className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Cambiar desde galería</> : <><ImageIcon className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Elegir de galería</>}
        </button>
        {value && !uploading && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-sm text-red-600 hover:underline"
          >
            Quitar imagen
          </button>
        )}
      </div>
      {uploading && <p className="text-sm text-gray-500 mt-1">Subiendo y comprimiendo...</p>}
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
}
