import ViewLog from '../models/ViewLog.js';

export const ViewLogRepository = {

  async create(data) {
    const log = await ViewLog.create(data);
    return log.toObject();
  },

  async countByProduct(productId) {
    return ViewLog.countDocuments({ product: productId });
  },

  async findByProduct(productId, { skip = 0, limit = 20 } = {}) {
    return Promise.all([
      ViewLog.find({ product: productId })
        .sort({ viewedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ViewLog.countDocuments({ product: productId }),
    ]);
  },

  async getMostViewed({ from, to, limit = 10 }) {
    const matchStage = { viewedAt: {} };
    if (from) matchStage.viewedAt.$gte = from;
    if (to)   matchStage.viewedAt.$lte = to;

    if (!from && !to) delete matchStage.viewedAt;

    return ViewLog.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id:   '$product',
          views: { $sum: 1 },
          lastViewedAt: { $max: '$viewedAt' },
        },
      },
      { $sort: { views: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from:         'products',
          localField:   '_id',
          foreignField: '_id',
          as:           'product',
          pipeline: [
            {
              $project: {
                name:     1,
                category: 1,
                price:    1,
                isActive: 1,
              },
            },
          ],
        },
      },
      { $unwind: { path: '$product', preserveNullAndEmpty: false } },
      {
        $project: {
          _id:          0,
          productId:    '$_id',
          views:        1,
          lastViewedAt: 1,
          product:      1,
        },
      },
    ]);
  },

  async getDailyStats(productId, days = 30) {
    const from = new Date();
    from.setDate(from.getDate() - days);

    return ViewLog.aggregate([
      {
        $match: {
          product:  new (await import('mongoose')).default.Types.ObjectId(productId),
          viewedAt: { $gte: from },
        },
      },
      {
        $group: {
          _id: {
            year:  { $year:  '$viewedAt' },
            month: { $month: '$viewedAt' },
            day:   { $dayOfMonth: '$viewedAt' },
          },
          views: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      {
        $project: {
          _id:   0,
          date: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: {
                $dateFromParts: {
                  year:  '$_id.year',
                  month: '$_id.month',
                  day:   '$_id.day',
                },
              },
            },
          },
          views: 1,
        },
      },
    ]);
  },

  async deleteOlderThan(date) {
    const result = await ViewLog.deleteMany({ viewedAt: { $lt: date } });
    return result.deletedCount;
  },
};