/**
 * UserAvatar Component Tests
 */

import { render, screen, fireEvent } from '../../utils/test-utils';
import UserAvatar from '@/body/panel/components/UserAvatar';

describe('UserAvatar', () => {
  it('should render initials fallback when no profile picture', () => {
    render(<UserAvatar name="Test" surname="User" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    const avatar = screen.getByText('TU');
    expect(avatar).toBeInTheDocument();
    expect(avatar).toHaveAttribute('title', 'Test User');
  });

  it('should render with profile picture when provided and fall back to initials on error', () => {
    render(
      <UserAvatar
        name="Test"
        surname="User"
        profilePictureUrl="https://example.com/avatar.jpg"
      />
    );

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
    expect(img).toHaveAttribute('alt', 'Test User');

    fireEvent.error(img);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('TU')).toBeInTheDocument();
  });

  it('should render default initial when no name', () => {
    render(<UserAvatar name="" surname="" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    render(
      <UserAvatar name="Test" surname="User" className="custom-class" />
    );

    const avatar = screen.getByText('TU');
    expect(avatar).toHaveClass('custom-class');
  });

  it('should render different sizes', () => {
    const { rerender } = render(
      <UserAvatar name="Test" surname="User" size="sm" />
    );

    let avatar = screen.getByText('TU');
    expect(avatar).toHaveClass('w-8', 'h-8', 'text-xs');

    rerender(<UserAvatar name="Test" surname="User" size="lg" />);
    avatar = screen.getByText('TU');
    expect(avatar).toHaveClass('w-12', 'h-12', 'text-base');
  });
});
