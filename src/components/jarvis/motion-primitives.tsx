"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "motion/react";
import { useEffect } from "react";

/* ── Varianti di entrata a stagger (giro d'onore iniziale della home) ── */

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.08 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export function StaggerGroup({
  children,
  className,
  ...rest
}: React.ComponentProps<typeof motion.div>) {
  return (
    <motion.div
      className={className}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  ...rest
}: React.ComponentProps<typeof motion.div>) {
  return (
    <motion.div className={className} variants={staggerItem} {...rest}>
      {children}
    </motion.div>
  );
}

/* ── Contatore numerico con easing (doppia cornice, KPI, ring) ──────── */

export function AnimatedNumber({
  value,
  format,
  className,
  delay = 0,
  duration = 1.5,
}: {
  value: number;
  format?: (v: number) => string;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => (format ? format(v) : Math.round(v).toString()));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [value, reduce, mv, delay, duration]);

  return <motion.span className={className}>{text}</motion.span>;
}

/* ── Effetto "macchina da scrivere" per le risposte dell'assistente ─── */

export function Typewriter({
  text,
  className,
  speed = 12,
}: {
  text: string;
  className?: string;
  speed?: number;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const out = useTransform(mv, (v) => text.slice(0, Math.round(v)));

  useEffect(() => {
    if (reduce) {
      mv.set(text.length);
      return;
    }
    const controls = animate(mv, text.length, { duration: (text.length * speed) / 1000, ease: "linear" });
    return () => controls.stop();
  }, [text, reduce, mv, speed]);

  return <motion.p className={className}>{out}</motion.p>;
}
