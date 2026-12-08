import { useQuery } from '@tanstack/react-query';
import { adminUsersOptions } from '../api/courseApi';

export function AdminPage() {
  const {
    data: users,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery(adminUsersOptions());

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>User management</h1>
          <p>Admin-only area guarded by the user:manage permission.</p>
        </div>
      </div>
      <section className="card">
        {isPending ? (
          <div className="state-panel">Loading users…</div>
        ) : isError ? (
          <div className="state-panel">
            <p>
              {error instanceof Error ? error.message : 'Could not load users.'}
            </p>
            <button
              type="button"
              className="button-primary"
              onClick={() => void refetch()}
            >
              Try again
            </button>
          </div>
        ) : (
          <table className="course-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.role}`}>
                      {user.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
