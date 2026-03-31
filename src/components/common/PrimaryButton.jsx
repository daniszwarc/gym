export default function PrimaryButton({
  children,
  className = '',
  variant = 'primary',
  disabled = false,
  ...props
}) {
  const styles =
    variant === 'ghost'
      ? 'border border-line bg-white/5 text-white hover:bg-white/10'
      : variant === 'accent'
        ? 'bg-ember text-ink hover:bg-amber-300'
        : 'bg-glow text-ink hover:bg-emerald-300';

  return (
    <button
      className={`inline-flex min-h-12 w-full items-center justify-center rounded-2xl px-4 text-sm font-semibold transition ${disabled ? 'cursor-not-allowed opacity-55' : ''} ${styles} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
