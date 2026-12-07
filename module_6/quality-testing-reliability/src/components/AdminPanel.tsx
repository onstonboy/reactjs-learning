import { Badge } from './ui';

export default function AdminPanel() {
  return (
    <section className="card">
      <h2>Lazy-loaded admin panel</h2>
      <p>
        This panel is code-split with <code>React.lazy</code> and only downloads
        when opened.
      </p>
      <Badge tone="info">lazy route-like feature</Badge>
    </section>
  );
}
