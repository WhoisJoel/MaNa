import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      lowercase: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer',
      },
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true, 
      unique: true,
    },
    images: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true, lowercase: true }],
    isActive: {
      type: Boolean,
      default: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);


productSchema.index(
  { name: 'text', tags: 'text', description: 'text' },
  {
    weights: { name: 3, tags: 2, description: 1 },
    name: 'product_text_idx',
    default_language: 'spanish',
  }
);

productSchema.index({ isActive: 1, createdAt: -1 });

productSchema.index({ isActive: 1, category: 1 });

productSchema.index({ isActive: 1, category: 1, price: 1 });


productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

export default mongoose.model('Product', productSchema);