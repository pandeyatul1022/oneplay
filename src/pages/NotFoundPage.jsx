import { Link } from 'react-router-dom';

function NotFoundPage({ message = "This page isn't available. Sorry about that." }) {
  return (
    <div className="page page--notfound" style={{ textAlign: 'center', paddingTop: '80px' }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '16px' }}>404</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
        {message}
      </p>
      <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
        Go back to Home
      </Link>
    </div>
  );
}

export default NotFoundPage;
