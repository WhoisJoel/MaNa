import mongoose from 'mongoose';

const viewLogSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    ip: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    viewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);


viewLogSchema.index(
  { viewedAt: 1 },
  {
    expireAfterSeconds: 60 * 60 * 24 * 90,
    name: 'viewlog_ttl_idx',
  }
);

viewLogSchema.index({ product: 1, viewedAt: -1 });

export default mongoose.model('ViewLog', viewLogSchema);