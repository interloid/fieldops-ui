'use client';

import {
    type ComponentPropsWithoutRef,
    type ReactNode,
    createContext,
    useContext
} from 'react';
import { cn } from '@/lib/cn';

export type CardVariant = 'bordered' | 'floating';

const CardVariantContext = createContext<CardVariant>('floating');

export function CardSurface({
    variant,
    children,
}: Readonly<{ variant: CardVariant; children: ReactNode }>) {
    return (
        <CardVariantContext.Provider value={variant}>
            {children}
        </CardVariantContext.Provider>
    );
}

type CardProps = Readonly<
    ComponentPropsWithoutRef<'div'> & {
        children: ReactNode;
        hover?: boolean;
        variant?: CardVariant;
    }
>;

const baseStyles = `
relative
rounded-lg
p-[var(--surface-padding)]
transition-[background-color,border-color,box-shadow]
duration-200
ease-[cubic-bezier(0.22,1,0.36,1)]
`;

const surfaceStyles = `
bg-surface
backdrop-blur-md
`;

const floatingStyles = `
shadow-[var(--shadow-md)]
`;

const borderedStyles = `
shadow-none
`;

const floatingHoverStyles = `
hover:shadow-[var(--shadow-hover)]
hover:border-[var(--border-primary)]
`;

const borderedHoverStyles = `
hover:shadow-[var(--shadow-hover)]
hover:border-[var(--border-primary)]
`;

export function Card({
    children,
    className,
    hover = true,
    variant,
    ...props
}: CardProps) {
    const contextVariant = useContext(CardVariantContext);
    const isFloating = (variant ?? contextVariant) === 'floating';

    return (
        <div
            {...props}
            className={cn(
                baseStyles,
                surfaceStyles,
                isFloating
                    ? floatingStyles
                    : borderedStyles,
                hover &&
                (isFloating
                    ? floatingHoverStyles
                    : borderedHoverStyles),
                className,
            )}
        >
            {children}
        </div>
    );
}
