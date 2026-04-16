export default function PageTransition({ children, className = '' }) {
  return (
    <div className={`animate-slide-up opacity-0 ${className}`} style={{ animationFillMode: 'forwards' }}>
      {children}
    </div>
  );
}
