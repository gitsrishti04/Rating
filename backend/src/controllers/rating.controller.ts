import { Response } from 'express';
import { prisma } from '../config/db.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const submitOrUpdateRating = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { storeId, rating, comment } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      res.status(404).json({ success: false, message: 'Store not found' });
      return;
    }

    // Upsert rating (if user already rated this store, update it; otherwise create)
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
    });

    const isUpdate = !!existingRating;

    const savedRating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
      update: {
        rating,
        comment: comment || null,
      },
      create: {
        userId,
        storeId,
        rating,
        comment: comment || null,
      },
    });

    // Compute updated average for the store
    const storeRatings = await prisma.rating.findMany({
      where: { storeId },
      select: { rating: true },
    });

    const totalRatings = storeRatings.length;
    const overallRating = Number(
      (storeRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings).toFixed(2)
    );

    res.status(200).json({
      success: true,
      message: isUpdate ? 'Rating updated successfully' : 'Rating submitted successfully',
      isUpdate,
      rating: savedRating,
      storeStats: {
        overallRating,
        totalRatings,
      },
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ success: false, message: 'Failed to submit rating' });
  }
};

export const getMyRatings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const ratings = await prisma.rating.findMany({
      where: { userId: req.user.id },
      include: {
        store: {
          select: {
            id: true,
            name: true,
            address: true,
            email: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      ratings: ratings.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        storeId: r.store.id,
        storeName: r.store.name,
        storeAddress: r.store.address,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get my ratings error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve your ratings' });
  }
};
