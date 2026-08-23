import { Response } from 'express';
import { prisma } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getOwnerDashboard = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Find the store(s) owned by this user
    const stores = await prisma.store.findMany({
      where: { ownerId: req.user.id },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                address: true,
              },
            },
          },
        },
      },
    });

    if (stores.length === 0) {
      res.status(200).json({
        success: true,
        hasStore: false,
        message: 'No store currently assigned to your account. Please contact an administrator.',
        store: null,
        ratings: [],
        stats: {
          averageRating: 0,
          totalRatings: 0,
          distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        },
      });
      return;
    }

    const primaryStore = stores[0];
    const allRatings = primaryStore.ratings;

    const totalRatings = allRatings.length;
    const averageRating = totalRatings > 0
      ? Number((allRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2))
      : 0;

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    allRatings.forEach((r) => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });

    // Format list of users who submitted ratings
    let raters = allRatings.map((r) => ({
      ratingId: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      userId: r.user.id,
      userName: r.user.name,
      userEmail: r.user.email,
      userAddress: r.user.address,
    }));

    // Filter by search if provided (name, email)
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      raters = raters.filter(
        (r) =>
          r.userName.toLowerCase().includes(q) ||
          r.userEmail.toLowerCase().includes(q) ||
          (r.comment && r.comment.toLowerCase().includes(q))
      );
    }

    // Apply sorting
    const validSortFields = ['userName', 'userEmail', 'rating', 'createdAt', 'updatedAt'];
    const sortField = validSortFields.includes(sortBy as string) ? (sortBy as string) : 'createdAt';
    const isAsc = sortOrder === 'asc';

    raters.sort((a: any, b: any) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string') {
        return isAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return isAsc ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    res.status(200).json({
      success: true,
      hasStore: true,
      store: {
        id: primaryStore.id,
        name: primaryStore.name,
        email: primaryStore.email,
        address: primaryStore.address,
      },
      stats: {
        averageRating,
        totalRatings,
        distribution,
      },
      ratings: raters,
      totalCount: raters.length,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve store owner dashboard' });
  }
};
