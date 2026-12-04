import './Skeleton.css';

function Skeleton({ width, height, borderRadius, className = '' }) {
  return (
    <div
      className={`op-skeleton animate-shimmer ${className}`}
      style={{
        width: width || '100%',
        height: height || '20px',
        borderRadius: borderRadius || 'var(--radius-md)',
      }}
    />
  );
}

export default Skeleton;
