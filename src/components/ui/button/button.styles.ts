import { cva } from 'class-variance-authority';

export const buttonStyles = cva(
  `
  inline-flex items-center justify-center gap-2
  rounded-lg
  text-sm font-medium whitespace-nowrap
  transition-[background-color,border-color,color,box-shadow,transform]
  duration-200
  ease-[cubic-bezier(.22,1,.36,1)]
  cursor-pointer select-none
  focus-visible:outline-none
  focus-visible:ring-2
  focus-visible:ring-primary
  focus-visible:ring-offset-2
  focus-visible:ring-offset-[var(--background)]
  active:translate-y-px
  disabled:cursor-not-allowed
  disabled:opacity-50
  disabled:translate-y-0
  disabled:hover:translate-y-0
  [&_svg]:size-4
  [&_svg]:shrink-0
  `,
  {
    variants: {
      variant: {
        primary:
          `
        bg-primary
        text-white
        shadow-[var(--shadow-sm)]
        hover:bg-[var(--primary-hover)]
        hover:-translate-y-px
        hover:shadow-[var(--shadow-md)]
        active:translate-y-px
        active:shadow-[var(--shadow-sm)]
        `,
        secondary:
          `
        border
        border-(--border)
        bg-surface
        text-(--text-primary)
        shadow-[var(--shadow-sm)]
        hover:border-[color-mix(in_srgb,var(--primary)_20%,var(--border))]
        hover:bg-[color-mix(in_srgb,var(--surface)_96%,white)]
        hover:-translate-y-px
        hover:shadow-[var(--shadow-md)]
        `,
        outline:
          `
        border
        border-(--border)
        bg-transparent
        text-(--text-primary)
        hover:border-primary
        hover:bg-[color-mix(in_srgb,var(--primary)_6%,transparent)]
        hover:-translate-y-px
        `,
        ghost:
          `
        bg-transparent
        text-(--text-primary)
        hover:bg-[color-mix(in_srgb,var(--text-secondary)_12%,transparent)]
        hover:text-primary
        `,
        danger:
          `
        bg-danger
        text-white
        shadow-[var(--shadow-sm)]
        focus-visible:ring-danger
        hover:brightness-105
        hover:-translate-y-px
        hover:shadow-[var(--shadow-md)]
        `,
        success:
          `
        bg-success
        text-white
        shadow-[var(--shadow-sm)]
        hover:brightness-105
        hover:-translate-y-px
        hover:shadow-[var(--shadow-md)]
        `,
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);
