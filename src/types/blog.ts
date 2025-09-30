// types/blog.ts
export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  authorRole: string;
  authorImage: string;
  publishDate: string;
  category: string;
  readTime: string;
  imageUrl: string;
  tags: string[];
  featured: boolean;
  views: number;
  likes: number;
}