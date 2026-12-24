import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PromptPage from './PromptPage.jsx';

function renderStudio() {
  return render(
    <MemoryRouter initialEntries={['/prompt']}>
      <PromptPage />
    </MemoryRouter>
  );
}

describe('PromptPage studio', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks generation when product name is empty or hardware-branded for SaaS', () => {
    renderStudio();

    fireEvent.click(screen.getByRole('button', { name: /generate hero visual/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/please enter a product name/i);

    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: 'iPhone Studio' },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/software-style names/i);
  });

  it('applies quick preset and updates Prompt Inspector', () => {
    renderStudio();

    fireEvent.click(screen.getByRole('button', { name: 'Fintech SaaS' }));
    expect(screen.getByLabelText(/product name/i)).toHaveValue('VaultFlow');

    fireEvent.click(screen.getByRole('button', { name: /prompt inspector/i }));
    expect(screen.getByText(/VaultFlow/)).toBeInTheDocument();
  });

  it('shows non-blocking tone suggestion chip and applies selected tone', () => {
    renderStudio();

    fireEvent.change(screen.getByLabelText(/tone/i), {
      target: { value: 'Friendly & playful' },
    });
    expect(screen.getByRole('status')).toHaveTextContent(/uncommon for Fintech/i);

    fireEvent.click(screen.getByRole('button', { name: /use clean & minimal/i }));
    expect(screen.getByLabelText(/tone/i)).toHaveValue('Clean & minimal');
  });

  it('recovers cleanly on API error instead of crashing', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Provider rate limit hit' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    renderStudio();
    fireEvent.click(screen.getByRole('button', { name: 'Fintech SaaS' }));
    fireEvent.click(screen.getByRole('button', { name: /generate hero visual/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Provider rate limit hit/i);
    });
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('renders generated image, stores it in history gallery, and supports delete', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ image: 'QUJDRA==' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    renderStudio();
    fireEvent.click(screen.getByRole('button', { name: 'AI DevTool' }));
    fireEvent.click(screen.getByRole('button', { name: /generate hero visual/i }));

    await waitFor(() => {
      const alert = screen.queryByRole('alert');
      if (alert) {
        throw new Error(`Unexpected alert: ${alert.textContent}`);
      }
      expect(screen.getByText('Generation History')).toBeInTheDocument();
    });
    expect(screen.getByAltText(/generated hero visual for tracepilot/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /delete tracepilot/i }));
    await waitFor(() => {
      expect(screen.queryByText('Generation History')).not.toBeInTheDocument();
    });
  });
});
