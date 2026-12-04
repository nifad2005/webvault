import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreError';
import {
  generateWebsiteId,
  validateWebsiteInput,
  WebsiteCategory,
  WebsiteInput,
  WebsiteVisibility,
} from './validation';

export const OWNER_EMAIL = 'nifaduzzaman2005@gmail.com';

export interface WebsiteRecord {
  id: string;
  name: string;
  url: string;
  description: string;
  category: WebsiteCategory;
  visibility: WebsiteVisibility;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    const sec = (value as { seconds?: unknown }).seconds;
    if (typeof sec === 'number') {
      return sec * 1000;
    }
  }
  return Date.now();
}

function mapDocToWebsite(id: string, data: Record<string, unknown>): WebsiteRecord {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    url: typeof data.url === 'string' ? data.url : '',
    description: typeof data.description === 'string' ? data.description : '',
    category: (typeof data.category === 'string' ? data.category : 'Web App') as WebsiteCategory,
    visibility: (data.visibility === 'private' ? 'private' : 'public') as WebsiteVisibility,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function verifyIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email?.toLowerCase() === OWNER_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function subscribePublicWebsites(
  onData: (websites: WebsiteRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'websites';
  const q = query(collection(db, path), where('visibility', '==', 'public'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToWebsite(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeOwnerWebsites(
  ownerUid: string,
  onData: (websites: WebsiteRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'websites';
  const q = query(collection(db, path), where('ownerId', '==', ownerUid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToWebsite(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createWebsite(input: WebsiteInput, ownerUid: string): Promise<string> {
  const validation = validateWebsiteInput(input);
  if (!validation.valid || !validation.sanitized) {
    const firstErr = Object.values(validation.errors)[0] || 'Invalid input.';
    throw new Error(firstErr);
  }

  const websiteId = generateWebsiteId();
  const path = `websites/${websiteId}`;
  try {
    await setDoc(doc(db, 'websites', websiteId), {
      ...validation.sanitized,
      ownerId: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return websiteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWebsite(websiteId: string, input: WebsiteInput): Promise<void> {
  const validation = validateWebsiteInput(input);
  if (!validation.valid || !validation.sanitized) {
    const firstErr = Object.values(validation.errors)[0] || 'Invalid input.';
    throw new Error(firstErr);
  }

  const path = `websites/${websiteId}`;
  try {
    await updateDoc(doc(db, 'websites', websiteId), {
      name: validation.sanitized.name,
      url: validation.sanitized.url,
      description: validation.sanitized.description,
      category: validation.sanitized.category,
      visibility: validation.sanitized.visibility,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWebsite(websiteId: string): Promise<void> {
  const path = `websites/${websiteId}`;
  try {
    await deleteDoc(doc(db, 'websites', websiteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
