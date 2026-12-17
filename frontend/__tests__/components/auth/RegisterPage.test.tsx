import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import RegisterPage from '@/body/auth/RegisterPage';
import { useAppDispatch, useAppSelector } from '@/body/redux/hooks';
import { register, clearError } from '@/body/redux/slices/auth/AuthSlice';
import { useRouter } from 'next/navigation';

// Mocks
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
}));

jest.mock('@/body/redux/hooks', () => ({
    useAppDispatch: jest.fn(),
    useAppSelector: jest.fn(),
}));

jest.mock('@/body/redux/slices/auth/AuthSlice', () => ({
    register: jest.fn(),
    clearError: jest.fn(),
    selectIsLoading: jest.fn(),
    selectError: jest.fn(),
    selectIsAuthenticated: jest.fn(),
}));

jest.mock('@/body/auth/components/GoogleLoginButton', () => {
    return function MockGoogleLoginButton() {
        return <div data-testid="google-signup-button">Google Signup</div>;
    };
});

// Mock validation utils if needed, but using real ones is better for integration.
// Assuming they work. If tests fail due to validation, we know where to look.

describe('RegisterPage', () => {
    const mockDispatch = jest.fn();
    const mockPush = jest.fn();

    const defaultSelectors = {
        isLoading: false,
        error: null,
        isAuthenticated: false,
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (useAppDispatch as jest.Mock).mockReturnValue(mockDispatch);
        (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
        (register as unknown as jest.Mock).mockReturnValue({ type: 'auth/register/pending' });

        setupSelectors();
    });

    const setupSelectors = (overrides: Partial<typeof defaultSelectors> = {}) => {
        const values = { ...defaultSelectors, ...overrides };

        (useAppSelector as jest.Mock).mockImplementation((selector) => {
            const authSlice = require('@/body/redux/slices/auth/AuthSlice');
            if (selector === authSlice.selectIsLoading) return values.isLoading;
            if (selector === authSlice.selectError) return values.error;
            if (selector === authSlice.selectIsAuthenticated) return values.isAuthenticated;
            return undefined;
        });
    };

    it('should render register form', () => {
        const { container } = render(<RegisterPage />);

        expect(screen.getByText('Yeni Hesap Oluşturun')).toBeInTheDocument();
        expect(container.querySelector('input[name="name"]')).toBeInTheDocument();
        expect(container.querySelector('input[name="surname"]')).toBeInTheDocument();
        expect(container.querySelector('input[name="email"]')).toBeInTheDocument();
        expect(container.querySelector('input[name="phone"]')).toBeInTheDocument();
        expect(container.querySelector('input[name="password"]')).toBeInTheDocument();
        expect(container.querySelector('input[name="confirmPassword"]')).toBeInTheDocument();
        expect(screen.getByRole('checkbox')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Kayıt Ol' })).toBeInTheDocument();
    });

    it('should show validation errors on submit with empty fields', async () => {
        render(<RegisterPage />);

        const submitBtn = screen.getByRole('button', { name: 'Kayıt Ol' });
        fireEvent.click(submitBtn);

        expect(screen.getByText('Ad en az 2 karakter olmalıdır.')).toBeInTheDocument();
        expect(screen.getByText('Kullanım koşullarını kabul etmelisiniz.')).toBeInTheDocument();
    });

    it('should validate password match', () => {
        const { container } = render(<RegisterPage />);

        const passwordInput = container.querySelector('input[name="password"]');
        const confirmInput = container.querySelector('input[name="confirmPassword"]');

        if (passwordInput && confirmInput) {
            fireEvent.change(passwordInput, { target: { value: 'Pass1234' } });
            fireEvent.change(confirmInput, { target: { value: 'Different' } });

            expect(screen.getByText('Şifreler eşleşmiyor.')).toBeInTheDocument();
        } else {
            throw new Error('Inputs not found');
        }
    });

    it('should submit form with valid data', async () => {
        const { container } = render(<RegisterPage />);

        fireEvent.change(container.querySelector('input[name="name"]')!, { target: { value: 'Test' } });
        fireEvent.change(container.querySelector('input[name="surname"]')!, { target: { value: 'User' } });
        fireEvent.change(container.querySelector('input[name="email"]')!, { target: { value: 'test@example.com' } });
        fireEvent.change(container.querySelector('input[name="phone"]')!, { target: { value: '05555555555' } });
        fireEvent.change(container.querySelector('input[name="password"]')!, { target: { value: 'Pass1234' } });
        fireEvent.change(container.querySelector('input[name="confirmPassword"]')!, { target: { value: 'Pass1234' } });

        const checkbox = screen.getByRole('checkbox');
        if (!checkbox.hasAttribute('checked')) fireEvent.click(checkbox);

        const submitBtn = screen.getByRole('button', { name: 'Kayıt Ol' });
        fireEvent.click(submitBtn);

        expect(mockDispatch).toHaveBeenCalledWith(register({
            name: 'Test',
            surname: 'User',
            email: 'test@example.com',
            phone: '05555555555',
            password: 'Pass1234',
            confirmPassword: 'Pass1234'
        }));
    });

    it('should redirect if authenticated', () => {
        setupSelectors({ isAuthenticated: true });
        render(<RegisterPage />);
        expect(mockPush).toHaveBeenCalledWith('/panel');
    });
});
