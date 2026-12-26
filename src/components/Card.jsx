export default function Card({ className = '', children, as: Comp = 'div', ...rest }) {
  return (
    <Comp
      className={`rounded-card border border-line bg-surface-soft dark:bg-surface-darkSoft dark:border-line-dark ${className}`}
      {...rest}
    >
      {children}
    </Comp>
  )
}
