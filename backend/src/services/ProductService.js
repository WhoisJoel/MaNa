import { ProductRepository }              from '../repositories/ProductRepository.js';
import { registerView }                   from './ViewLogService.js';
import { NotFoundError, ValidationError } from '../utils/AppError.js';
import { logger }                         from '../utils/logger.js';

const PAGINATION_MAX_LIMIT     = 100;
const PAGINATION_DEFAULT_LIMIT = 10;

const PRODUCT_ALLOWED_FIELDS = [
  'name', 'description', 'price', 'category',
  'stock', 'images', 'tags', 'sku',
];

const sanitizeProductFields = (body) =>
  PRODUCT_ALLOWED_FIELDS.reduce((acc, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      acc[field] = body[field];
    }
    return acc;
  }, {});

export const listProducts = async (queryParams) => {
  const {
    page     = 1,
    limit    = PAGINATION_DEFAULT_LIMIT,
    category,
    search,
    sortBy   = 'createdAt',
    order    = 'desc',
  } = queryParams;

  const safePage  = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(
    parseInt(limit, 10) || PAGINATION_DEFAULT_LIMIT,
    PAGINATION_MAX_LIMIT
  );

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (search)   filter.$text    = { $search: search };

  const projection   = search ? { score: { $meta: 'textScore' } } : {};
  const sortCriteria = search && sortBy === 'relevance'
    ? { score: { $meta: 'textScore' } }
    : { [sortBy]: order === 'asc' ? 1 : -1 };

  const [products, total] = await ProductRepository.findMany({
    filter,
    projection,
    sort:  sortCriteria,
    skip:  (safePage - 1) * safeLimit,
    limit: safeLimit,
  });

  return {
    products,
    pagination: {
      total,
      page:        safePage,
      limit:       safeLimit,
      totalPages:  Math.ceil(total / safeLimit),
      hasNextPage: safePage < Math.ceil(total / safeLimit),
      hasPrevPage: safePage > 1,
    },
  };
};


export const getProductById = async (productId, requestMeta) => {
  const product = await ProductRepository.findById(productId);
  if (!product) throw new NotFoundError('Product cannot found', 'PRODUCT_NOT_FOUND');

  registerView({
    productId: product._id,
    ip:        requestMeta.ip,
    userAgent: requestMeta.userAgent,
  }).catch((err) =>
    logger.error('ViewLog: failed to register visit', {
      productId: product._id,
      error:     err.message,
    })
  );

  return { product };
};

export const createProduct = async (rawBody) => {
  const safeData = sanitizeProductFields(rawBody);
  const product  = await ProductRepository.create(safeData);

  logger.info('Product created', { productId: product._id, sku: product.sku });
  return { product };
};


export const updateProduct = async (productId, rawBody) => {
  const safeData = sanitizeProductFields(rawBody);

  if (Object.keys(safeData).length === 0) {
    throw new ValidationError('No valid fields provided for update');
  }

  const product = await ProductRepository.updateById(productId, safeData);
  if (!product) throw new NotFoundError('Product cannot found', 'PRODUCT_NOT_FOUND');

  logger.info('Product updated', { productId, updatedFields: Object.keys(safeData) });
  return { product };
};


export const deleteProduct = async (productId) => {
  const product = await ProductRepository.softDeleteById(productId);
  if (!product) throw new NotFoundError('Product cannot found', 'PRODUCT_NOT_FOUND');

  logger.info('Product soft-deleted', { productId });
};


export const getCategories = async () => {
  const categories = await ProductRepository.findDistinctCategories();
  return { categories };
};