interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  fullWidth?: boolean
  disabled?: boolean
  className?: string
}

const sizeClasses = {
  sm: 'py-2 px-4 text-xs',
  md: 'py-3 px-5 text-sm',
  lg: 'py-4 px-6 text-base',
}

const variantClasses = {
  primary: 'bg-ink text-white hover:bg-zinc-700 active:scale-[0.98]',
  outline: 'bg-white text-ink border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 active:scale-[0.98]',
}

function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth,
  disabled,
  className = '',
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        font-semibold rounded-xl transition-all duration-150
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {children}
    </button>
  )
}

export default Button
