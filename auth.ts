import NextAuth from 'next-auth';
import type { Adapter } from 'next-auth/adapters';
import { MongoDBAdapter } from '@auth/mongodb-adapter';
import { authConfig } from './auth.config';
import clientPromise from './lib/mongodb-client';
import User from './models/User';
import dbConnect from './lib/mongodb';

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: MongoDBAdapter(clientPromise) as unknown as Adapter,
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 días
  },
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role || 'user';
      }
      // Releer el rol desde la BD para que cambios (p. ej. degradar a un admin)
      // apliquen de inmediato y no queden fijos en el JWT por 30 días.
      if (token.id) {
        try {
          await dbConnect();
          const dbUser = await User.findById(token.id).select('role').lean<{ role?: 'admin' | 'user' }>();
          token.role = dbUser?.role ?? 'user';
        } catch (error) {
          console.error('Error al refrescar el rol:', error);
        }
      }
      return token;
    },
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          await dbConnect();

          // Buscar si el usuario ya existe
          let existingUser = await User.findOne({ email: user.email });

          if (!existingUser) {
            // Verificar si es el primer usuario
            const userCount = await User.countDocuments();
            const isFirstUser = userCount === 0;

            // Crear nuevo usuario
            existingUser = await User.create({
              name: user.name,
              email: user.email,
              image: user.image,
              googleId: profile?.sub,
              role: isFirstUser ? 'admin' : 'user',
              emailVerified: new Date(),
            });

            console.log(`✅ Nuevo usuario creado: ${user.email} (${existingUser.role})`);
          } else {
            // Actualizar información del usuario si cambió
            if (existingUser.name !== user.name || existingUser.image !== user.image) {
              existingUser.name = user.name || existingUser.name;
              existingUser.image = user.image || existingUser.image;
              await existingUser.save();
            }
          }

          // Agregar el rol al objeto user para que esté disponible en el callback jwt
          user.role = existingUser.role;
          user.id = existingUser._id.toString();

          return true;
        } catch (error) {
          console.error('Error en signIn callback:', error);
          return false;
        }
      }

      return true;
    },
  },
});
