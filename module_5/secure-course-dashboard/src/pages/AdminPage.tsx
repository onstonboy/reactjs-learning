export function AdminPage() {
  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Admin area</h1>
          <p>
            This route is protected by both a route loader and mock-server
            permission checks.
          </p>
        </div>
      </div>
      <section className="card">
        <h2>Authorization evidence</h2>
        <ul>
          <li>Students cannot open this route.</li>
          <li>Instructors receive a 403 response.</li>
          <li>Admins can access user and course administration.</li>
        </ul>
      </section>
    </main>
  );
}
