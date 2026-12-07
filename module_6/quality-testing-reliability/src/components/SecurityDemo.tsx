import { useState } from 'react';
import { getSafeUrl } from '../utils/security';
import { SafeHtml } from './SafeHtml';

const attackHtml = `<p>Course description</p><img src=x onerror="alert('XSS')"><script>alert('xss')</script><a href="javascript:alert(1)">bad link</a>`;

export function SecurityDemo() {
  const [urlInput, setUrlInput] = useState('https://example.com');
  const safeUrl = getSafeUrl(urlInput);

  return (
    <section className="card">
      <h2>Security checks</h2>
      <p>
        User HTML is sanitized before rendering. URLs only allow{' '}
        <code>http:</code> and <code>https:</code>.
      </p>
      <SafeHtml html={attackHtml} />
      <ul>
        <li>
          React escaping renders user text as text; raw HTML must be sanitized.
        </li>
        <li>
          Production auth tokens belong in server-issued HttpOnly cookies, not
          readable localStorage.
        </li>
        <li>
          Cookie sessions still need SameSite, Origin checks or CSRF tokens for
          state-changing requests.
        </li>
        <li>
          Frontend validation is UX and defense-in-depth; the backend must
          enforce the same rules.
        </li>
      </ul>
      <div className="field">
        <label htmlFor="website-url">Course website</label>
        <input
          id="website-url"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
        />
      </div>
      <p className="demo-note">
        {safeUrl ? (
          <>
            Safe URL: <a href={safeUrl}>{safeUrl}</a>
          </>
        ) : (
          'Unsafe or invalid URL rejected.'
        )}
      </p>
    </section>
  );
}
