import mongoose, {
  Schema,
  Types,
  type Model,
} from "mongoose";

export type BlogStatus = "draft" | "published";

export interface BlogContentSection {
  heading: string;
  paragraphs: string[];
}

export interface IBlog {
  title: string;
  slug: string;
  category: string;
  description: string;
  image: string;
  imagePublicId: string,
  author: Types.ObjectId;
  tags: string[];
  content: BlogContentSection[];
  status: BlogStatus;
  featured: boolean;
  readTime: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContentSectionSchema = new Schema<BlogContentSection>(
  {
    heading: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    paragraphs: {
      type: [String],
      required: true,
      validate: {
        validator: (paragraphs: string[]) =>
          paragraphs.length > 0 &&
          paragraphs.every((paragraph) => paragraph.trim().length > 0),
        message: "Each content section must have paragraphs.",
      },
    },
  },
  {
    _id: false,
  },
);

const BlogSchema = new Schema<IBlog>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    image: {
      type: String,
      default: "",
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    content: {
      type: [ContentSectionSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    // User-created posts are not featured automatically.
    // Admin functionality can manage this field later.
    featured: {
      type: Boolean,
      default: false,
    },

    readTime: {
      type: String,
      default: "1 min read",
    },
  },
  {
    timestamps: true,
  },
);

// Public blog listing
BlogSchema.index({ status: 1, createdAt: -1 });

// Author dashboard
BlogSchema.index({ author: 1, createdAt: -1 });

// Category filtering
BlogSchema.index({ category: 1, status: 1 });

// Featured public posts
BlogSchema.index({ featured: 1, status: 1, createdAt: -1 });

const Blog: Model<IBlog> =
  (mongoose.models.Blog as Model<IBlog> | undefined) ??
  mongoose.model<IBlog>("Blog", BlogSchema);

export default Blog;
