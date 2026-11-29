'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import { FerrisWheel, Gift, ClipboardList, Settings, LogOut, Tent } from 'lucide-react';

export default function Navbar() {
  const { data: session, status } = useSession();
  const [showMenu, setShowMenu] = useState(false);
  const pathname = usePathname();
  const links = [
    { href: '/ferias', label: 'Ferias', Icon: FerrisWheel },
    { href: '/productos', label: 'Productos', Icon: Gift },
  ];

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#1b1147]/50 backdrop-blur-xl border-b border-white/15 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <motion.span
              className="text-3xl inline-block"
              whileHover={{ rotate: [0, -15, 15, -10, 0], scale: 1.2 }}
              transition={{ duration: 0.6 }}
            >
              <Tent className="w-8 h-8 text-[#FFC93C]" />
            </motion.span>
            <span className="text-white font-bold text-xl">Club Tesoros</span>
          </Link>
          
          <div className="flex items-center space-x-1 sm:space-x-3">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className="relative text-white hover:bg-white/10 px-3 sm:px-4 py-2 rounded-lg transition font-semibold text-sm sm:text-base"
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg bg-white/20 border border-white/30"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative inline-flex items-center gap-1.5"><l.Icon className="w-4 h-4" />{l.label}</span>
                </Link>
              );
            })}

            {status === 'loading' ? (
              <div className="w-8 h-8 rounded-full bg-white/20 animate-pulse" />
            ) : session ? (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center space-x-2 hover:bg-white/20 px-3 py-2 rounded-lg transition"
                >
                  {session.user.image && (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || 'Usuario'}
                      width={32}
                      height={32}
                      unoptimized
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                  )}
                  <span className="text-white font-semibold hidden sm:block">
                    {session.user.name}
                  </span>
                  {session.user.role === 'admin' && (
                    <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-bold">
                      Admin
                    </span>
                  )}
                </button>

                <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg py-2 border border-gray-200"
                  >
                    <Link
                      href="/mis-ferias"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
                      onClick={() => setShowMenu(false)}
                    >
                      <ClipboardList className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Mis Ferias
                    </Link>
                    <Link
                      href="/mis-productos"
                      className="block px-4 py-2 text-gray-700 hover:bg-gray-100 transition"
                      onClick={() => setShowMenu(false)}
                    >
                      <Gift className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Mis Productos
                    </Link>
                    {session.user.role === 'admin' && (
                      <>
                        <div className="border-t border-gray-200 my-2" />
                        <Link
                          href="/admin"
                          className="block px-4 py-2 text-yellow-700 hover:bg-yellow-50 transition font-semibold"
                          onClick={() => setShowMenu(false)}
                        >
                          <Settings className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Panel Admin
                        </Link>
                      </>
                    )}
                    <div className="border-t border-gray-200 my-2" />
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        signOut({ callbackUrl: '/' });
                      }}
                      className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="inline w-[1.1em] h-[1.1em] -mt-0.5 mr-1.5" />Cerrar Sesión
                    </button>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="stumble-button text-sm"
              >
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
