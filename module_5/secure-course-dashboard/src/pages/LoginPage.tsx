import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';
import { login } from '../api/authApi';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthProvider';
import { getSafeRedirect } from '../auth/getSafeRedirect';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { state, setAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirectTo'));

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (state.status === 'authenticated') {
      navigate(redirectTo, { replace: true });
    }
  }, [state.status, navigate, redirectTo]);

  async function onSubmit(values: LoginValues) {
    try {
      const { user } = await login(values.email, values.password);
      setAuthenticated(user);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 429
          ? 'Too many attempts. Please wait and try again.'
          : 'Invalid email or password';
      setError('root', { message });
    }
  }

  return (
    <section className="card login-card">
      <h1>Sign in</h1>
      <p className="demo-note">
        Demo users: admin@demo.com, teacher1@demo.com, teacher2@demo.com,
        student@demo.com — password: Password123!
      </p>
      {state.status === 'unauthenticated' && state.message ? (
        <div className="notice notice-error" role="alert">
          {state.message}
        </div>
      ) : null}
      {errors.root?.message ? (
        <div className="notice notice-error" role="alert">
          {errors.root.message}
        </div>
      ) : null}
      <form className="form-grid" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email ? (
            <span className="error-text">{errors.email.message}</span>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          {errors.password ? (
            <span className="error-text">{errors.password.message}</span>
          ) : null}
        </div>
        <button
          type="submit"
          className="button-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </section>
  );
}
