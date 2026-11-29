'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Puzzle, BookOpen, Shirt, Gamepad2, Gift, FerrisWheel, Tent, Sparkles, Users, ArrowRight, type LucideIcon } from 'lucide-react';
import { IconBadge, type Tono } from '@/components/ui/icons';
import Reveal from '@/components/ui/Reveal';
import SpotlightCard from '@/components/ui/SpotlightCard';

const FLOATERS: { Icon: LucideIcon; tono: Tono; cls: string; d: string }[] = [
  { Icon: Puzzle, tono: 'pink', cls: 'top-4 left-[6%]', d: '0s' },
  { Icon: BookOpen, tono: 'cyan', cls: 'top-24 right-[8%]', d: '1s' },
  { Icon: Gamepad2, tono: 'purple', cls: 'bottom-6 left-[14%]', d: '2s' },
  { Icon: Shirt, tono: 'yellow', cls: 'bottom-10 right-[16%]', d: '1.5s' },
];

const MARQUEE: { Icon: LucideIcon; t: string }[] = [
  { Icon: Puzzle, t: 'Juguetes' },
  { Icon: BookOpen, t: 'Libros' },
  { Icon: Shirt, t: 'Ropa' },
  { Icon: Gamepad2, t: 'Videojuegos' },
  { Icon: Gift, t: 'Tesoros' },
  { Icon: FerrisWheel, t: 'Ferias' },
  { Icon: Users, t: 'Comunidad' },
];

const CARDS = [
  { href: '/ferias', Icon: FerrisWheel, tono: 'pink' as Tono, title: 'Ferias', color: 'var(--stumble-pink)', text: 'Gestiona y organiza las ferias de pulgas del condominio' },
  { href: '/productos', Icon: Gift, tono: 'cyan' as Tono, title: 'Productos', color: 'var(--stumble-cyan)', text: 'Explora juguetes, libros y tesoros disponibles' },
];

export default function Home() {
  return (
    <div className="min-h-screen px-6 pb-16">
      <div className="max-w-7xl mx-auto">
        {/* Hero */}
        <section className="relative text-center py-20 md:py-28">
          {FLOATERS.map((f) => (
            <span
              key={f.cls}
              aria-hidden
              className={`absolute hidden sm:block animate-float ${f.cls}`}
              style={{ animationDelay: f.d }}
            >
              <IconBadge icon={f.Icon} tono={f.tono} size="lg" />
            </span>
          ))}
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass inline-block rounded-full px-4 py-1 text-sm font-semibold text-white mb-6"
          >
            <Sparkles className="inline w-4 h-4 -mt-0.5 mr-1 text-[#FFC93C]" />Condominio Nueva Toledo
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center gap-4 flex-wrap text-5xl md:text-8xl font-black leading-tight mb-6"
          >
            <span className="inline-block animate-float"><IconBadge icon={Tent} tono="pink" size="xl" /></span>
            <span className="stumble-title !text-5xl md:!text-8xl">Club Tesoros</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-white/90 text-xl md:text-2xl font-medium max-w-2xl mx-auto mb-10"
          >
            La feria de pulgas donde cada juguete y cada libro encuentra un nuevo hogar.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link href="/productos" className="stumble-button text-lg">
              Ver productos <ArrowRight className="inline w-5 h-5 -mt-0.5" />
            </Link>
            <Link href="/ferias" className="glass rounded-full px-8 py-3 text-white font-bold text-lg transition hover:bg-white/20">
              Ver ferias
            </Link>
          </motion.div>
        </section>

        {/* Marquee */}
        <div className="overflow-hidden -mx-6 py-4 border-y border-white/15 bg-white/5 mb-16 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="marquee-track">
            {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => (
              <span key={i} className="mx-8 inline-flex items-center gap-2 text-white/80 font-bold text-xl whitespace-nowrap">
                <t.Icon className="w-5 h-5 text-[#FFC93C]" />
                {t.t}
              </span>
            ))}
          </div>
        </div>

        {/* Cards principales */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {CARDS.map((c, i) => (
            <Reveal key={c.href} delay={i * 0.15}>
              <Link href={c.href} className="block group">
                <SpotlightCard whileHover={{ y: -8, rotate: i ? 0.6 : -0.6 }} className="p-8 h-full hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                  <div className="mb-4 inline-block transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <IconBadge icon={c.Icon} tono={c.tono} size="xl" />
                  </div>
                  <h2 className="text-3xl font-bold mb-3" style={{ color: c.color }}>
                    {c.title}
                  </h2>
                  <p className="text-gray-600 text-lg">{c.text}</p>
                  <span className="mt-4 inline-block font-semibold text-gray-400 transition-all group-hover:translate-x-2 group-hover:text-gray-700">
                    Entrar <ArrowRight className="inline w-4 h-4 -mt-0.5" />
                  </span>
                </SpotlightCard>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Información */}
        <Reveal>
          <div className="stumble-card no-lift p-8">
            <h3 className="text-2xl font-bold mb-4" style={{ color: '#e0a800' }}>
              ¿Qué es Club Tesoros?
            </h3>
            <p className="text-gray-700 text-lg leading-relaxed mb-4">
              Club Tesoros es la plataforma para gestionar las ferias de pulgas en nuestro condominio Nueva Toledo.
              Aquí podrás vender juguetes, libros y muchos otros objetos que ya no utilizas, pero que pueden ser el
              tesoro perfecto para otro amiguito de la comunidad.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              {[
                { Icon: Puzzle, tono: 'pink' as Tono, t: 'Juguetes', c: 'bg-pink-50' },
                { Icon: BookOpen, tono: 'yellow' as Tono, t: 'Libros', c: 'bg-yellow-50' },
                { Icon: Gamepad2, tono: 'cyan' as Tono, t: 'Y mucho más', c: 'bg-cyan-50' },
              ].map((x, i) => (
                <motion.div
                  key={x.t}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12 }}
                  whileHover={{ scale: 1.06, rotate: 1.5 }}
                  className={`text-center p-4 rounded-xl ${x.c}`}
                >
                  <IconBadge icon={x.Icon} tono={x.tono} className="mb-2" />
                  <p className="font-semibold text-gray-700">{x.t}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
