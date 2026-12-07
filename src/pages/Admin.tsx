import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, naira, plural, SignedOut, type OrderRow, type Stats } from '../components/admin/api';
import { Audience } from '../components/admin/Audience';
import { Orders } from '../components/admin/Orders';

type Session = { email: string | null; signInUrl: string };

// Google sends the visitor back with a token in the address; take it and tidy up at once.
function takeToken(): string | null {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('access_token');
  if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
  return token;
}
const returnedToken = typeof window !== 'undefined' && window.location.pathname === '/admin' ? takeToken() : null;

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');

  const fail = (problem: unknown) => {
    if (problem instanceof SignedOut) setSession((s) => s && { ...s, email: null });
    else setError(problem instanceof Error ? problem.message : 'Something went wrong.');
  };

  const loadOrders = useCallback(async () => {
    setOrders((await api<{ orders: OrderRow[] }>('orders')).orders);
  }, []);

  useEffect(() => {
    document.title = 'OGWA dashboard';
    const start = async () => {
      if (returnedToken) await api('session', { method: 'POST', body: { accessToken: returnedToken } }).catch(fail);
      setSession(await api<Session>('session'));
    };
    start().catch(fail);
  }, []);

  useEffect(() => {
    if (!session?.email) return;
    loadOrders().catch(fail);
    api<Stats>('stats').then(setStats).catch(fail);
  }, [session?.email, loadOrders]);

  const signOut = async () => {
    await api('session', { method: 'DELETE' }).catch(fail);
    setSession((s) => s && { ...s, email: null });
    setOrders(null);
    setStats(null);
  };

  const waiting = orders?.filter((o) => o.delivery === 'to-send').length ?? 0;

  return (
    <main className="min-h-screen bg-[#050505] px-5 py-8 text-left text-gray-400 md:px-12">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link to="/" className="font-display font-semibold text-[#EBC325]">OGWA</Link>
          {session?.email && (
            <p>
              {session.email}
              <button type="button" onClick={signOut} className="ml-4 text-white underline underline-offset-4">Sign out</button>
            </p>
          )}
        </header>

        {error && <p role="alert" className="mt-8 border-l-2 border-red-400 pl-4 text-red-300">{error}</p>}

        {session && !session.email && (
          <section className="mt-24 max-w-md">
            <h1 className="text-4xl font-light text-white">Team sign-in.</h1>
            <p className="mt-4">Orders, visitors and sign-ups, for the OGWA team only.</p>
            <a href={session.signInUrl} className="mt-8 inline-block bg-[#EBC325] px-7 py-3 text-sm font-bold text-black hover:bg-[#FADA5E]">
              Continue with Google
            </a>
          </section>
        )}

        {session?.email && (
          <>
            <section className="mt-14">
              <h1 className="text-4xl font-light text-white md:text-5xl">
                {orders ? `${naira(orders.reduce((sum, o) => sum + o.received, 0))} received` : 'Loading…'}
              </h1>
              {orders && (
                <p className="mt-3 text-lg">
                  {plural(orders.length, 'book order')}.{' '}
                  <span className={waiting ? 'text-[#EBC325]' : ''}>
                    {waiting ? `${plural(waiting, 'paperback')} waiting to be sent.` : 'Nothing waiting to be sent.'}
                  </span>
                </p>
              )}
            </section>

            <div className="mt-14 grid gap-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <section>
                <h2 className="border-b border-white/30 pb-3 text-lg font-medium text-white">Orders</h2>
                {orders && <Orders orders={orders} onSaved={loadOrders} />}
              </section>
              {stats && <Audience stats={stats} />}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
