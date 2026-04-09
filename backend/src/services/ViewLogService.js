import { ViewLogRepository }  from '../repositories/ViewLogRepository.js';
import { ProductRepository }  from '../repositories/ProductRepository.js';
import { NotFoundError, ValidationError } from '../utils/AppError.js';
import { logger }             from '../utils/logger.js';


export const registerView = async ({ productId, ip, userAgent }) => {
  return ViewLogRepository.create({
    product:   productId,
    ip,
    userAgent,
    viewedAt:  new Date(),
  });
};

export const getProductViews = async (productId, queryParams = {}) => {
  const product = await ProductRepository.findById(productId);
  if (!product) throw new NotFoundError('Product cannot found', 'PRODUCT_NOT_FOUND');

  const page  = Math.max(1, parseInt(queryParams.page,  10) || 1);
  const limit = Math.min(parseInt(queryParams.limit, 10) || 20, 100);
  const skip  = (page - 1) * limit;

  const [logs, total] = await ViewLogRepository.findByProduct(productId, { skip, limit });

  return {
    productId,
    logs,
    pagination: {
      total,
      page,
      limit,
      totalPages:  Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    },
  };
};

export const getProductViewCount = async (productId) => {
  const product = await ProductRepository.findById(productId);
  if (!product) throw new NotFoundError('Product cannot found', 'PRODUCT_NOT_FOUND');

  const count = await ViewLogRepository.countByProduct(productId);
  return { productId, totalViews: count };
};

export const getMostViewedProducts = async (queryParams = {}) => {
  const { from, to, limit = 10 } = queryParams;

  const fromDate = from ? new Date(from) : null;
  const toDate   = to   ? new Date(to)   : null;

  if (fromDate && isNaN(fromDate.getTime())) {
    throw new ValidationError('Validation failed', [
      { field: 'from', message: 'Invalid date format. Use ISO 8601 (e.g. 2024-01-01)' },
    ]);
  }
  if (toDate && isNaN(toDate.getTime())) {
    throw new ValidationError('Validation failed', [
      { field: 'to', message: 'Invalid date format. Use ISO 8601 (e.g. 2024-12-31)' },
    ]);
  }
  if (fromDate && toDate && fromDate > toDate) {
    throw new ValidationError('Validation failed', [
      { field: 'from', message: "'from' date cannot be later than 'to' date" },
    ]);
  }

  const safeLimit = Math.min(parseInt(limit, 10) || 10, 50);

  const results = await ViewLogRepository.getMostViewed({
    from:  fromDate,
    to:    toDate,
    limit: safeLimit,
  });

  return { results, count: results.length };
};

export const getProductDailyStats = async (productId, queryParams = {}) => {
  const product = await ProductRepository.findById(productId);
  if (!product) throw new NotFoundError('Product cannot found', 'PRODUCT_NOT_FOUND');

  const days = Math.min(parseInt(queryParams.days, 10) || 30, 365);
  const stats = await ViewLogRepository.getDailyStats(productId, days);

  return {
    productId,
    productName: product.name,
    days,
    totalViews: stats.reduce((sum, day) => sum + day.views, 0),
    dailyStats: stats,
  };
};

export const purgeOldLogs = async (queryParams = {}) => {
  const { before } = queryParams;

  if (!before) {
    throw new ValidationError('Validation failed', [
      { field: 'before', message: "'before' date is required. Use ISO 8601 (e.g. 2024-01-01)" },
    ]);
  }

  const beforeDate = new Date(before);
  if (isNaN(beforeDate.getTime())) {
    throw new ValidationError('Validation failed', [
      { field: 'before', message: 'Invalid date format. Use ISO 8601' },
    ]);
  }

  const deletedCount = await ViewLogRepository.deleteOlderThan(beforeDate);

  logger.warn('ViewLog manual purge executed', {
    before:       beforeDate.toISOString(),
    deletedCount,
  });

  return { deletedCount, before: beforeDate.toISOString() };
};