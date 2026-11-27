const express = require('express');
const request = require('supertest');
const {
  AGE_MIN,
  AGE_MAX,
  AGE_RESTRICTION_MESSAGE,
  validateAgeValue,
} = require('../middleware/validationMiddleware');

jest.mock('../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
}));

const User = require('../models/User');
const authRoutes = require('../routes/authRoutes');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  return app;
};

describe('Backend 18-80 age group validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('validateAgeValue accepts 18 to 80 and rejects outside values', () => {
    expect(AGE_MIN).toBe(18);
    expect(AGE_MAX).toBe(80);
    expect(validateAgeValue(18, { required: true })).toBeNull();
    expect(validateAgeValue(80, { required: true })).toBeNull();
    expect(validateAgeValue(17, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
    expect(validateAgeValue(81, { required: true })).toBe(AGE_RESTRICTION_MESSAGE);
    expect(validateAgeValue('', { required: true })).toBe('Age is required');
  });

  test('POST /api/auth/register rejects age below 18', async () => {
    const app = createTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Young User',
      email: 'young@example.com',
      password: 'password123',
      age: 17,
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe(AGE_RESTRICTION_MESSAGE);
    expect(User.create).not.toHaveBeenCalled();
  });

  test('POST /api/auth/register rejects age above 80', async () => {
    const app = createTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Senior User',
      email: 'senior@example.com',
      password: 'password123',
      age: 81,
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe(AGE_RESTRICTION_MESSAGE);
    expect(User.create).not.toHaveBeenCalled();
  });

  test('POST /api/auth/register rejects missing age', async () => {
    const app = createTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Missing Age',
      email: 'missing@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(User.create).not.toHaveBeenCalled();
  });

  test('POST /api/auth/register accepts age within 18 to 80', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'user-123',
      name: 'Adult User',
      email: 'adult@example.com',
      diabetesType: 'type2',
      age: 42,
      profileImage: 'default-avatar.png',
    });

    const app = createTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Adult User',
      email: 'adult@example.com',
      password: 'password123',
      diabetesType: 'type2',
      age: 42,
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.age).toBe(42);
  });
});

