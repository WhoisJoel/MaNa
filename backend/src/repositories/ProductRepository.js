import Product from '../models/Product.js';

export const ProductRepository = {

  async findMany({ filter, projection = {}, sort, skip, limit }) {
    return Promise.all([
      Product.find(filter, projection)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);
  },

  async findOne(filter) {
    return Product.findOne(filter).lean();
  },

  async findById(id) {
    return Product.findOne({ _id: id, isActive: true }).lean();
  },

  async findDistinctCategories() {
    return Product.distinct('category', { isActive: true });
  },

  async create(data) {
    const product = await Product.create(data);
    // create() retorna un documento Mongoose; lo convertimos a POJO
    return product.toObject();
  },

  async updateById(id, data) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      { $set: data },
      { new: true, runValidators: true }
    ).lean();
  },

  async softDeleteById(id) {
    return Product.findOneAndUpdate(
      { _id: id, isActive: true },
      { isActive: false, deletedAt: new Date() },
      { new: true }
    ).lean();
  },
};