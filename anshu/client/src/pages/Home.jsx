import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <main className="mx-auto grid min-h-[80vh] w-full max-w-7xl place-items-center px-4 py-10">
      <section className="glass fade-in w-full rounded-3xl p-8 md:p-12">
        <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Final Year Project</p>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-6xl">
          Crack interviews with an
          <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-sky-400 bg-clip-text text-transparent">
            {' '}
            AI Mock Interview Analyzer
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-base text-[color:var(--muted)] md:text-lg">
          Upload your resume for ATS insights, run role-based mock interviews, and get instant AI feedback
          with score breakdowns and improvement plans.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-900" to="/signup">
            Start Free
          </Link>
          <Link className="rounded-xl bg-white/10 px-5 py-3 font-semibold" to="/dashboard">
            Go to Dashboard
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
