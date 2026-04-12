import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { insertRow, queryTable, signInWithPassword, signUpWithPassword, upsertRow } from './supabase.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const app = express();
const port = Number(process.env.PORT ?? 3001);
const distDir = path.join(rootDir, 'dist');
const distIndexPath = path.join(distDir, 'index.html');
const shouldServeStatic = process.env.SERVE_STATIC !== 'false' && fs.existsSync(distIndexPath);

const allowedOrigins = (process.env.APP_URL ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

const defaultOriginPatterns = [
  /^https?:\/\/localhost(?::\d+)?$/i,
  /^https?:\/\/127\.0\.0\.1(?::\d+)?$/i,
  /^https:\/\/.*\.vercel\.app$/i,
];

const escapeRegex = (value: string) => value.replace(/[|\\{}()[\]^$+?.]/g, '\\$&');

const allowedOriginPatterns = allowedOrigins
  .filter((origin) => origin.includes('*'))
  .map((origin) => new RegExp(`^${escapeRegex(origin).replace(/\\\*/g, '.*')}$`, 'i'));

const exactAllowedOrigins = allowedOrigins.filter((origin) => !origin.includes('*'));

function isAllowedOrigin(origin: string) {
  if (exactAllowedOrigins.includes(origin)) {
    return true;
  }

  if (allowedOriginPatterns.some((pattern) => pattern.test(origin))) {
    return true;
  }

  return defaultOriginPatterns.some((pattern) => pattern.test(origin));
}

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (!origin) {
    next();
    return;
  }

  if (allowedOrigins.length === 0 || isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  next();
});

app.use(express.json());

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

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, date: new Date().toISOString() });
});

app.get('/api/pets', async (req, res) => {
  try {
    const params = new URLSearchParams();
    params.set('select', '*');
    params.set('order', 'is_featured.desc,name.asc');

    if (req.query.featured === 'true') {
      params.set('is_featured', 'eq.true');
    }
    if (typeof req.query.species === 'string' && req.query.species) {
      params.set('species', `eq.${req.query.species}`);
    }
    if (typeof req.query.q === 'string' && req.query.q) {
      params.set('or', `(name.ilike.*${req.query.q}*,breed.ilike.*${req.query.q}*,personality.ilike.*${req.query.q}*)`);
    }

    const pets = await queryTable<DbPet>('pets', `?${params.toString()}`);
    res.json(pets.map(mapPet));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load pets' });
  }
});

app.get('/api/pets/:id', async (req, res) => {
  try {
    const pets = await queryTable<DbPet>('pets', `?select=*&id=eq.${req.params.id}&limit=1`);
    const pet = pets[0];
    if (!pet) {
      res.status(404).json({ error: 'Pet not found' });
      return;
    }

    res.json(mapPet(pet));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load pet details' });
  }
});

app.get('/api/articles', async (req, res) => {
  try {
    const params = new URLSearchParams();
    params.set('select', '*');
    params.set('order', 'published_at.desc');

    if (typeof req.query.category === 'string' && req.query.category) {
      params.set('category', `eq.${req.query.category}`);
    }
    if (typeof req.query.q === 'string' && req.query.q) {
      params.set('or', `(title.ilike.*${req.query.q}*,excerpt.ilike.*${req.query.q}*,content.ilike.*${req.query.q}*)`);
    }

    const articles = await queryTable<DbArticle>('articles', `?${params.toString()}`);
    res.json(articles.map(mapArticle));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load articles' });
  }
});

app.get('/api/community/posts', async (_req, res) => {
  try {
    const posts = await queryTable<DbPost>('community_posts', '?select=*&order=created_at.desc');
    res.json(posts.map(mapPost));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load posts' });
  }
});

app.post('/api/community/posts', async (req, res) => {
  try {
    const { authorName, authorAvatar, content, imageUrl, tags } = req.body;
    if (!authorName || !content) {
      res.status(400).json({ error: 'Author name and content are required' });
      return;
    }

    const [post] = await insertRow<DbPost>('community_posts', {
      author_name: authorName,
      author_avatar: authorAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
      content,
      image_url: imageUrl || null,
      tags: Array.isArray(tags) ? tags : [],
      likes_count: 0,
      comments_count: 0,
    });

    res.status(201).json(mapPost(post));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create post' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email and password are required' });
      return;
    }

    const result = await signUpWithPassword({ name, email, password });
    res.status(201).json({
      id: result.user?.id,
      email: result.user?.email,
      name: result.user?.user_metadata?.name ?? name,
      accessToken: result.session?.access_token,
      refreshToken: result.session?.refresh_token,
    });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const result = await signInWithPassword({ email, password });
    res.json({
      id: result.user?.id,
      email: result.user?.email,
      name: result.user?.user_metadata?.name ?? result.user?.email?.split('@')[0] ?? 'Pet Friend',
      accessToken: result.access_token,
      refreshToken: result.refresh_token,
    });
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Login failed' });
  }
});

app.post('/api/adoptions', async (req, res) => {
  try {
    const { petId, applicantName, applicantEmail, message } = req.body;
    if (!petId || !applicantName || !applicantEmail) {
      res.status(400).json({ error: 'Pet, applicant name and email are required' });
      return;
    }

    const [application] = await insertRow<{ id: string }>('adoption_applications', {
      pet_id: petId,
      applicant_name: applicantName,
      applicant_email: applicantEmail,
      message: message ?? '',
    });

    res.status(201).json({ success: true, applicationId: application.id });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to submit adoption' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    await upsertRow('newsletter_subscribers', { email }, 'email');
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to subscribe' });
  }
});

if (shouldServeStatic) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }

    res.sendFile(distIndexPath, (error) => {
      if (error) {
        res.status(404).send('Run npm run build before starting the production server.');
      }
    });
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      service: 'pet-adoption-api',
      message: 'Backend is running. Frontend static assets are not being served in this environment.',
    });
  });
}

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
