import { createCommunityPost, listCommunityPosts } from '../_lib/backend';
import { json, methodNotAllowed, readJsonBody } from '../_lib/http';

export default async function handler(
  request: { method?: string; body?: unknown; on?: (event: string, listener: (chunk?: Buffer) => void) => void },
  response: { status: (code: number) => { json: (body: unknown) => void }; setHeader: (name: string, value: string) => void },
) {
  if (request.method === 'GET') {
    try {
      const posts = await listCommunityPosts();
      json(response as never, 200, posts);
    } catch (error) {
      json(response as never, 500, { error: error instanceof Error ? error.message : 'Failed to load posts' });
    }
    return;
  }

  if (request.method === 'POST') {
    try {
      const body = await readJsonBody<{
        authorName?: string;
        authorAvatar?: string;
        content?: string;
        imageUrl?: string;
        tags?: string[];
      }>(request);
      const post = await createCommunityPost(body);
      json(response as never, 201, post);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create post';
      const statusCode = message === 'Author name and content are required' ? 400 : 500;
      json(response as never, statusCode, { error: message });
    }
    return;
  }

  methodNotAllowed(response as never, ['GET', 'POST']);
}
