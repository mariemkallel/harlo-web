import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/use-auth';
import { listPosts, type Post } from '../api/posts';
import { getMyGroup, type Group } from '../api/groups';
import { PostCard } from '../components/PostCard';
import { CreatePostForm } from '../components/CreatePostForm';
import { GroupOnboarding } from '../components/GroupOnboarding';
import { NotificationBell } from '../components/NotificationBell';

export function DashboardPage() {
  const { token, user, clearAuth } = useAuth();
  const [group, setGroup] = useState<Group | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [groupLoading, setGroupLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    getMyGroup(token)
      .then((g) => {
        setGroup(g);
        fetchPosts(token);
      })
      .catch(() => setGroup(null))
      .finally(() => setGroupLoading(false));
  }, [token]);

  function fetchPosts(t: string) {
    setPostsLoading(true);
    listPosts(t)
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setPostsLoading(false));
  }

  function handleGroupJoined(g: Group) {
    setGroup(g);
    if (token) fetchPosts(token);
  }

  function handlePostCreated(post: Post) {
    setPosts((prev) => [post, ...prev]);
  }

  function handleDelete(id: string) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  function handleAcknowledge(postId: string, userId: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, acknowledgements: [...p.acknowledgements, { userId }] }
          : p
      )
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <span className="font-semibold text-lg tracking-tight">Harlo</span>
        <div className="flex items-center gap-4 text-sm">
          {group && (
            <span className="text-gray-400 text-xs">
              {group.name} · invite: <span className="font-mono">{group.inviteCode}</span>
            </span>
          )}
          <NotificationBell />
          <span className="text-gray-500">{user?.displayName}</span>
          <button onClick={clearAuth} className="text-gray-400 hover:text-gray-600 transition-colors">
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8 flex flex-col gap-4">
        {groupLoading ? (
          <p className="text-center text-sm text-gray-400 mt-16">Loading…</p>
        ) : !group ? (
          <GroupOnboarding onGroupJoined={handleGroupJoined} />
        ) : (
          <>
            <CreatePostForm onCreated={handlePostCreated} />

            {postsLoading ? (
              <p className="text-center text-sm text-gray-400 mt-8">Loading feed…</p>
            ) : posts.length === 0 ? (
              <div className="text-center mt-12">
                <p className="text-2xl mb-2">🏠</p>
                <p className="text-sm text-gray-400">All quiet. Post something for your neighbours.</p>
              </div>
            ) : (
              posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onDelete={handleDelete}
                  onAcknowledge={handleAcknowledge}
                />
              ))
            )}
          </>
        )}
      </main>
    </div>
  );
}
