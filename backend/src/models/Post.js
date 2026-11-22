const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      default: 'Aryan Bharti',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      default: 'Technology',
      enum: ['Technology', 'Cloud & DevOps', 'Web Development', 'React & Node', 'General'],
    },
    tags: {
      type: [String],
      default: [],
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
    },
    likes: {
      type: Number,
      default: 0,
    },
    readTimeMinutes: {
      type: Number,
      default: 3,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to calculate read time
postSchema.pre('save', function (next) {
  if (this.content) {
    const wordCount = this.content.split(/\s+/).filter(Boolean).length;
    this.readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
