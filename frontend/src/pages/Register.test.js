import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Register from '../pages/Register';
import { validators } from '../utils/validators';
import { AGE_RESTRICTION_MESSAGE } from '../utils/constants';

const mockRegister = jest.fn();
const mockNavigate = jest.fn();

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    register: mockRegister,
  }),
}));

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to }) => <a href={to}>{children}</a>,
    useNavigate: () => mockNavigate,
  }),
  { virtual: true }
);

jest.mock('react-toastify', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

const { toast } = require('react-toastify');

describe('validators.age (18 to 80 restriction)', () => {
  test('allows boundary ages 18 and 80', () => {
    expect(validators.age(18, { required: true })).toBe('');
    expect(validators.age(80, { required: true })).toBe('');
    expect(validators.age('45', { required: true })).toBe('');
  });

  test('rejects ages below 18 and above 80 with restriction message', () => {
    expect(validators.age(17, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
    expect(validators.age(0, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
    expect(validators.age(-5, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
    expect(validators.age(81, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
    expect(validators.age(120, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
  });

  test('rejects empty age when required and non-integer age', () => {
    expect(validators.age('', { required: true })).toBe('Age is required (18 to 80)');
    expect(validators.age('25.5', { required: true })).toBe('Age must be a whole number between 18 and 80');
  });
});

describe('Register page age restriction', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRegister.mockResolvedValue({ success: true });
  });

  const fillValidBaseFields = () => {
    fireEvent.change(screen.getByPlaceholderText('Enter your full name'), {
      target: { name: 'name', value: 'Aarav Patel' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { name: 'email', value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Create a password'), {
      target: { name: 'password', value: 'secret123' },
    });
    fireEvent.change(screen.getByPlaceholderText('Confirm your password'), {
      target: { name: 'confirmPassword', value: 'secret123' },
    });
  };

  test('displays restriction message and blocks submission when age is below 18', async () => {
    render(<Register />);
    fillValidBaseFields();

    fireEvent.change(screen.getByLabelText(/Age \*/i), {
      target: { name: 'age', value: '17' },
    });

    expect(screen.getByRole('alert')).toHaveTextContent(AGE_RESTRICTION_MESSAGE);

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(AGE_RESTRICTION_MESSAGE);
    });
    expect(mockRegister).not.toHaveBeenCalled();
  });

  test('displays restriction message and blocks submission when age is above 80', async () => {
    render(<Register />);
    fillValidBaseFields();

    fireEvent.change(screen.getByLabelText(/Age \*/i), {
      target: { name: 'age', value: '81' },
    });

    expect(screen.getByRole('alert')).toHaveTextContent(AGE_RESTRICTION_MESSAGE);

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(AGE_RESTRICTION_MESSAGE);
    });
    expect(mockRegister).not.toHaveBeenCalled();
  });

  test('submits registration when age is within 18 to 80', async () => {
    render(<Register />);
    fillValidBaseFields();

    fireEvent.change(screen.getByLabelText(/Age \*/i), {
      target: { name: 'age', value: '18' },
    });

    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'Aarav Patel',
        email: 'aarav@example.com',
        password: 'secret123',
        diabetesType: '',
        age: 18,
      });
    });
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });
});

