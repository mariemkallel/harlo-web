import { useState } from 'react';
import { createPost, type Post, type PostCategory } from '../api/posts';
import { useAuth } from '../hooks/use-auth';

const CATEGORIES: { value: PostCategory; label: string }[] = [
  { value: 'QUIET_REQUEST', label: 'Quiet request' },
  { value: 'AWAY_TRAVEL', label: 'Away / travel' },
  { value: 'NEED_A_FAVOUR', label: 'Need a favour' },
  { value: 'GENERAL_NOTE', label: 'General note' },
];

const EXPIRY_OPTIONS = [
  { label: '2 hours', hours: 2 },
  { label: '6 hours', hours: 6 },
  { label: '24 hours', hours: 24 },
  { label: '48 hours', hours: 48 },
  { label: '3 days', hours: 72 },
  { label: '1 week', hours: 168 },
];

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

interface CreatePostFormProps {
  onCreated: (post: Post) => void;
}

export function CreatePostForm({ onCreated }: CreatePostFormProps) {
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<PostCategory>('GENERAL_NOTE');
  const [expiryHours, setExpiryHours] = useState(24);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError('');
    setLoading(true);
    try {
      const post = await createPost(token, {
        message: message.trim(),
        category,
        expiresAt: hoursFromNow(expiryHours),
      });
      onCreated(post);
      setMessage('');
      setCategory('GENERAL_NOTE');
      setExpiryHours(24);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full bg-gray-900 text-white rounded-2xl py-3 text-sm font-medium hover:bg-gray-700 transition-colors"
      >
        + Post a status
      </button>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">New status</h3>
        <button
          onClick={() => setOpen(false)}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
        )}

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What do your neighbours need to know?"
          required
          maxLength={500}
          rows={3}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-gray-900"
        />

        <div className="flex gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as PostCategory)}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={expiryHours}
            onChange={(e) => setExpiryHours(Number(e.target.value))}
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            {EXPIRY_OPTIONS.map((o) => (
              <option key={o.hours} value={o.hours}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="bg-gray-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Posting…' : 'Post'}
        </button>
      </form>
    </div>
  );
}
