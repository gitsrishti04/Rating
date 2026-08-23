import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getDashboardStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const [totalUsers, totalStores, totalRatings, roleCounts, ratingsSummary] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
      prisma.user.groupBy({
        by: ['role'],
        _count: { id: true },
      }),
      prisma.rating.aggregate({
        _avg: { rating: true },
      }),
    ]);

    const usersByRole = {
      ADMIN: 0,
      USER: 0,
      STORE_OWNER: 0,
    };

    roleCounts.forEach((rc) => {
      if (rc.role in usersByRole) {
        usersByRole[rc.role as keyof typeof usersByRole] = rc._count.id;
      }
    });

    // Recent activity (latest ratings and users)
    const recentRatings = await prisma.rating.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        store: { select: { id: true, name: true } },
      },
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalStores,
        totalRatings,
        averageOverallRating: ratingsSummary._avg.rating ? Number(ratingsSummary._avg.rating.toFixed(2)) : 0,
        usersByRole,
        recentRatings,
      },
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve dashboard statistics' });
  }
};

export const getUsers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { search, role, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const whereClause: any = {};

    if (role && ['ADMIN', 'USER', 'STORE_OWNER'].includes(role as string)) {
      whereClause.role = role;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const searchTerm = search.trim();
      whereClause.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { address: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    // Fetch users with their owned stores and ratings
    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        ownedStores: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
            ratings: {
              select: { rating: true },
            },
          },
        },
        _count: {
          select: { ratings: true },
        },
      },
    });

    // Map and compute store owner ratings
    const formattedUsers = users.map((u) => {
      let storeRating: number | null = null;
      let storeName: string | null = null;

      if (u.role === 'STORE_OWNER' && u.ownedStores.length > 0) {
        const store = u.ownedStores[0];
        storeName = store.name;
        if (store.ratings.length > 0) {
          const sum = store.ratings.reduce((acc, r) => acc + r.rating, 0);
          storeRating = Number((sum / store.ratings.length).toFixed(2));
        } else {
          storeRating = 0;
        }
      }

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        address: u.address,
        role: u.role,
        createdAt: u.createdAt,
        storeRating,
        storeName,
        ratingsSubmittedCount: u._count.ratings,
      };
    });

    // Apply in-memory sorting for fields including storeRating
    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt', 'storeRating'];
    const sortField = validSortFields.includes(sortBy as string) ? (sortBy as string) : 'createdAt';
    const isAsc = sortOrder === 'asc';

    formattedUsers.sort((a: any, b: any) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (aVal === null || aVal === undefined) return isAsc ? 1 : -1;
      if (bVal === null || bVal === undefined) return isAsc ? -1 : 1;

      if (typeof aVal === 'string') {
        return isAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return isAsc ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    res.status(200).json({
      success: true,
      users: formattedUsers,
      totalCount: formattedUsers.length,
    });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve users' });
  }
};

export const addUser = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, address, role, storeId } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'A user with this email already exists',
        errors: { email: 'Email address is already in use' },
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        address,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    // If role is STORE_OWNER and storeId provided, link store
    if (role === 'STORE_OWNER' && storeId) {
      await prisma.store.update({
        where: { id: storeId },
        data: { ownerId: user.id },
      });
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user,
    });
  } catch (error) {
    console.error('Admin add user error:', error);
    res.status(500).json({ success: false, message: 'Failed to create user' });
  }
};

export const getStores = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const whereClause: any = {};

    if (search && typeof search === 'string' && search.trim()) {
      const searchTerm = search.trim();
      whereClause.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { address: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const stores = await prisma.store.findMany({
      where: whereClause,
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        ratings: {
          select: { rating: true },
        },
      },
    });

    const formattedStores = stores.map((s) => {
      const totalRatings = s.ratings.length;
      const rating = totalRatings > 0
        ? Number((s.ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2))
        : 0;

      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        ownerId: s.ownerId,
        ownerName: s.owner?.name || 'Unassigned',
        ownerEmail: s.owner?.email || null,
        rating,
        totalRatings,
        createdAt: s.createdAt,
      };
    });

    const validSortFields = ['name', 'email', 'address', 'rating', 'totalRatings', 'createdAt'];
    const sortField = validSortFields.includes(sortBy as string) ? (sortBy as string) : 'name';
    const isAsc = sortOrder === 'asc';

    formattedStores.sort((a: any, b: any) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (aVal === null || aVal === undefined) return isAsc ? 1 : -1;
      if (bVal === null || bVal === undefined) return isAsc ? -1 : 1;

      if (typeof aVal === 'string') {
        return isAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return isAsc ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    res.status(200).json({
      success: true,
      stores: formattedStores,
      totalCount: formattedStores.length,
    });
  } catch (error) {
    console.error('Admin get stores error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve stores' });
  }
};

export const addStore = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, address, ownerId } = req.body;

    const store = await prisma.store.create({
      data: {
        name,
        email: email.toLowerCase(),
        address,
        ownerId: ownerId || null,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        ownerName: store.owner?.name || 'Unassigned',
        rating: 0,
        totalRatings: 0,
        createdAt: store.createdAt,
      },
    });
  } catch (error) {
    console.error('Admin add store error:', error);
    res.status(500).json({ success: false, message: 'Failed to create store' });
  }
};
