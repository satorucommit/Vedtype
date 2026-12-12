import { useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      '404 Error: User attempted to access non-existent route:',
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      <div className="text-center space-y-3">
        <h1
          className="text-6xl font-bold tabular-nums"
          style={{ color: 'var(--main)', fontFamily: 'var(--typing-font)' }}
        >
          404
        </h1>
        <p className="text-base text-[var(--sub)]">Page not found</p>
        <Link
          to="/"
          className="inline-block rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'var(--main)',
            color: 'hsl(var(--primary-foreground))',
          }}
        >
          Return to VedTyper
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
