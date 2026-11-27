
import axiosInstance from "@/libs/axiosinstances";

import type {
  ApiResponse,
  Blog,
  BlogQuery,
  CreateBlogPayload,
  PaginatedBlogResponse,
  UpdateBlogPayload,
} from "@/types/blog";

export const blogApi = {
  // Public: fetch published blogs
  // getBlogs: async (params: BlogQuery = {}) => {
  //   const response = await axiosInstance.get<PaginatedBlogResponse>(
  //     "/blogs",
  //     { params },
  //   );

  //   return response.data;
  // },

  getBlogs: async (params: BlogQuery = {}) => {
  const response = await axiosInstance.get<PaginatedBlogResponse>(
    "/blogs",
    { params },
  );

  console.log("RAW GET BLOGS RESPONSE:", response.data);

  return response.data;
},

  // Public: fetch featured blogs
  getFeaturedBlogs: async (limit = 5) => {
    const response = await axiosInstance.get<ApiResponse<Blog[]>>(
      "/blogs/featured",
      { params: { limit } },
    );

    return response.data.data;
  },

  // Public: fetch categories
  // getCategories: async () => {
  //   const response = await axiosInstance.get<ApiResponse<string[]>>(
  //     "/blogs/categories",
  //   );

  //   return response.data.data;
  // },
  getCategories: async () => {
  const response = await axiosInstance.get<ApiResponse<string[]>>(
    "/blogs/categories",
  );

  console.log("RAW CATEGORIES RESPONSE:", response.data);

  return response.data.data;
},

  // Public: fetch one published blog
  getBlogBySlug: async (slug: string) => {
    const response = await axiosInstance.get<ApiResponse<Blog>>(
      `/blogs/slug/${encodeURIComponent(slug)}`,
    );

    return response.data.data;
  },

  // Protected: fetch current user's blogs
  getMyBlogs: async (params: BlogQuery = {}) => {
    const response = await axiosInstance.get<PaginatedBlogResponse>(
      "/blogs/my-blogs",
      { params },
    );

    return response.data;
  },

  // Protected: fetch one of current user's blogs
  getMyBlogById: async (id: string) => {
    const response = await axiosInstance.get<ApiResponse<Blog>>(
      `/blogs/my-blogs/${id}`,
    );

    return response.data.data;
  },

  // Protected: create a blog
  createBlog: async (payload: CreateBlogPayload) => {
    const response = await axiosInstance.post<ApiResponse<Blog>>(
      "/blogs",
      payload,
    );

    return response.data;
  },

  // Protected: update a blog
  updateBlog: async (id: string, payload: UpdateBlogPayload) => {
    const response = await axiosInstance.patch<ApiResponse<Blog>>(
      `/blogs/${id}`,
      payload,
    );

    return response.data;
  },

  // Protected: delete a blog
  deleteBlog: async (id: string) => {
    const response = await axiosInstance.delete<ApiResponse<null>>(
      `/blogs/${id}`,
    );

    return response.data;
  },

  // Protected: upload a blog image
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await axiosInstance.post<
      ApiResponse<{
        secure_url: string;
        public_id: string;
        width: number;
        height: number;
        format: string;
      }>
    >("/blogs/upload-image", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data.data;
  },
};
