/**
 * Item model representing a lost or found campus item posted by a user.
 */
const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'ID/Cards', 'Books', 'Clothing', 'Other'];
const TYPES = ['Lost', 'Found'];
const STATUSES = ['Open', 'Resolved'];

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: [true, 'Category is required'],
    },
    type: {
      type: String,
      enum: TYPES,
      required: [true, 'Type (Lost or Found) is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [160, 'Location cannot exceed 160 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    imageUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Open',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

itemSchema.statics.CATEGORIES = CATEGORIES;
itemSchema.statics.TYPES = TYPES;
itemSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Item', itemSchema);
