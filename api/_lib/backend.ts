import { insertRow, queryTable, signInWithPassword, signUpWithPassword, upsertRow } from './supabase';

type DbPet = {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  gender: string;
  size: string;
  weight: string;
  location: string;
  image_url: string;
  tags: string[];
  description: string;
  health: string;
  personality: string;
  adoption_fee: number;
  is_featured: boolean;
};

type DbArticle = {
  id: number;
  title: string;
  category: string;
  author: string;
  published_at: string;
  read_time: string;
  image_url: string;
  excerpt: string;
  content: string;
};

type DbPost = {
  id: number;
  author_name: string;
  author_avatar: string;
  content: string;
  image_url: string | null;
  tags: string[];
  likes_count: number;
  comments_count: number;
  created_at: string;
};

const mapPet = (pet: DbPet) => ({
  id: pet.id,
  name: pet.name,
  species: pet.species,
  breed: pet.breed,
  age: pet.age,
  gender: pet.gender,
  size: pet.size,
  weight: pet.weight,
  location: pet.location,
  imageUrl: pet.image_url,
  tags: pet.tags ?? [],
  description: pet.description,
  health: pet.health,
  personality: pet.personality,
  adoptionFee: pet.adoption_fee,
  isFeatured: pet.is_featured,
});

const mapArticle = (article: DbArticle) => ({
  id: article.id,
  title: article.title,
  category: article.category,
  author: article.author,
  publishedAt: article.published_at,
  readTime: article.read_time,
  imageUrl: article.image_url,
  excerpt: article.excerpt,
  content: article.content,
});

const mapPost = (post: DbPost) => ({
  id: post.id,
  authorName: post.author_name,
  authorAvatar: post.author_avatar,
  content: post.content,
  imageUrl: post.image_url,
  tags: post.tags ?? [],
  likesCount: post.likes_count,
  commentsCount: post.comments_count,
  createdAt: post.created_at,
});

export async function listPets(params: { featured?: string; species?: string; q?: string }) {
  const search = new URLSearchParams();
  search.set('select', '*');
  search.set('order', 'is_featured.desc,name.asc');

  if (params.featured === 'true') {
    search.set('is_featured', 'eq.true');
  }
  if (params.species) {
    search.set('species', `eq.${params.species}`);
  }
  if (params.q) {
    search.set('or', `(name.ilike.*${params.q}*,breed.ilike.*${params.q}*,personality.ilike.*${params.q}*)`);
  }

  const pets = await queryTable<DbPet>('pets', `?${search.toString()}`);
  return pets.map(mapPet);
}

export async function getPet(id: string) {
  const pets = await queryTable<DbPet>('pets', `?select=*&id=eq.${id}&limit=1`);
  const pet = pets[0];
  if (!pet) {
    return null;
  }

  return mapPet(pet);
}

export async function listArticles(params: { category?: string; q?: string }) {
  const search = new URLSearchParams();
  search.set('select', '*');
  search.set('order', 'published_at.desc');

  if (params.category) {
    search.set('category', `eq.${params.category}`);
  }
  if (params.q) {
    search.set('or', `(title.ilike.*${params.q}*,excerpt.ilike.*${params.q}*,content.ilike.*${params.q}*)`);
  }

  const articles = await queryTable<DbArticle>('articles', `?${search.toString()}`);
  return articles.map(mapArticle);
}

export async function listCommunityPosts() {
  const posts = await queryTable<DbPost>('community_posts', '?select=*&order=created_at.desc');
  return posts.map(mapPost);
}

export async function createCommunityPost(payload: {
  authorName?: string;
  authorAvatar?: string;
  content?: string;
  imageUrl?: string;
  tags?: string[];
}) {
  if (!payload.authorName || !payload.content) {
    throw new Error('Author name and content are required');
  }

  const [post] = await insertRow<DbPost>('community_posts', {
    author_name: payload.authorName,
    author_avatar: payload.authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
    content: payload.content,
    image_url: payload.imageUrl || null,
    tags: Array.isArray(payload.tags) ? payload.tags : [],
    likes_count: 0,
    comments_count: 0,
  });

  return mapPost(post);
}

export async function registerUser(payload: { name?: string; email?: string; password?: string }) {
  if (!payload.name || !payload.email || !payload.password) {
    throw new Error('Name, email and password are required');
  }

  const result = await signUpWithPassword({
    name: payload.name,
    email: payload.email,
    password: payload.password,
  });

  return {
    id: result.user?.id,
    email: result.user?.email,
    name: result.user?.user_metadata?.name ?? payload.name,
    accessToken: result.session?.access_token,
    refreshToken: result.session?.refresh_token,
  };
}

export async function loginUser(payload: { email?: string; password?: string }) {
  if (!payload.email || !payload.password) {
    throw new Error('Email and password are required');
  }

  const result = await signInWithPassword({
    email: payload.email,
    password: payload.password,
  });

  return {
    id: result.user?.id,
    email: result.user?.email,
    name: result.user?.user_metadata?.name ?? result.user?.email?.split('@')[0] ?? 'Pet Friend',
    accessToken: result.access_token,
    refreshToken: result.refresh_token,
  };
}

export async function createAdoption(payload: {
  petId?: string;
  applicantName?: string;
  applicantEmail?: string;
  message?: string;
}) {
  if (!payload.petId || !payload.applicantName || !payload.applicantEmail) {
    throw new Error('Pet, applicant name and email are required');
  }

  const [application] = await insertRow<{ id: string }>('adoption_applications', {
    pet_id: payload.petId,
    applicant_name: payload.applicantName,
    applicant_email: payload.applicantEmail,
    message: payload.message ?? '',
  });

  return { success: true as const, applicationId: application.id };
}

export async function subscribeNewsletter(payload: { email?: string }) {
  if (!payload.email) {
    throw new Error('Email is required');
  }

  await upsertRow('newsletter_subscribers', { email: payload.email }, 'email');
  return { success: true as const };
}
