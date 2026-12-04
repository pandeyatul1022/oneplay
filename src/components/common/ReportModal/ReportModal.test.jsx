import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ReportModal from './ReportModal.jsx';

vi.mock('../../../store/AppContext.jsx', () => ({
  useApp: () => ({
    showToast: vi.fn(),
  }),
}));

describe('ReportModal', () => {
  it('does not render when isOpen is false', () => {
    const { container } = render(
      <ReportModal isOpen={false} onClose={vi.fn()} targetType="video" targetTitle="Test Video" />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders report reasons and allows selecting a reason', () => {
    render(
      <ReportModal isOpen={true} onClose={vi.fn()} targetType="video" targetTitle="Test Video" />
    );
    expect(screen.getByText('Report Video')).toBeInTheDocument();
    expect(screen.getByText('"Test Video"')).toBeInTheDocument();

    const hateRadio = screen.getByDisplayValue('hate');
    fireEvent.click(hateRadio);
    expect(hateRadio).toBeChecked();
  });
});
