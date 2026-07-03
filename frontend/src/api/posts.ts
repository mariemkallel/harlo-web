import { apiFetch } from './client';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

type PostCategory = 'QUIET_REQUEST' | 'AWAY_TRAVEL' | 'NEED_A_FAVOUR' | 'GENERAL_NOTE';
type PostStatus = 'ACTIVE' | 'EXPIRED';

interface PostAuthor {
  id: string;
  displayName: string;
}

interface Acknowledgement {
  userId: string;
}

interface Post {
  id: string;
  message: string;
  category: PostCategory;
  status: PostStatus;
  expiresAt: string;
  createdAt: string;
  photoUrl: string | null;
  user: PostAuthor;
  acknowledgements: Acknowledgement[];
}

interface CreatePostPayload {
  message: string;
  category: PostCategory;
  expiresAt: string;
  photoUrl?: string;
}

function authHeaders(token: string) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

async function listPosts(token: string): Promise<Post[]> {
  const res = await apiFetch(`${BASE_URL}/api/posts`, { headers: authHeaders(token) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to fetch posts');
  return json.data as Post[];
}

async function createPost(token: string, payload: CreatePostPayload): Promise<Post> {
  const res = await apiFetch(`${BASE_URL}/api/posts`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to create post');
  return json.data as Post;
}

async function acknowledgePost(token: string, postId: string): Promise<void> {
  const res = await apiFetch(`${BASE_URL}/api/posts/${postId}/acknowledge`, {
    method: 'POST',
    headers: authHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to acknowledge post');
}

async function deletePost(token: string, postId: string): Promise<void> {
  const res = await apiFetch(`${BASE_URL}/api/posts/${postId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to delete post');
}

export { listPosts, createPost, acknowledgePost, deletePost };
export type { Post, PostCategory, PostAuthor, Acknowledgement };
