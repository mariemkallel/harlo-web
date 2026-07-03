import { useState } from 'react';
import { acknowledgePost, deletePost, type Post } from '../api/posts';
import { useAuth } from '../hooks/use-auth';

const CATEGORY_LABELS: Record<Post['category'], string> = {
  QUIET_REQUEST: 'Quiet request',
  AWAY_TRAVEL: 'Away / travel',
  NEED_A_FAVOUR: 'Need a favour',
  GENERAL_NOTE: 'General note',
};

const CATEGORY_COLORS: Record<Post['category'], string> = {
  QUIET_REQUEST: 'bg-violet-100 text-violet-700',
  AWAY_TRAVEL: 'bg-sky-100 text-sky-700',
  NEED_A_FAVOUR: 'bg-amber-100 text-amber-700',
  GENERAL_NOTE: 'bg-gray-100 text-gray-600',
};

function timeUntil(iso: string): string {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d >= 1) return `${d}d left`;
  if (h >= 1) return `${h}h left`;
  return 'Less than 1h left';
}

interface PostCardProps {
  post: Post;
  onDelete: (id: string) => void;
  onAcknowledge: (id: string, userId: string) => void;
}

export function PostCard({ post, onDelete, onAcknowledge }: PostCardProps) {
  const { token, user } = useAuth();
  const [ackLoading, setAckLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const isOwner = user?.id === post.user.id;
  const alreadyAcked = post.acknowledgements.some((a) => a.userId === user?.id);

  async function handleAck() {
    if (!token || alreadyAcked || isOwner) return;
    setAckLoading(true);
    try {
      await acknowledgePost(token, post.id);
      onAcknowledge(post.id, user!.id);
    } finally {
      setAckLoading(false);
    }
  }

  async function handleDelete() {
    if (!token || !isOwner) return;
    setDeleteLoading(true);
    try {
      await deletePost(token, post.id);
      onDelete(post.id);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <span
            className={`self-start text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[post.category]}`}
          >
            {CATEGORY_LABELS[post.category]}
          </span>
          <p className="text-sm text-gray-900 leading-relaxed">{post.message}</p>
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="text-gray-300 hover:text-red-400 transition-colors text-lg leading-none mt-0.5 flex-shrink-0"
            aria-label="Delete post"
          >
            ×
          </button>
        )}
      </div>

      {post.photoUrl && (
        <img
          src={post.photoUrl}
          alt="Post photo"
          className="w-full rounded-lg object-cover max-h-64"
        />
      )}

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          {post.user.displayName} · {timeUntil(post.expiresAt)}
        </span>

        <button
          onClick={handleAck}
          disabled={ackLoading || alreadyAcked || isOwner}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            alreadyAcked
              ? 'bg-green-50 text-green-600 cursor-default'
              : isOwner
                ? 'text-gray-300 cursor-default'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          {alreadyAcked
            ? '✓ Got it'
            : `Got it${post.acknowledgements.length > 0 ? ` · ${post.acknowledgements.length}` : ''}`}
        </button>
      </div>
    </div>
  );
}
