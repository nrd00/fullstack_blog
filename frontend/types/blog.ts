
export type BlogStatus = "draft" | "published";

export interface BlogAuthor {
  _id: string;
  name: string;
  email: string;
}

export interface BlogContentSection {
  heading: string;
  paragraphs: string[];
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  image: string;
  author: BlogAuthor;
  tags: string[];
  content: BlogContentSection[];
  status: BlogStatus;
  featured: boolean;
  readTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedBlogResponse {
  success: boolean;
  message: string;
  data: Blog[];
  pagination: BlogPagination;
}

export interface BlogQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  sort?: "newest" | "oldest";
}

export interface CreateBlogPayload {
  title: string;
  category: string;
  description: string;
  image?: string;
  tags: string[];
  content: BlogContentSection[];
  status: BlogStatus;
}

export type UpdateBlogPayload = Partial<CreateBlogPayload>;
