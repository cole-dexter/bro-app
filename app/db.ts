import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
import { eq, or, and, desc, inArray, ne, sql } from 'drizzle-orm';
import { genSaltSync, hashSync } from 'bcrypt-ts';
import { createHmac } from 'node:crypto';

type AppEnv = {
  DB: D1Database;
  AUTH_SECRET?: string;
  AVATARS: R2Bucket;
};

export const usersTable = sqliteTable('User', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email'),
  username: text('username'),
  password: text('password'),
  emailVerified: integer('emailVerified', { mode: 'boolean' }).default(false),
  bio: text('bio'),
  displayName: text('displayName'),
  profileImageUrl: text('profileImageUrl'),
});

export const verificationCodesTable = sqliteTable('VerificationCode', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email'),
  code: text('code'),
  used: integer('used', { mode: 'boolean' }).default(false),
  expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }),
});

export const friendRequestsTable = sqliteTable('FriendRequest', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  fromUserId: integer('fromUserId').notNull(),
  toUserId: integer('toUserId').notNull(),
  status: text('status').default('pending'),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }),
  updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }),
});

export const broMessagesTable = sqliteTable('BroMessage', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  fromUserId: integer('fromUserId').notNull(),
  toUserId: integer('toUserId').notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }),
});

/**
 * Lightweight avatar URL projection that avoids transferring image payloads
 * inside list/feed JSON responses.
 */
const avatarUrlExpr = sql<string | null>`CASE WHEN ${usersTable.profileImageUrl} IS NOT NULL AND ${usersTable.profileImageUrl} <> '' THEN '/api/avatar/' || CAST(${usersTable.id} AS TEXT) ELSE NULL END`;

let schemaReady: Promise<void> | null = null;

function getD1(): D1Database {
  const db = (env as unknown as AppEnv).DB;
  if (!db) {
    throw new Error('Cloudflare D1 binding "DB" is not configured');
  }
  return db;
}

function getDb() {
  return drizzle(getD1());
}

