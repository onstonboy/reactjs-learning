import { sanitizeHtml } from '../utils/security';

export function SafeHtml({ html }: { html: string }) {
  return (
    <div
      className="demo-note"
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
    />
  );
}
