/**
 * FavoriteListings Component Tests
 * 
 * Favori İlanlar bileşeninin render ve interaksiyon testleri.
 */

import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import FavoriteListings from '@/body/panel/components/FavoriteListings';
import favoriteReducer from '@/body/redux/slices/favorite/FavoriteSlice';
import authReducer from '@/body/redux/slices/auth/AuthSlice';
import { ListingType, Currency } from '@/body/redux/slices/listing/DTOs/ListingDTOs';
import { getMyFavoritesApi } from '@/body/redux/api/favoriteApi';

// ============================================================================
// MOCK SETUP
// ============================================================================

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

jest.mock('@/body/redux/api/favoriteApi', () => ({
  getMyFavoritesApi: jest.fn(),
  addToFavoritesApi: jest.fn(),
  removeFromFavoritesApi: jest.fn(),
  toggleFavoriteApi: jest.fn(),
  updateFavoriteNoteApi: jest.fn(),
  checkFavoriteApi: jest.fn(),
}));

const mockGetMyFavoritesApi = getMyFavoritesApi as jest.Mock;

// ============================================================================
// TEST DATA
// ============================================================================

const mockFavorite = {
  id: 1,
  listingId: 1,
  note: 'Test note',
  createdAt: new Date().toISOString(),
  listing: {
    id: 1,
    listingNumber: '123456789',
    title: 'Test İlan',
    price: 1000000,
    type: ListingType.ForSale,
    currency: Currency.TRY,
    coverImageUrl: 'https://example.com/image.jpg',
  },
};

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      favorite: favoriteReducer,
      auth: authReducer,
    },
    preloadedState: {
      favorite: {
        favorites: [],
        favoriteIds: [],
        pagination: null,
        isLoading: false,
        isToggling: false,
        error: null,
        ...initialState.favorite,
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

describe('FavoriteListings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetMyFavoritesApi.mockResolvedValue({
      success: true,
      favorites: [],
      pagination: {
        currentPage: 1,
        pageSize: 6,
        totalCount: 0,
        totalPages: 0,
        hasPrevious: false,
        hasNext: false,
      },
    });
  });

  describe('Rendering', () => {
    test('should render header text when favorites exist', async () => {
      mockGetMyFavoritesApi.mockResolvedValue({
        success: true,
        favorites: [mockFavorite],
        pagination: {
          currentPage: 1,
          pageSize: 6,
          totalCount: 1,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
      });

      const store = createMockStore({
        favorite: {
          favorites: [mockFavorite as any],
          isLoading: false,
          pagination: {
            totalCount: 1,
          },
        },
      });
      render(
        <Provider store={store}>
          <FavoriteListings />
        </Provider>
      );

      expect(await screen.findByText('Favori İlanlarım')).toBeInTheDocument();
      expect(
        screen.getByText('Kaydettiğiniz ilanlar ve kişisel notlarınız')
      ).toBeInTheDocument();
    });

    test('should render loading state', () => {
      mockGetMyFavoritesApi.mockReturnValue(new Promise(() => {}));

      const store = createMockStore({
        favorite: {
          isLoading: true,
        },
      });

      render(
        <Provider store={store}>
          <FavoriteListings />
        </Provider>
      );

      expect(screen.getByText(/Favorileriniz Hazırlanıyor/i)).toBeInTheDocument();
    });

    test('should render empty state when no favorites', async () => {
      const store = createMockStore({
        favorite: {
          favorites: [],
          isLoading: false,
        },
      });

      render(
        <Provider store={store}>
          <FavoriteListings />
        </Provider>
      );

      expect(
        await screen.findByText(/henüz favori ilanınız yok/i)
      ).toBeInTheDocument();
    });

    test('should render favorites when available', async () => {
      mockGetMyFavoritesApi.mockResolvedValue({
        success: true,
        favorites: [mockFavorite],
        pagination: {
          currentPage: 1,
          pageSize: 6,
          totalCount: 1,
          totalPages: 1,
          hasPrevious: false,
          hasNext: false,
        },
      });

      const store = createMockStore({
        favorite: {
          favorites: [mockFavorite as any],
          isLoading: false,
        },
      });

      render(
        <Provider store={store}>
          <FavoriteListings />
        </Provider>
      );

      expect(await screen.findByText('Test İlan')).toBeInTheDocument();
    });
  });
});

