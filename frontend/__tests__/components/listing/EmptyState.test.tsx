/**
 * EmptyState Component Tests
 * 
 * Boş durum bileşeninin testleri.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import EmptyState from '@/body/listing/components/EmptyState';

// ============================================================================
// TESTS
// ============================================================================

describe('EmptyState', () => {
  const mockOnClearFilters = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('should render empty state message', () => {
      render(<EmptyState onClearFilters={mockOnClearFilters} />);

      expect(screen.getByText(/ilan bulunamadı/i)).toBeInTheDocument();
    });

    test('should render description text', () => {
      render(<EmptyState onClearFilters={mockOnClearFilters} />);

      expect(
        screen.getByText(/seçili filtrelere uyan veya şu anda yayında olan bir gayrimenkul kaydı bulunmuyor/i)
      ).toBeInTheDocument();
    });

    test('should render clear filters button', () => {
      render(<EmptyState onClearFilters={mockOnClearFilters} />);

      expect(screen.getByRole('button', { name: /filtreleri temizle/i })).toBeInTheDocument();
    });

    test('should render empty state icon and publish listing link', () => {
      render(<EmptyState onClearFilters={mockOnClearFilters} />);

      expect(document.querySelector('svg.lucide-compass')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'İlan Yayınla' })).toHaveAttribute('href', '/panel');
    });
  });

  describe('Interactions', () => {
    test('should call onClearFilters when button is clicked', () => {
      render(<EmptyState onClearFilters={mockOnClearFilters} />);

      const clearButton = screen.getByRole('button', { name: /filtreleri temizle/i });
      fireEvent.click(clearButton);

      expect(mockOnClearFilters).toHaveBeenCalledTimes(1);
    });
  });
});

