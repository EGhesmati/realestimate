/**
 * MyListings Component Tests
 * 
 * İlanlarım bileşeninin render ve interaksiyon testleri.
 */

import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import MyListings from '@/body/panel/components/MyListings';
import listingReducer from '@/body/redux/slices/listing/ListingSlice';
import authReducer from '@/body/redux/slices/auth/AuthSlice';
import { ListingStatus, ListingType, Currency, ListingCategory } from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import { getMyListingsApi } from '@/body/redux/api/listingApi';

// ============================================================================
// MOCK SETUP
// ============================================================================

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

jest.mock('@/body/redux/api/listingApi', () => ({
  getMyListingsApi: jest.fn(),
  deleteListingApi: jest.fn(),
  updateListingStatusApi: jest.fn(),
}));

const mockGetMyListingsApi = getMyListingsApi as jest.Mock;

// ============================================================================
// TEST DATA
// ============================================================================

const mockListing = {
  id: 1,
  listingNumber: '123456789',
  title: 'Test İlan',
  category: ListingCategory.Residential,
  type: ListingType.ForSale,
  propertyType: 1,
  price: 1000000,
  currency: Currency.TRY,
  city: 'İstanbul',
  district: 'Kadıköy',
  neighborhood: 'Moda',
  grossSquareMeters: 150,
  netSquareMeters: 120,
  roomCount: '3+1',
  buildingAge: 5,
  floorNumber: 3,
  coverImageUrl: 'https://example.com/image.jpg',
  status: ListingStatus.Active,
  ownerType: 1,
  createdAt: new Date().toISOString(),
  viewCount: 100,
  favoriteCount: 25,
  isFeatured: false,
  isUrgent: false,
};

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      listing: listingReducer,
      auth: authReducer,
    },
    preloadedState: {
      listing: {
        listings: [],
        featuredListings: [],
        latestListings: [],
        similarListings: [],
        myListings: [],
        currentListing: null,
        currentListingImages: [],
        pagination: null,
        searchParams: null,
        isLoading: false,
        isLoadingDetail: false,
        isCreating: false,
        isUpdating: false,
        isDeleting: false,
        error: null,
        ...initialState.listing,
      },
      auth: {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        ...initialState.auth,
      },
    },
  });
};

// ============================================================================
// TESTS
// ============================================================================

describe('MyListings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetMyListingsApi.mockResolvedValue({
      success: true,
      listings: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        totalCount: 0,
        totalPages: 0,
        hasPrevious: false,
        hasNext: false,
      },
    });
  });

  describe('Rendering', () => {
    test('should render summary strip and filter controls', async () => {
      const store = createMockStore();
      render(
        <Provider store={store}>
          <MyListings />
        </Provider>
      );

      expect(await screen.findByText('Toplam İlan')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /tümü/i })).toBeInTheDocument();
    });

    test('should render loading state', () => {
      mockGetMyListingsApi.mockReturnValue(new Promise(() => {}));

      const store = createMockStore({
        listing: {
          isLoading: true,
        },
      });

      render(
        <Provider store={store}>
          <MyListings />
        </Provider>
      );

      expect(screen.getByText(/İlanlarınız Getiriliyor/i)).toBeInTheDocument();
    });

    test('should render empty state when no listings', async () => {
      const store = createMockStore({
        listing: {
          myListings: [],
          isLoading: false,
        },
      });

      render(
        <Provider store={store}>
          <MyListings />
        </Provider>
      );

      expect(await screen.findByText('Bu kriterde ilan kaydı yok')).toBeInTheDocument();
    });

    test('should render listings when available', async () => {
      mockGetMyListingsApi.mockResolvedValue({
        success: true,
        listings: [mockListing],
        pagination: {
          currentPage: 1,
          pageSize: 10,
          totalCount: 1,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
      });

      const store = createMockStore({
        listing: {
          myListings: [mockListing],
          isLoading: false,
        },
      });

      render(
        <Provider store={store}>
          <MyListings />
        </Provider>
      );

      expect(await screen.findByText('Test İlan')).toBeInTheDocument();
    });

    test('should render statistics', async () => {
      mockGetMyListingsApi.mockResolvedValue({
        success: true,
        listings: [mockListing],
        pagination: {
          currentPage: 1,
          pageSize: 10,
          totalCount: 1,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
      });

      const store = createMockStore({
        listing: {
          myListings: [mockListing],
          isLoading: false,
        },
      });

      render(
        <Provider store={store}>
          <MyListings />
        </Provider>
      );

      expect(await screen.findByText('Toplam İlan')).toBeInTheDocument();
      expect(screen.getAllByText('Yayında').length).toBeGreaterThan(0);
      expect(screen.getByText('Görüntülenme')).toBeInTheDocument();
      expect(screen.getByText('Favori Sayısı')).toBeInTheDocument();
    });
  });

  describe('Status Filter', () => {
    test('should render status filter buttons', async () => {
      mockGetMyListingsApi.mockResolvedValue({
        success: true,
        listings: [mockListing],
        pagination: {
          currentPage: 1,
          pageSize: 10,
          totalCount: 1,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
      });

      const store = createMockStore({
        listing: {
          myListings: [mockListing],
          isLoading: false,
        },
      });

      render(
        <Provider store={store}>
          <MyListings />
        </Provider>
      );

      // Durum filtre butonları: Tümü, Yayında, Onay Bekliyor, Pasif (Gizli)
      expect(await screen.findByRole('button', { name: /tümü/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /yayında/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /onay bekliyor/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /pasif/i })).toBeInTheDocument();
    });
  });
});

