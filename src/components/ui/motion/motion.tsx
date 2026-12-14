'use client';

import { motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/cn';

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.06, delayChildren: 0.04 },
    },
};

const item = {
    hidden: { opacity: 0, y: 12 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
    },
};

/** Staggers the entrance of its direct <FadeItem> children. */
export function Stagger({
    children,
    className,
    style,
}: {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
}) {
    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className={cn(className)}
            style={style}
        >
            {children}
        </motion.div>
    );
}

/** A single staggered item. Use inside <Stagger>. */
export function FadeItem({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <motion.div variants={item} className={cn(className)}>
            {children}
        </motion.div>
    );
}

/** Standalone fade-in-up, independent of a Stagger parent. */
export function FadeIn({
    children,
    className,
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.4,
                delay,
                ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(className)}
        >
            {children}
        </motion.div>
    );
}
