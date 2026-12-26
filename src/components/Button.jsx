const variants = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 shadow-soft',
  secondary: 'bg-transparent text-ink border border-line hover:border-ink/30 dark:text-ink-inverted dark:border-line-dark',
  ghost: 'bg-transparent text-ink-soft hover:bg-ink/5 dark:text-ink-faint dark:hover:bg-white/5',
  danger: 'bg-transparent text-coral-500 border border-coral-400/40 hover:bg-coral-500/10',
}

const sizes = {
  sm: 'text-sm px-3 py-1.5',
  md: 'text-sm px-4 py-2.5',
  lg: 'text-base px-5 py-3',
}

export default function Button({
  as: Comp = 'button',
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  className = '',
  children,
  ...rest
}) {
  return (
    <Comp
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {Icon && iconPosition === 'left' && <Icon size={16} strokeWidth={2.25} />}
      {children}
      {Icon && iconPosition === 'right' && <Icon size={16} strokeWidth={2.25} />}
    </Comp>
  )
}
