import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import Layout from './Layout';

const mockLogout = jest.fn();
const mockNavigate = jest.fn();

jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Aarav Patel', diabetesType: 'type2' },
    logout: mockLogout,
    isAuthenticated: true,
  }),
}));

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to, ...rest }) => <a href={to} {...rest}>{children}</a>,
    NavLink: ({ children, to, className, ...rest }) => (
      <a
        href={to}
        className={typeof className === 'function' ? className({ isActive: false }) : className}
        {...rest}
      >
        {children}
      </a>
    ),
    useLocation: () => ({ pathname: '/dashboard' }),
    useNavigate: () => mockNavigate,
  }),
  { virtual: true }
);

describe('Layout mobile & desktop logout visibility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders accessible Logout buttons in topbar and sidebar when logged in', () => {
    render(
      <Layout>
        <div>Content</div>
      </Layout>
    );

    const logoutButtons = screen.getAllByRole('button', { name: /logout/i });
    expect(logoutButtons.length).toBe(2);

    fireEvent.click(logoutButtons[1]);
    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});

