import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TrendingPage from './TrendingPage.jsx';
import { mockVideos } from '../services/mockData.js';

vi.mock('../store/AppContext.jsx', () => ({
  useApp: () => ({
    mockVideos,
    userVideos: [],
    watchHistory: [],
  }),
}));

describe('TrendingPage', () => {
  it('renders Trending header, category tabs, and ranked videos', () => {
    render(
      <MemoryRouter>
        <TrendingPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Trending')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Now' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Music' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gaming' })).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();
  });

  it('filters videos when clicking Gaming tab', () => {
    render(
      <MemoryRouter>
        <TrendingPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Gaming' }));
    expect(screen.getByText(/Cyberpunk 2077/i)).toBeInTheDocument();
  });
});
