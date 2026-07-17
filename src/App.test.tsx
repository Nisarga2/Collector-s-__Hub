import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('Collector Hub command palette', () => {
  it('opens with Ctrl/Cmd+K and navigates to a result', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    await user.keyboard('{Control>}{k}{/Control}');

    const dialog = await screen.findByRole('dialog', { name: /quick actions/i });
    expect(dialog).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/search actions/i), 'community');
    const action = await screen.findByRole('button', { name: /open community feed/i });
    await user.click(action);

    expect(await screen.findByText(/see what collectors are sharing/i)).toBeInTheDocument();
  });

  it('loads more marketplace products when the sentinel reaches the viewport', async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(6);
    });

    Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: 0 });
    window.dispatchEvent(new Event('scroll'));

    await waitFor(() => {
      expect(screen.getAllByRole('article')).toHaveLength(10);
    });
  });
});
