/**
 * Footer Component Tests
 * 
 * Footer bileşeninin render ve link testleri.
 */

import { render, screen, fireEvent } from '@testing-library/react';
import Footer from '@/body/components/Footer';

// ============================================================================
// TESTS
// ============================================================================

describe('Footer', () => {
  describe('Rendering', () => {
    test('should render brand and description', () => {
      render(<Footer />);
      expect(screen.getByText('RealEstimate')).toBeInTheDocument();
      expect(
        screen.getByText(/Satılık ve kiralık konut, iş yeri ve arsa ilanlarını/i)
      ).toBeInTheDocument();
    });

    test('should render section headings', () => {
      render(<Footer />);
      expect(screen.getByRole('heading', { name: 'Platform' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'İletişim Bilgileri' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'İlan Bülteni' })).toBeInTheDocument();
    });

    test('should render copyright text', () => {
      render(<Footer />);
      const year = new Date().getFullYear();
      expect(
        screen.getByText(new RegExp(`© ${year} RealEstimate · Tüm hakları saklıdır`, 'i'))
      ).toBeInTheDocument();
    });

    test('should render contact information', () => {
      render(<Footer />);
      expect(screen.getByText(/Levent Mah. Büyükdere Cad/i)).toBeInTheDocument();
      expect(screen.getByText('+90 212 555 1234')).toBeInTheDocument();
      expect(screen.getByText('info@realestimate.com')).toBeInTheDocument();
    });
  });

  describe('Navigation Links', () => {
    test('should render quick links with correct hrefs', () => {
      render(<Footer />);

      const homeLink = screen.getByRole('link', { name: 'Ana Sayfa' });
      expect(homeLink).toHaveAttribute('href', '/');

      const listingsLink = screen.getByRole('link', { name: 'Tüm İlanlar' });
      expect(listingsLink).toHaveAttribute('href', '/listing');

      const aboutLink = screen.getByRole('link', { name: 'Hakkımızda' });
      expect(aboutLink).toHaveAttribute('href', '/about');

      const contactLink = screen.getByRole('link', { name: 'İletişim' });
      expect(contactLink).toHaveAttribute('href', '/contact');
    });

    test('should render brand link pointing to home', () => {
      render(<Footer />);
      const brandLink = screen.getByRole('link', { name: /RealEstimate/i });
      expect(brandLink).toHaveAttribute('href', '/');
    });

    test('should render bottom links', () => {
      render(<Footer />);
      const principlesLink = screen.getByRole('link', { name: 'Platform İlkeleri' });
      expect(principlesLink).toHaveAttribute('href', '/about');

      const supportLink = screen.getByRole('link', { name: 'Destek & İletişim' });
      expect(supportLink).toHaveAttribute('href', '/contact');
    });
  });

  describe('Newsletter', () => {
    test('should render newsletter form and handle subscription', () => {
      render(<Footer />);
      const emailInput = screen.getByPlaceholderText('E-posta adresiniz');
      const submitButton = screen.getByRole('button', { name: /Bültene abone ol/i });

      expect(emailInput).toBeInTheDocument();
      expect(submitButton).toBeInTheDocument();

      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.click(submitButton);

      expect(screen.getByText('Kaydınız alındı. Teşekkür ederiz.')).toBeInTheDocument();
    });
  });
});
