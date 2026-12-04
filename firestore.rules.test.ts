/**
 * Security Rules Verification Spec ("Dirty Dozen" Payloads)
 * Maps each attack vector to expected PERMISSION_DENIED enforcement in firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Guest create blocked',
    operation: 'create',
    path: 'websites/site_1',
    auth: null,
    payload: {
      name: 'Rogue Site',
      url: 'https://rogue.example.com',
      description: 'Unauthorized entry',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'anon',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Guest delete blocked',
    operation: 'delete',
    path: 'websites/site_1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Guest update blocked',
    operation: 'update',
    path: 'websites/site_1',
    auth: null,
    payload: { name: 'Defaced' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-owner user create blocked',
    operation: 'create',
    path: 'websites/site_2',
    auth: { uid: 'visitor123', email: 'visitor@example.com', email_verified: true },
    payload: {
      name: 'Visitor Site',
      url: 'https://visitor.example.com',
      description: 'Should be rejected',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'visitor123',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Non-owner user delete blocked',
    operation: 'delete',
    path: 'websites/site_1',
    auth: { uid: 'visitor123', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unverified admin email spoof blocked',
    operation: 'create',
    path: 'websites/site_3',
    auth: { uid: 'spoof123', email: 'nifaduzzaman2005@gmail.com', email_verified: false },
    payload: {
      name: 'Spoofed Site',
      url: 'https://spoof.example.com',
      description: 'Unverified email',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'spoof123',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow field injection blocked',
    operation: 'create',
    path: 'websites/site_4',
    auth: { uid: 'owner1', email: 'nifaduzzaman2005@gmail.com', email_verified: true },
    payload: {
      name: 'Valid Name',
      url: 'https://valid.example.com',
      description: 'Valid description',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'owner1',
      ghostAdminFlag: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'JavaScript URI scheme blocked',
    operation: 'create',
    path: 'websites/site_5',
    auth: { uid: 'owner1', email: 'nifaduzzaman2005@gmail.com', email_verified: true },
    payload: {
      name: 'XSS Link',
      url: 'javascript:alert(1)',
      description: 'Malicious link',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'owner1',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized document ID poisoning blocked',
    operation: 'create',
    path: `websites/${'a'.repeat(200)}`,
    auth: { uid: 'owner1', email: 'nifaduzzaman2005@gmail.com', email_verified: true },
    payload: {
      name: 'Oversized ID',
      url: 'https://valid.example.com',
      description: 'ID > 128 chars',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'owner1',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immortal ownerId mutation blocked',
    operation: 'update',
    path: 'websites/site_1',
    auth: { uid: 'owner1', email: 'nifaduzzaman2005@gmail.com', email_verified: true },
    payload: {
      ownerId: 'someone_else',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated createdAt timestamp forgery blocked',
    operation: 'create',
    path: 'websites/site_6',
    auth: { uid: 'owner1', email: 'nifaduzzaman2005@gmail.com', email_verified: true },
    payload: {
      name: 'Backdated',
      url: 'https://valid.example.com',
      description: 'Forged timestamp',
      category: 'Web App',
      visibility: 'public',
      ownerId: 'owner1',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Non-owner self-admin registration blocked',
    operation: 'create',
    path: 'admins/visitor123',
    auth: { uid: 'visitor123', email: 'visitor@example.com', email_verified: true },
    payload: {
      uid: 'visitor123',
      role: 'owner',
    },
    expected: 'PERMISSION_DENIED',
  },
];
