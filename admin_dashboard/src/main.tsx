import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

type Profile = { id: number; username: string; role_name: 'admin' | 'kitchen' | 'customer' };
type Health = 'Checking' | 'Online' | 'Unavailable';
type Permission = 'Checking' | 'Allowed' | 'Restricted' | 'Unavailable';

async function serviceStatus(url: string, signal: AbortSignal): Promise<Health> {
  try {
    const response = await fetch(url, { signal, cache: 'no-store' });
    return response.ok ? 'Online' : 'Unavailable';
  } catch {
    return 'Unavailable';
  }
}

function SignIn({ onSignIn }: { onSignIn: (token: string) => void }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setError('');
    setPending(true);

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: String(fields.get('username') ?? '').trim(),
          password: String(fields.get('password') ?? ''),
        }),
      });
      if (response.status === 401) {
        setError('Check your username and password.');
        return;
      }
      if (!response.ok) {
        setError(response.status === 422 ? 'Enter a valid username and password.' : 'Sign-in is temporarily unavailable.');
        return;
      }
      const result: { access_token: string } = await response.json();
      onSignIn(result.access_token);
    } catch {
      setError('Could not reach the backend. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel signin" aria-labelledby="signin-heading">
      <h2 id="signin-heading">Sign in</h2>
      <p className="muted">Use your Orion account to view your profile and kitchen access.</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" autoComplete="username" placeholder="demo-admin" required minLength={3} maxLength={64} />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={128} />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  );
}

function ServiceCard({ name, detail, status }: { name: string; detail: string; status: Health }) {
  return (
    <article className="service">
      <div>
        <h3>{name}</h3>
        <p className="muted">{detail}</p>
      </div>
      <span className="status" data-status={status}>{status}</span>
    </article>
  );
}

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [permission, setPermission] = useState<Permission>('Checking');
  const [profileError, setProfileError] = useState('');
  const [api, setApi] = useState<Health>('Checking');
  const [database, setDatabase] = useState<Health>('Checking');
  const [refresh, setRefresh] = useState(0);

  const signOut = useCallback(() => {
    setToken(null);
    setProfile(null);
    setPermission('Checking');
    setProfileError('');
  }, []);

  useEffect(() => {
    const request = new AbortController();
    void Promise.all([
      serviceStatus('/health/live', request.signal),
      serviceStatus('/health/ready', request.signal),
    ]).then(([apiStatus, databaseStatus]) => {
      if (request.signal.aborted) return;
      setApi(apiStatus);
      setDatabase(databaseStatus);
    });
    return () => request.abort();
  }, [refresh]);

  useEffect(() => {
    if (!token) return;
    const request = new AbortController();
    const options = {
      headers: { Authorization: `Bearer ${token}` },
      signal: request.signal,
    };

    async function loadAccount() {
      try {
        const account = await fetch('/api/v1/auth/me', options);
        if (request.signal.aborted) return;
        if (account.status === 401) {
          signOut();
          return;
        }
        if (!account.ok) throw new Error('Account unavailable');
        const user: Profile = await account.json();
        if (request.signal.aborted) return;
        setProfile(user);
        const kitchen = await fetch('/api/v1/kitchen/access', options);
        if (request.signal.aborted) return;
        if (kitchen.status === 401) {
          signOut();
          return;
        }
        setPermission(kitchen.ok ? 'Allowed' : kitchen.status === 403 ? 'Restricted' : 'Unavailable');
      } catch {
        if (request.signal.aborted) return;
        setPermission('Unavailable');
        setProfileError('Some account information could not be loaded.');
      }
    }

    void loadAccount();
    return () => request.abort();
  }, [token, refresh, signOut]);

  const refreshStatus = () => {
    setApi('Checking');
    setDatabase('Checking');
    setPermission('Checking');
    setProfileError('');
    setRefresh(value => value + 1);
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Orion operations home">
          <span className="brand-mark" aria-hidden="true">O</span>
          <span>Orion<small>Restaurant operations</small></span>
        </a>
        <nav aria-label="Workspace">
          <a href="#overview" aria-current="page">Overview</a>
          <a href="#account">Account</a>
          <a href="/docs">API documentation <span aria-hidden="true">↗</span></a>
        </nav>
        <p className="sidebar-footer">Deliver Order Robot System</p>
      </aside>

      <main className="workspace" id="overview">
        <header className="topbar">
          <span>Operations / Overview</span>
          {token && <button className="secondary" onClick={signOut}>Sign out</button>}
        </header>
        <div className="content">
          <section className="intro">
            <h1>Operations overview</h1>
            <p>Check service availability and your access to restaurant operations.</p>
          </section>
          <div className="dashboard-grid">
            <section className="panel health" aria-labelledby="health-heading">
              <div className="panel-heading">
                <h2 id="health-heading">Service status</h2>
                <button className="secondary" onClick={refreshStatus}>Refresh</button>
              </div>
              <div aria-live="polite">
                <ServiceCard name="FastAPI" detail="Application server" status={api} />
                <ServiceCard name="PostgreSQL" detail="Database readiness" status={database} />
              </div>
            </section>

            <div id="account">
              {token ? (
                <section className="panel account" aria-labelledby="account-heading">
                  <h2 id="account-heading">Your account</h2>
                  {profile && (
                    <dl>
                      <div><dt>Username</dt><dd>{profile.username}</dd></div>
                      <div><dt>Role</dt><dd>{profile.role_name}</dd></div>
                      <div><dt>Kitchen access</dt><dd>{permission}</dd></div>
                    </dl>
                  )}
                  {profileError && <p className="error" role="alert">{profileError}</p>}
                  {!profile && !profileError && <p role="status">Loading your account…</p>}
                </section>
              ) : <SignIn onSignIn={setToken} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
