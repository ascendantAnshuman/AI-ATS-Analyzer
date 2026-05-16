import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <main className="mx-auto grid min-h-[80vh] max-w-3xl place-items-center px-4">
      <div className="glass rounded-2xl p-8 text-center">
        <h1 className="text-3xl font-bold">404 - Page not found</h1>
        <p className="mt-2 text-sm text-[color:var(--muted)]">The page you are looking for does not exist.</p>
        <Link to="/" className="mt-4 inline-block rounded-xl bg-cyan-400 px-4 py-2 font-semibold text-slate-900">
          Go Home
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
