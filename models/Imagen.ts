import { Schema, model, models } from 'mongoose';

export interface IImagen {
  _id?: string;
  data: Buffer;
  contentType: string;
  size: number;
  userId: string;
  createdAt?: Date;
}

const ImagenSchema = new Schema<IImagen>(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    userId: { type: String, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default models.Imagen || model<IImagen>('Imagen', ImagenSchema);
