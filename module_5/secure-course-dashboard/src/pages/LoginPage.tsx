import {
  Form,
  useActionData,
  useNavigation,
  useSearchParams,
} from 'react-router';

interface LoginActionData {
  error?: string;
}

export function LoginPage() {
  const actionData = useActionData() as LoginActionData | undefined;
  const [searchParams] = useSearchParams();
  const navigation = useNavigation();
  const busy = navigation.state !== 'idle';
  const next = searchParams.get('next') ?? '/courses';

  return (
    <main className="login-page">
      <section className="card login-card">
        <h1>Sign in</h1>
        <p className="demo-note">
          Demo users: admin/admin123, instructor/teach123, student/learn123.
        </p>
        {searchParams.get('reason') === 'expired' ? (
          <div className="notice notice-error" role="alert">
            Your session expired. Please sign in again.
          </div>
        ) : null}
        {actionData?.error ? (
          <div className="notice notice-error" role="alert">
            {actionData.error}
          </div>
        ) : null}
        <Form method="post" className="form-grid">
          <input type="hidden" name="next" value={next} />
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <button type="submit" className="button-primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </Form>
      </section>
    </main>
  );
}
