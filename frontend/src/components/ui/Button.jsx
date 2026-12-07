export default function Button({ children, variant = 'primary', size = 'normal', className = '', type = 'button', disabled = false, ...props }) {
  return <button type={type} className={`button button-${variant} button-${size} ${className}`} disabled={disabled} {...props}>{children}</button>
}
