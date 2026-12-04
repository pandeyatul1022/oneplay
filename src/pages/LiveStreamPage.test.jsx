import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LiveStreamPage from './LiveStreamPage.jsx';

vi.mock('../store/AppContext.jsx', () => ({
  useApp: () => ({
    subscribedChannels: [],
    toggleSubscribe: vi.fn(),
    showToast: vi.fn(),
  }),
}));

vi.mock('../features/video-player/index.js', () => ({
  Player: ({ title }) => <div data-testid="mock-player">{title}</div>,
}));

describe('LiveStreamPage', () => {
  it('renders Live Streams Hub and allows sending a chat message', () => {
    // jsdom does not implement scrollIntoView
    Element.prototype.scrollIntoView = vi.fn();

    render(
      <MemoryRouter>
        <LiveStreamPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Live Streams Hub')).toBeInTheDocument();
    expect(screen.getByText('Live Chat')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Chat as You...');
    fireEvent.change(input, { target: { value: 'Hello from enterprise QA!' } });
    fireEvent.submit(input.closest('form'));

    expect(screen.getByText('Hello from enterprise QA!')).toBeInTheDocument();
  });
});