export async function ensureSchemaReady(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const d1 = getD1();
      await d1.batch([
        d1.prepare(`CREATE TABLE IF NOT EXISTS "User" (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT,
          username TEXT,
          password TEXT,
          emailVerified INTEGER NOT NULL DEFAULT 0,
          bio TEXT,
          displayName TEXT,
          profileImageUrl TEXT
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS "VerificationCode" (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT,
          code TEXT,
          used INTEGER NOT NULL DEFAULT 0,
          expiresAt INTEGER
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS VerificationSendAttempt (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          recipientKey TEXT NOT NULL,
          clientKey TEXT NOT NULL,
          createdAt INTEGER NOT NULL
        )`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_verification_send_recipient ON VerificationSendAttempt(recipientKey, createdAt)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_verification_send_client ON VerificationSendAttempt(clientKey, createdAt)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_verification_send_created ON VerificationSendAttempt(createdAt)`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS "FriendRequest" (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          fromUserId INTEGER NOT NULL,
          toUserId INTEGER NOT NULL,
          status TEXT DEFAULT 'pending',
          createdAt INTEGER,
          updatedAt INTEGER
        )`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS PushDevice (
          endpoint TEXT PRIMARY KEY, userId INTEGER NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL
        )`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_push_user ON PushDevice(userId)`),
        d1.prepare(`CREATE TABLE IF NOT EXISTS "BroMessage" (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          fromUserId INTEGER NOT NULL,
          toUserId INTEGER NOT NULL,
          createdAt INTEGER
        )`),
        d1.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_user_username ON "User"(username)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_user_email ON "User"(email)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_friend_request_from ON "FriendRequest"(fromUserId)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_friend_request_to ON "FriendRequest"(toUserId)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_bro_message_from ON "BroMessage"(fromUserId)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_bro_message_to ON "BroMessage"(toUserId)`),
        d1.prepare(`CREATE INDEX IF NOT EXISTS idx_verification_email_code ON "VerificationCode"(email, code)`),
      ]);
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

export async function getUser(emailOrUsername: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .select()
    .from(usersTable)
    .where(or(eq(usersTable.email, emailOrUsername), eq(usersTable.username, emailOrUsername)));
}

export async function getUserById(id: number) {
  await ensureSchemaReady();
  const db = getDb();
  return await db.select().from(usersTable).where(eq(usersTable.id, id));
}

export async function getUserByEmail(email: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db.select().from(usersTable).where(eq(usersTable.email, email));
}

export async function getUserByUsername(username: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db.select().from(usersTable).where(eq(usersTable.username, username));
}

export async function getUserAvatarById(id: number) {
  await ensureSchemaReady();
  const db = getDb();
  const rows = await db
    .select({ profileImageUrl: usersTable.profileImageUrl })
    .from(usersTable)
    .where(eq(usersTable.id, id))
    .limit(1);
  return rows[0]?.profileImageUrl ?? null;
}

export async function searchVerifiedUsers(query: string, limit = 25) {
  await ensureSchemaReady();
  const db = getDb();
  const pattern = `%${query.trim().toLowerCase()}%`;

  return await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      displayName: usersTable.displayName,
      bio: usersTable.bio,
      profileImageUrl: avatarUrlExpr,
      emailVerified: usersTable.emailVerified,
    })
    .from(usersTable)
    .where(
      and(
        eq(usersTable.emailVerified, true),
        or(
          sql`LOWER(COALESCE(${usersTable.username}, '')) LIKE ${pattern}`,
          sql`LOWER(COALESCE(${usersTable.displayName}, '')) LIKE ${pattern}`,
          sql`LOWER(COALESCE(${usersTable.email}, '')) LIKE ${pattern}`
        )
      )
    )
    .orderBy(desc(usersTable.id))
    .limit(limit);
}

export async function getBroBookUsers(
  currentUserId: number,
  query = '',
  limit = 60
) {
  await ensureSchemaReady();
  const db = getDb();
  const trimmed = query.trim().toLowerCase();

  const baseCondition = and(
    eq(usersTable.emailVerified, true),
    ne(usersTable.id, currentUserId)
  );

  const pattern = `%${trimmed}%`;
  const whereClause = trimmed
    ? and(
        baseCondition,
        or(
          sql`LOWER(COALESCE(${usersTable.username}, '')) LIKE ${pattern}`,
          sql`LOWER(COALESCE(${usersTable.displayName}, '')) LIKE ${pattern}`,
          sql`LOWER(COALESCE(${usersTable.bio}, '')) LIKE ${pattern}`,
          sql`LOWER(COALESCE(${usersTable.email}, '')) LIKE ${pattern}`
        )
      )
    : baseCondition;

  return await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      displayName: usersTable.displayName,
      bio: usersTable.bio,
      profileImageUrl: avatarUrlExpr,
    })
    .from(usersTable)
    .where(whereClause)
    .orderBy(desc(usersTable.id))
    .limit(limit);
}

export async function updateUserProfile(
  id: number,
  updates: {
    username?: string;
    email?: string;
    bio?: string;
    displayName?: string;
    profileImageUrl?: string;
  }
) {
  await ensureSchemaReady();
  const db = getDb();
  return await db.update(usersTable).set(updates).where(eq(usersTable.id, id));
}

export async function updateUserEmail(id: number, newEmail: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .update(usersTable)
    .set({
      email: newEmail,
      emailVerified: false,
    })
    .where(eq(usersTable.id, id));
}

export async function createUser(email: string, username: string, password: string) {
  await ensureSchemaReady();
  const db = getDb();
  const salt = genSaltSync(10);
  const hash = hashSync(password, salt);

  return await db.insert(usersTable).values({
    email,
    username,
    password: hash,
    emailVerified: false,
  });
}

export async function updateUserVerification(email: string, verified: boolean) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .update(usersTable)
    .set({ emailVerified: verified })
    .where(eq(usersTable.email, email));
}

export async function createVerificationCode(email: string, code: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db.insert(verificationCodesTable).values({
    email,
    code,
    used: false,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });
}

// A single INSERT ... SELECT checks and reserves the quotas atomically on D1.
export async function reserveVerificationSend(email: string, client: string | null): Promise<boolean> {
  await ensureSchemaReady();
  const secret = (env as unknown as AppEnv).AUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret || secret.trim().length < 16) throw new Error('Missing rate-limit key');
  const key = (scope: string, value: string) =>
    createHmac('sha256', secret).update(scope + ':' + value).digest('hex');
  const recipientKey = key('verification-recipient', email);
  // Only use Cloudflare's authoritative client header, never X-Forwarded-For.
  // Missing headers share one conservative bucket instead of bypassing limits.
  const clientKey = key('verification-client', client || 'unknown');
  const now = Date.now();
  const hourAgo = now - 60 * 60 * 1000;
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const d1 = getD1();
  const [, result] = await d1.batch([
    d1.prepare('DELETE FROM VerificationSendAttempt WHERE createdAt <= ?').bind(dayAgo),
    d1.prepare(`INSERT INTO VerificationSendAttempt (recipientKey, clientKey, createdAt)
      SELECT ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM "User" WHERE email = ? AND emailVerified = 0)
        AND (SELECT COUNT(*) FROM VerificationSendAttempt WHERE recipientKey = ? AND createdAt > ?) < 3
        AND (SELECT COUNT(*) FROM VerificationSendAttempt WHERE clientKey = ? AND createdAt > ?) < 10
        AND (SELECT COUNT(*) FROM VerificationSendAttempt WHERE createdAt > ?) < 500`)
      .bind(recipientKey, clientKey, now, email, recipientKey, hourAgo, clientKey, hourAgo, dayAgo),
  ]);
  return result.meta.changes === 1;
}

export async function getVerificationCode(email: string, code: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .select()
    .from(verificationCodesTable)
    .where(
      and(
        eq(verificationCodesTable.email, email),
        eq(verificationCodesTable.code, code),
        eq(verificationCodesTable.used, false)
      )
    );
}

export async function markVerificationCodeAsUsed(email: string, code: string) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .update(verificationCodesTable)
    .set({ used: true })
    .where(
      and(
        eq(verificationCodesTable.email, email),
        eq(verificationCodesTable.code, code)
      )
    );
}

// Friend Requests functions
export async function createFriendRequest(fromUserId: number, toUserId: number) {
  await ensureSchemaReady();
  const db = getDb();
  const now = new Date();
  return await db.insert(friendRequestsTable).values({
    fromUserId,
    toUserId,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  });
}

export async function getAllFriendRequestsForStatus(userId: number) {
  await ensureSchemaReady();
  const db = getDb();

  const incoming = await db
    .select({
      id: friendRequestsTable.id,
      fromUserId: friendRequestsTable.fromUserId,
      toUserId: friendRequestsTable.toUserId,
      status: friendRequestsTable.status,
      createdAt: friendRequestsTable.createdAt,
      updatedAt: friendRequestsTable.updatedAt,
      fromUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(friendRequestsTable)
    .innerJoin(usersTable, eq(friendRequestsTable.fromUserId, usersTable.id))
    .where(eq(friendRequestsTable.toUserId, userId))
    .orderBy(desc(friendRequestsTable.createdAt));

  const outgoing = await db
    .select({
      id: friendRequestsTable.id,
      fromUserId: friendRequestsTable.fromUserId,
      toUserId: friendRequestsTable.toUserId,
      status: friendRequestsTable.status,
      createdAt: friendRequestsTable.createdAt,
      updatedAt: friendRequestsTable.updatedAt,
      toUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(friendRequestsTable)
    .innerJoin(usersTable, eq(friendRequestsTable.toUserId, usersTable.id))
    .where(eq(friendRequestsTable.fromUserId, userId))
    .orderBy(desc(friendRequestsTable.createdAt));

  return { incoming, outgoing };
}

export async function getFriendRequests(userId: number) {
  await ensureSchemaReady();
  const db = getDb();

  const incoming = await db
    .select({
      id: friendRequestsTable.id,
      fromUserId: friendRequestsTable.fromUserId,
      toUserId: friendRequestsTable.toUserId,
      status: friendRequestsTable.status,
      createdAt: friendRequestsTable.createdAt,
      updatedAt: friendRequestsTable.updatedAt,
      fromUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(friendRequestsTable)
    .innerJoin(usersTable, eq(friendRequestsTable.fromUserId, usersTable.id))
    .where(
      and(
        eq(friendRequestsTable.toUserId, userId),
        eq(friendRequestsTable.status, 'pending')
      )
    )
    .orderBy(desc(friendRequestsTable.createdAt));

  const outgoing = await db
    .select({
      id: friendRequestsTable.id,
      fromUserId: friendRequestsTable.fromUserId,
      toUserId: friendRequestsTable.toUserId,
      status: friendRequestsTable.status,
      createdAt: friendRequestsTable.createdAt,
      updatedAt: friendRequestsTable.updatedAt,
      toUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(friendRequestsTable)
    .innerJoin(usersTable, eq(friendRequestsTable.toUserId, usersTable.id))
    .where(
      and(
        eq(friendRequestsTable.fromUserId, userId),
        eq(friendRequestsTable.status, 'pending')
      )
    )
    .orderBy(desc(friendRequestsTable.createdAt));

  return { incoming, outgoing };
}

export async function updateFriendRequestStatus(
  requestId: number,
  status: 'accepted' | 'declined'
) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .update(friendRequestsTable)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(eq(friendRequestsTable.id, requestId));
}

export async function deleteFriendRequest(requestId: number) {
  await ensureSchemaReady();
  const db = getDb();
  return await db
    .delete(friendRequestsTable)
    .where(eq(friendRequestsTable.id, requestId));
}

export async function areFriends(userIdA: number, userIdB: number) {
  await ensureSchemaReady();
  const db = getDb();

  const rows = await db
    .select({ id: friendRequestsTable.id })
    .from(friendRequestsTable)
    .where(
      and(
        eq(friendRequestsTable.status, 'accepted'),
        or(
          and(
            eq(friendRequestsTable.fromUserId, userIdA),
            eq(friendRequestsTable.toUserId, userIdB)
          ),
          and(
            eq(friendRequestsTable.fromUserId, userIdB),
            eq(friendRequestsTable.toUserId, userIdA)
          )
        )
      )
    );

  return rows.length > 0;
}

export async function getLastBroBetweenUsers(userIdA: number, userIdB: number) {
  await ensureSchemaReady();
  const db = getDb();

  const rows = await db
    .select({ createdAt: broMessagesTable.createdAt })
    .from(broMessagesTable)
    .where(
      or(
        and(
          eq(broMessagesTable.fromUserId, userIdA),
          eq(broMessagesTable.toUserId, userIdB)
        ),
        and(
          eq(broMessagesTable.fromUserId, userIdB),
          eq(broMessagesTable.toUserId, userIdA)
        )
      )
    )
    .orderBy(desc(broMessagesTable.createdAt))
    .limit(1);

  return rows[0]?.createdAt ?? null;
}

export async function getFriends(userId: number) {
  await ensureSchemaReady();
  const db = getDb();

  const friends = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      email: usersTable.email,
      emailVerified: usersTable.emailVerified,
      bio: usersTable.bio,
      displayName: usersTable.displayName,
      profileImageUrl: avatarUrlExpr,
      friendshipDate: friendRequestsTable.updatedAt,
    })
    .from(friendRequestsTable)
    .innerJoin(
      usersTable,
      or(
        eq(friendRequestsTable.fromUserId, usersTable.id),
        eq(friendRequestsTable.toUserId, usersTable.id)
      )
    )
    .where(
      and(
        eq(friendRequestsTable.status, 'accepted'),
        or(
          eq(friendRequestsTable.fromUserId, userId),
          eq(friendRequestsTable.toUserId, userId)
        )
      )
    )
    .orderBy(desc(friendRequestsTable.updatedAt));

  const uniqueFriends = friends
    .filter((friend) => friend.id !== userId)
    .filter(
      (friend, index, self) =>
        index === self.findIndex((f) => f.id === friend.id)
    );

  if (uniqueFriends.length === 0) {
    return [];
  }

  // Aggregate in D1 so a long message history never travels to the Worker.
  const { results } = await getD1().prepare(`
    SELECT CASE WHEN fromUserId = ?1 THEN toUserId ELSE fromUserId END AS friendId,
           COUNT(*) AS broCount, MAX(createdAt) AS lastBroAt
    FROM BroMessage WHERE fromUserId = ?1 OR toUserId = ?1 GROUP BY friendId
  `).bind(userId).all<{friendId: number; broCount: number; lastBroAt: number}>();
  const stats = new Map(results.map(row => [row.friendId, row]));

  return uniqueFriends.map(friend => {
    const stat = stats.get(friend.id);
    return {
      ...friend,
      broCount: stat?.broCount ?? 0,
      lastBroAt: stat?.lastBroAt ? new Date(stat.lastBroAt) : null,
    };
  }).sort((a, b) => b.broCount - a.broCount ||
    (b.lastBroAt?.getTime() ?? 0) - (a.lastBroAt?.getTime() ?? 0));
}

// Bro Messages functions
export async function createBroMessage(fromUserId: number, toUserId: number) {
  await ensureSchemaReady();
  const d1 = getD1();
  const now = Date.now();
  const [previous, inserted] = await d1.batch<{ fromUserId: number }>([
    d1.prepare(`SELECT fromUserId FROM BroMessage
      WHERE ((fromUserId = ?1 AND toUserId = ?2) OR (fromUserId = ?2 AND toUserId = ?1))
        AND createdAt >= ?3 ORDER BY id DESC LIMIT 1`).bind(fromUserId, toUserId, now - 60000),
    d1.prepare('INSERT INTO BroMessage (fromUserId, toUserId, createdAt) VALUES (?, ?, ?)')
      .bind(fromUserId, toUserId, now),
  ]);
  return { doubleBro: previous.results[0]?.fromUserId === toUserId, id: inserted.meta.last_row_id };
}

export async function getBroMessages(userId: number) {
  await ensureSchemaReady();
  const db = getDb();

  const messages = await db
    .select({
      id: broMessagesTable.id,
      fromUserId: broMessagesTable.fromUserId,
      toUserId: broMessagesTable.toUserId,
      createdAt: broMessagesTable.createdAt,
      fromUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
      toUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(broMessagesTable)
    .innerJoin(usersTable, eq(broMessagesTable.fromUserId, usersTable.id))
    .where(
      or(
        eq(broMessagesTable.fromUserId, userId),
        eq(broMessagesTable.toUserId, userId)
      )
    )
    .orderBy(desc(broMessagesTable.createdAt));

  return messages;
}

export async function getReceivedBroMessages(userId: number) {
  await ensureSchemaReady();
  const db = getDb();

  const messages = await db
    .select({
      id: broMessagesTable.id,
      fromUserId: broMessagesTable.fromUserId,
      toUserId: broMessagesTable.toUserId,
      createdAt: broMessagesTable.createdAt,
      fromUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(broMessagesTable)
    .innerJoin(usersTable, eq(broMessagesTable.fromUserId, usersTable.id))
    .where(eq(broMessagesTable.toUserId, userId))
    .orderBy(desc(broMessagesTable.createdAt))
    .limit(50);

  return messages;
}

export async function getAcceptedFriendRelationships(userId: number) {
  await ensureSchemaReady();
  const db = getDb();

  const relationships = await db
    .select({
      id: friendRequestsTable.id,
      fromUserId: friendRequestsTable.fromUserId,
      toUserId: friendRequestsTable.toUserId,
      status: friendRequestsTable.status,
      createdAt: friendRequestsTable.createdAt,
      updatedAt: friendRequestsTable.updatedAt,
      fromUser: {
        id: usersTable.id,
        username: usersTable.username,
        email: usersTable.email,
        emailVerified: usersTable.emailVerified,
        bio: usersTable.bio,
        displayName: usersTable.displayName,
        profileImageUrl: avatarUrlExpr,
      },
    })
    .from(friendRequestsTable)
    .innerJoin(usersTable, eq(friendRequestsTable.fromUserId, usersTable.id))
    .where(
      and(
        eq(friendRequestsTable.status, 'accepted'),
        or(
          eq(friendRequestsTable.fromUserId, userId),
          eq(friendRequestsTable.toUserId, userId)
        )
      )
    )
    .orderBy(desc(friendRequestsTable.updatedAt))
    .limit(50);

  if (relationships.length === 0) {
    return [];
  }

  const otherUserIds = Array.from(
    new Set(
      relationships.map((rel) =>
        rel.fromUserId === userId ? rel.toUserId : rel.fromUserId
      )
    )
  );

  const otherUsers = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      email: usersTable.email,
      emailVerified: usersTable.emailVerified,
      bio: usersTable.bio,
      displayName: usersTable.displayName,
      profileImageUrl: avatarUrlExpr,
    })
    .from(usersTable)
    .where(inArray(usersTable.id, otherUserIds));

  const otherUserMap = new Map(otherUsers.map((u) => [u.id, u]));

  return relationships.map((rel) => {
    const otherUserId = rel.fromUserId === userId ? rel.toUserId : rel.fromUserId;
    return {
      ...rel,
      toUser: otherUserMap.get(otherUserId) || {
        id: otherUserId,
        username: 'Unknown User',
        email: '',
        emailVerified: false,
        bio: null,
        displayName: null,
        profileImageUrl: null,
      },
    };
  });
}

export async function getAllActivity(userId: number) {
  const [friendRequests, receivedBroMessages, acceptedRelationships] =
    await Promise.all([
      getFriendRequests(userId),
      getReceivedBroMessages(userId),
      getAcceptedFriendRelationships(userId),
    ]);

  const allActivity = [
    ...friendRequests.incoming.map((req) => ({
      type: 'friend_request_incoming' as const,
      id: req.id,
      timestamp: req.createdAt || new Date(),
      data: req,
    })),
    ...friendRequests.outgoing.map((req) => ({
      type: 'friend_request_outgoing' as const,
      id: req.id,
      timestamp: req.createdAt || new Date(),
      data: req,
    })),
    ...acceptedRelationships.map((rel) => ({
      type: 'friend_request_accepted' as const,
      id: rel.id,
      timestamp: rel.updatedAt || rel.createdAt || new Date(),
      data: rel,
      isCurrentUserSender: rel.fromUserId === userId,
    })),
    ...receivedBroMessages.map((msg) => ({
      type: 'bro_message' as const,
      id: msg.id,
      timestamp: msg.createdAt || new Date(),
      data: msg,
    })),
  ].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return allActivity;
}
