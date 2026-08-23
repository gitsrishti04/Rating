import { Response } from 'express';
import { prisma } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getStores = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const currentUserId = req.user?.id;

    const whereClause: any = {};

    if (search && typeof search === 'string' && search.trim()) {
      const searchTerm = search.trim();
      whereClause.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { address: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const stores = await prisma.store.findMany({
      where: whereClause,
      include: {
        ratings: {
          select: {
            id: true,
            rating: true,
            comment: true,
            userId: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    const formattedStores = stores.map((s) => {
      const totalRatings = s.ratings.length;
      const overallRating = totalRatings > 0
        ? Number((s.ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2))
        : 0;

      // Find if the requesting user has already rated this store
      let userRating: number | null = null;
      let userComment: string | null = null;
      let userRatingId: string | null = null;

      if (currentUserId) {
        const myRating = s.ratings.find((r) => r.userId === currentUserId);
        if (myRating) {
          userRating = myRating.rating;
          userComment = myRating.comment || null;
          userRatingId = myRating.id;
        }
      }

      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        overallRating,
        totalRatings,
        userRating,
        userComment,
        userRatingId,
        createdAt: s.createdAt,
      };
    });

    const validSortFields = ['name', 'address', 'overallRating', 'totalRatings', 'createdAt'];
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
    console.error('Get stores error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve stores' });
  }
};

export const getStoreById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const currentUserId = req.user?.id;

    if (!id) {
      res.status(400).json({ success: false, message: 'Store ID required' });
      return;
    }

    const store = await prisma.store.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        ratings: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { updatedAt: 'desc' },
        },
      },
    });

    if (!store) {
      res.status(404).json({ success: false, message: 'Store not found' });
      return;
    }

    const totalRatings = store.ratings.length;
    const overallRating = totalRatings > 0
      ? Number((store.ratings.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / totalRatings).toFixed(2))
      : 0;

    let userRating: number | null = null;
    let userComment: string | null = null;

    if (currentUserId) {
      const myRating = store.ratings.find((r: { userId: string }) => r.userId === currentUserId);
      if (myRating) {
        userRating = myRating.rating;
        userComment = myRating.comment || null;
      }
    }

    // Rating breakdown distribution
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    store.ratings.forEach((r: { rating: number }) => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner: store.owner,
        overallRating,
        totalRatings,
        distribution,
        userRating,
        userComment,
        ratings: store.ratings.map((r: any) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          userName: r.user.name,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
      },
    });
  } catch (error) {
    console.error('Get store by id error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve store details' });
  }
};
