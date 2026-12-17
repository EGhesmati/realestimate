import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { UserProfilePage } from '@/body/profile/UserProfilePage';
import { getUserByIdApi } from '@/body/redux/api/authApi';
import { getListingsByUserApi } from '@/body/redux/api/listingApi';
import { useRouter } from 'next/navigation';

// Mocks
jest.mock('next/navigation', () => ({
    useRouter: jest.fn(),
}));

jest.mock('@/body/redux/api/authApi');
jest.mock('@/body/redux/api/listingApi');

const mockGetUserByIdApi = getUserByIdApi as jest.MockedFunction<typeof getUserByIdApi>;
const mockGetListingsByUserApi = getListingsByUserApi as jest.MockedFunction<typeof getListingsByUserApi>;
const mockPush = jest.fn();

describe('UserProfilePage', () => {
    const userId = 'user-123';

    // Default mock data
    const mockUser = {
        id: userId,
        name: 'Test',
        surname: 'User',
        email: 'test@example.com',
        phone: '05555555555',
        profilePictureUrl: 'http://example.com/pic.jpg',
        isAdmin: false,
        isActive: true, // Add missing property
        showEmail: true,
        showPhone: true,
    };

    const mockListings = [
        {
            id: 'listing-1',
            title: 'Test Listing 1',
            price: 1500000,
            currency: 'TL',
            city: 'Istanbul',
            district: 'Kadikoy',
            neighborhood: 'Moda',
            listingNumber: '1001',
            coverImageUrl: 'http://example.com/house.jpg',
            type: 'Satılık',
            // Add other required fields if any (ListingListDto checks)
        }
    ];

    beforeEach(() => {
        jest.clearAllMocks();
        (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    });

    it('should layout loading state initially', () => {
        // Return a promise that doesn't resolve immediately to check loading state
        mockGetUserByIdApi.mockReturnValue(new Promise(() => { }));

        render(<UserProfilePage userId={userId} />);

        expect(screen.getByText(/Profil yükleniyor/i)).toBeInTheDocument();
    });

    it('should render user profile and listings on success', async () => {
        mockGetUserByIdApi.mockResolvedValue({ success: true, user: mockUser });
        mockGetListingsByUserApi.mockResolvedValue({ success: true, listings: mockListings });

        render(<UserProfilePage userId={userId} />);

        await waitFor(() => {
            expect(screen.queryByText(/Profil yükleniyor/i)).not.toBeInTheDocument();
        });

        // Check User Info
        expect(screen.getByText('Test User')).toBeInTheDocument();
        expect(screen.getByText('test@example.com')).toBeInTheDocument();
        expect(screen.getByText('05555555555')).toBeInTheDocument();

        // Check Listings
        expect(screen.getByText('Test Listing 1')).toBeInTheDocument();
        expect(screen.getByText(/Istanbul \/ Kadikoy/i)).toBeInTheDocument();
    });

    it('should handle error state', async () => {
        mockGetUserByIdApi.mockResolvedValue({ success: false, message: 'User not found' });

        render(<UserProfilePage userId={userId} />);

        await waitFor(() => {
            expect(screen.getByText('Kullanıcı profili bulunamadı')).toBeInTheDocument();
            expect(screen.getByText('User not found')).toBeInTheDocument();
        });
    });

    it('should handle privacy settings (hide email/phone)', async () => {
        mockGetUserByIdApi.mockResolvedValue({
            success: true,
            user: { ...mockUser, showEmail: false, showPhone: false }
        });
        mockGetListingsByUserApi.mockResolvedValue({ success: true, listings: [] });

        render(<UserProfilePage userId={userId} />);

        await waitFor(() => {
            expect(screen.getByText('Test User')).toBeInTheDocument();
        });

        // Should not show email/phone text directly
        expect(screen.queryByText('test@example.com')).not.toBeInTheDocument();
        expect(screen.queryByText('05555555555')).not.toBeInTheDocument();

        // Should show privacy message
        expect(
            screen.getByText('İletişim bilgileri gizlilik ayarları gereği maskelenmiştir')
        ).toBeInTheDocument();
    });

    it('should navigate to listing detail on click', async () => {
        mockGetUserByIdApi.mockResolvedValue({ success: true, user: mockUser });
        mockGetListingsByUserApi.mockResolvedValue({ success: true, listings: mockListings });

        render(<UserProfilePage userId={userId} />);

        await waitFor(() => {
            expect(screen.getByText('Test Listing 1')).toBeInTheDocument();
        });

        const listingCard = screen.getByText('Test Listing 1').closest('button');
        fireEvent.click(listingCard!);

        expect(mockPush).toHaveBeenCalledWith('/listing/listing-1');
    });
});
