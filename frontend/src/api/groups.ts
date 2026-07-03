import { apiFetch } from './client';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

interface GroupMember {
  id: string;
  displayName: string;
  email: string;
}

interface Group {
  id: string;
  name: string;
  inviteCode: string;
  members: GroupMember[];
}

function authHeaders(token: string) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

async function createGroup(token: string, name: string): Promise<Group> {
  const res = await apiFetch(`${BASE_URL}/api/groups`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ name }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to create group');
  return json.data as Group;
}

async function joinGroup(token: string, inviteCode: string): Promise<Group> {
  const res = await apiFetch(`${BASE_URL}/api/groups/join`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ inviteCode }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to join group');
  return json.data as Group;
}

async function getMyGroup(token: string): Promise<Group> {
  const res = await apiFetch(`${BASE_URL}/api/groups/me`, {
    headers: authHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? 'Failed to fetch group');
  return json.data as Group;
}

export { createGroup, joinGroup, getMyGroup };
export type { Group, GroupMember };
