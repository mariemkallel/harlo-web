import { useState } from 'react';
import { createGroup, joinGroup, type Group } from '../api/groups';
import { useAuth } from '../hooks/use-auth';

interface GroupOnboardingProps {
  onGroupJoined: (group: Group) => void;
}

export function GroupOnboarding({ onGroupJoined }: GroupOnboardingProps) {
  const { token } = useAuth();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError('');
    setLoading(true);
    try {
      const group =
        tab === 'create'
          ? await createGroup(token, name.trim())
          : await joinGroup(token, inviteCode.trim().toUpperCase());
      onGroupJoined(group);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 bg-white rounded-2xl shadow-sm p-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-1">Join your household</h2>
      <p className="text-sm text-gray-500 mb-6">
        Create a new group or join an existing one with an invite code.
      </p>

      <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
        <button
          type="button"
          onClick={() => setTab('create')}
          className={`flex-1 text-sm py-1.5 rounded-md font-medium transition-colors ${
            tab === 'create' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'
          }`}
        >
          Create group
        </button>
        <button
          type="button"
          onClick={() => setTab('join')}
          className={`flex-1 text-sm py-1.5 rounded-md font-medium transition-colors ${
            tab === 'join' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'
          }`}
        >
          Join with code
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
        )}

        {tab === 'create' ? (
          <div className="flex flex-col gap-1">
            <label htmlFor="groupName" className="text-xs font-medium text-gray-500">
              Group name
            </label>
            <input
              id="groupName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 12B Residents"
              required
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <label htmlFor="inviteCode" className="text-xs font-medium text-gray-500">
              Invite code
            </label>
            <input
              id="inviteCode"
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="e.g. A3F9C21B"
              required
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-mono tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-gray-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving…' : tab === 'create' ? 'Create group' : 'Join group'}
        </button>
      </form>
    </div>
  );
}
