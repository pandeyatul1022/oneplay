import './Button.css';

function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  ...props
}) {
  return (
    <button
      className={`op-button op-button--${variant} op-button--${size} ${className}`}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} className="op-button__icon" />}
      {children}
    </button>
  );
}

export default Button;
