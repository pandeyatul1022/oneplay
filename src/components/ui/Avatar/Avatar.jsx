import './Avatar.css';

function Avatar({ src, alt = 'Avatar', size = 'md', className = '' }) {
  return (
    <img
      src={src}
      alt={alt}
      className={`op-avatar op-avatar--${size} ${className}`}
      loading="lazy"
    />
  );
}

export default Avatar;
