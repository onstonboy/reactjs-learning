import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('quality course directory', () => {
  it('filters visible courses when the user types in the search box', async () => {
    const user = userEvent.setup();
    render(
      <RouterProvider
        router={createMemoryRouter([{ path: '/', element: <App /> }], {
          initialEntries: ['/'],
        })}
      />,
    );

    expect(
      screen.getByRole('heading', { name: /quality course directory/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('1000 visible courses')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/search courses/i), 'Course 001');
    await waitFor(() => {
      expect(screen.getByText('1 visible courses')).toBeInTheDocument();
    });
  });

  it('shows empty state for a search with no results', async () => {
    const user = userEvent.setup();
    render(
      <RouterProvider
        router={createMemoryRouter([{ path: '/', element: <App /> }], {
          initialEntries: ['/'],
        })}
      />,
    );

    await user.type(
      screen.getByLabelText(/search courses/i),
      'definitely no course',
    );
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /no results/i }),
      ).toBeInTheDocument();
    });
  });
});
