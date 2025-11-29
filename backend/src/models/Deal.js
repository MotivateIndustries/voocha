import mongoose from 'mongoose';

const dealSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  merchant: {
    type: String,
    required: true,
    trim: true
  },
  originalPrice: {
    type: Number,
    required: true
  },
  discountPrice: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true
  },
  coordinates: {
    lat: Number,
    lng: Number
  },
  images: [String],
  expiryDate: {
    type: Date,
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  clicks: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Create index for better search performance
dealSchema.index({ merchant: 1, category: 1 });
dealSchema.index({ expiryDate: 1 });

const Deal = mongoose.model('Deal', dealSchema);

export default Deal;