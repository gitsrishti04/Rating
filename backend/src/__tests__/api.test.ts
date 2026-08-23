import request from 'supertest';
import app from '../app';
import { prisma } from '../config/db';

describe('Store Rating Platform API Tests', () => {
  let adminToken: string;
  let userToken: string;
  let ownerToken: string;
  let testStoreId: string;

  beforeAll(async () => {
    // Authenticate Admin
    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin@storehub.com',
      password: 'Admin@12345',
    });
    adminToken = adminRes.body.token;

    // Authenticate Normal User
    const userRes = await request(app).post('/api/auth/login').send({
      email: 'alice.smith@example.com',
      password: 'User@12345',
    });
    userToken = userRes.body.token;

    // Authenticate Store Owner
    const ownerRes = await request(app).post('/api/auth/login').send({
      email: 'owner.tech@storehub.com',
      password: 'Owner@12345',
    });
    ownerToken = ownerRes.body.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('Authentication & Validation', () => {
    it('should reject registration when name is shorter than 10 characters', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Short', // 5 chars
        email: 'short.name@example.com',
        password: 'Password@123',
        address: '123 Test Street, New York, NY',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.name).toBeDefined();
    });

    it('should reject registration when password lacks special character', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Valid Name Longer Than Twenty Chars',
        email: 'test.pwd@example.com',
        password: 'Password123', // missing special char
        address: '123 Test Street, New York, NY',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.password).toBeDefined();
    });

    it('should successfully register a normal user with valid criteria', async () => {
      const uniqueEmail = `test.user.${Date.now()}@example.com`;
      const res = await request(app).post('/api/auth/register').send({
        name: 'Super Unique Test User For Validation',
        email: uniqueEmail,
        password: 'Secure@123',
        address: '777 Test Avenue, Suite 100, San Francisco, CA 94107',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.role).toBe('USER');
    });

    it('should login an existing user and return user object and token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'admin@storehub.com',
        password: 'Admin@12345',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.role).toBe('ADMIN');
    });
  });

  describe('Stores & Search & Ratings', () => {
    it('should list stores and support search by name and address', async () => {
      const res = await request(app)
        .get('/api/stores?search=Quantum')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.stores.length).toBeGreaterThan(0);
      expect(res.body.stores[0].name).toContain('Quantum');
      testStoreId = res.body.stores[0].id;
    });

    it('should allow normal user to submit / modify rating (1 to 5)', async () => {
      const res = await request(app)
        .post('/api/ratings/submit')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          storeId: testStoreId,
          rating: 5,
          comment: 'Updated awesome experience from test suite!',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.rating.rating).toBe(5);
      expect(res.body.storeStats.overallRating).toBeDefined();
    });

    it('should reject ratings outside 1 to 5 range', async () => {
      const res = await request(app)
        .post('/api/ratings/submit')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          storeId: testStoreId,
          rating: 6, // invalid
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Admin Endpoints & Role Authorization', () => {
    it('should block non-admin users from admin dashboard', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow admin to access dashboard metrics', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.stats.totalUsers).toBeGreaterThan(0);
      expect(res.body.stats.totalStores).toBeGreaterThan(0);
      expect(res.body.stats.totalRatings).toBeGreaterThan(0);
    });

    it('should allow admin to list users and view store owner ratings', async () => {
      const res = await request(app)
        .get('/api/admin/users?role=STORE_OWNER')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.users.length).toBeGreaterThan(0);
      expect(res.body.users[0].storeRating).not.toBeNull();
    });
  });

  describe('Store Owner Dashboard', () => {
    it('should allow store owner to view their dashboard and raters', async () => {
      const res = await request(app)
        .get('/api/owner/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.hasStore).toBe(true);
      expect(res.body.stats.averageRating).toBeGreaterThan(0);
      expect(res.body.ratings.length).toBeGreaterThan(0);
    });
  });
});
