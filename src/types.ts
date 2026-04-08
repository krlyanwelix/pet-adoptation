export interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  gender: string;
  size: string;
  weight: string;
  location: string;
  imageUrl: string;
  tags: string[];
  description: string;
  health: string;
  personality: string;
  adoptionFee: number;
  isFeatured: boolean;
}

export interface Article {
  id: number;
  title: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string;
  excerpt: string;
  content: string;
}

export interface CommunityPost {
  id: number;
  authorName: string;
  authorAvatar: string;
  content: string;
  imageUrl: string | null;
  tags: string[];
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface AdoptionPayload {
  petId: string;
  applicantName: string;
  applicantEmail: string;
  message: string;
}
