import { drizzle } from 'drizzle-orm/postgres-js';
import { pgTable, serial, varchar, boolean, timestamp, text, integer } from 'drizzle-orm/pg-core';
import { eq, or, and, desc } from 'drizzle-orm';
import postgres from 'postgres';
import { genSaltSync, hashSync } from 'bcrypt-ts';

// Optionally, if not using email/pass login, you can
// use the Drizzle adapter for Auth.js / NextAuth
// https://authjs.dev/reference/adapter/drizzle
let client: postgres.Sql | null = null;
let db: ReturnType<typeof drizzle> | null = null;

function getClient() {
  if (!client) {
    if (!process.env.POSTGRES_URL) {
      throw new Error('POSTGRES_URL environment variable is not set');
    }
    client = postgres(`${process.env.POSTGRES_URL}?sslmode=require`);
    db = drizzle(client);
  }
  return { client, db: db! };
}

export async function getUser(emailOrUsername: string) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db.select().from(users).where(
    or(eq(users.email, emailOrUsername), eq(users.username, emailOrUsername))
  );
}

export async function getUserById(id: number) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db.select().from(users).where(eq(users.id, id));
}

export async function getUserByEmail(email: string) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db.select().from(users).where(eq(users.email, email));
}

export async function getUserByUsername(username: string) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db.select().from(users).where(eq(users.username, username));
}

export async function updateUserProfile(id: number, updates: { username?: string; email?: string; bio?: string; displayName?: string; profileImageUrl?: string }) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db
    .update(users)
    .set(updates)
    .where(eq(users.id, id));
}

export async function updateUserEmail(id: number, newEmail: string) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db
    .update(users)
    .set({ 
      email: newEmail,
      emailVerified: false // Reset verification for new email
    })
    .where(eq(users.id, id));
}

export async function createUser(email: string, username: string, password: string) {
  const { db } = getClient();
  const users = await ensureTableExists();
  let salt = genSaltSync(10);
  let hash = hashSync(password, salt);

  return await db.insert(users).values({ 
    email, 
    username,
    password: hash,
    emailVerified: false 
  });
}

export async function updateUserVerification(email: string, verified: boolean) {
  const { db } = getClient();
  const users = await ensureTableExists();
  return await db
    .update(users)
    .set({ emailVerified: verified })
    .where(eq(users.email, email));
}

export async function createVerificationCode(email: string, code: string) {
  const { db } = getClient();
  const verificationCodes = await ensureVerificationTableExists();
  return await db.insert(verificationCodes).values({ 
    email, 
    code,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  });
}

export async function getVerificationCode(email: string, code: string) {
  const { db } = getClient();
  const verificationCodes = await ensureVerificationTableExists();
  return await db
    .select()
    .from(verificationCodes)
    .where(and(
      eq(verificationCodes.email, email),
      eq(verificationCodes.code, code),
      eq(verificationCodes.used, false)
    ));
}

export async function markVerificationCodeAsUsed(email: string, code: string) {
  const { db } = getClient();
  const verificationCodes = await ensureVerificationTableExists();
  return await db
    .update(verificationCodes)
    .set({ used: true })
    .where(and(
      eq(verificationCodes.email, email),
      eq(verificationCodes.code, code)
    ));
}

// Friend Requests functions
export async function createFriendRequest(fromUserId: number, toUserId: number) {
  const { db } = getClient();
  const friendRequests = await ensureFriendRequestsTableExists();
  return await db.insert(friendRequests).values({ 
    fromUserId, 
    toUserId,
    status: 'pending',
    createdAt: new Date()
  });
}

export async function getFriendRequests(userId: number) {
  const { db } = getClient();
  const friendRequests = await ensureFriendRequestsTableExists();
  const users = await ensureTableExists();
  
  // Get incoming friend requests
  const incoming = await db
    .select({
      id: friendRequests.id,
      fromUserId: friendRequests.fromUserId,
      status: friendRequests.status,
      createdAt: friendRequests.createdAt,
      fromUser: {
        id: users.id,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        bio: users.bio,
        displayName: users.displayName,
        profileImageUrl: users.profileImageUrl
      }
    })
    .from(friendRequests)
    .innerJoin(users, eq(friendRequests.fromUserId, users.id))
    .where(and(
      eq(friendRequests.toUserId, userId),
      eq(friendRequests.status, 'pending')
    ))
    .orderBy(desc(friendRequests.createdAt));

  // Get outgoing friend requests
  const outgoing = await db
    .select({
      id: friendRequests.id,
      toUserId: friendRequests.toUserId,
      status: friendRequests.status,
      createdAt: friendRequests.createdAt,
      toUser: {
        id: users.id,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        bio: users.bio,
        displayName: users.displayName,
        profileImageUrl: users.profileImageUrl
      }
    })
    .from(friendRequests)
    .innerJoin(users, eq(friendRequests.toUserId, users.id))
    .where(and(
      eq(friendRequests.fromUserId, userId),
      eq(friendRequests.status, 'pending')
    ))
    .orderBy(desc(friendRequests.createdAt));

  return { incoming, outgoing };
}

export async function updateFriendRequestStatus(requestId: number, status: 'accepted' | 'declined') {
  const { db } = getClient();
  const friendRequests = await ensureFriendRequestsTableExists();
  return await db
    .update(friendRequests)
    .set({ 
      status,
      updatedAt: new Date()
    })
    .where(eq(friendRequests.id, requestId));
}

export async function getFriends(userId: number) {
  const { db } = getClient();
  const friendRequests = await ensureFriendRequestsTableExists();
  const users = await ensureTableExists();
  
  // Get accepted friends (both directions)
  const friends = await db
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      emailVerified: users.emailVerified,
      bio: users.bio,
      displayName: users.displayName,
      profileImageUrl: users.profileImageUrl,
      friendshipDate: friendRequests.updatedAt
    })
    .from(friendRequests)
    .innerJoin(users, or(
      eq(friendRequests.fromUserId, users.id),
      eq(friendRequests.toUserId, users.id)
    ))
    .where(and(
      eq(friendRequests.status, 'accepted'),
      or(
        eq(friendRequests.fromUserId, userId),
        eq(friendRequests.toUserId, userId)
      )
    ))
    .orderBy(desc(friendRequests.updatedAt));

  // Filter out the current user and deduplicate
  const uniqueFriends = friends
    .filter(friend => friend.id !== userId)
    .filter((friend, index, self) => 
      index === self.findIndex(f => f.id === friend.id)
    );

  return uniqueFriends;
}

// Bro Messages functions
export async function createBroMessage(fromUserId: number, toUserId: number) {
  const { db } = getClient();
  const broMessages = await ensureBroMessagesTableExists();
  return await db.insert(broMessages).values({ 
    fromUserId, 
    toUserId,
    createdAt: new Date()
  });
}

export async function getBroMessages(userId: number) {
  const { db } = getClient();
  const broMessages = await ensureBroMessagesTableExists();
  const users = await ensureTableExists();
  
  // Get all Bro messages for the user (sent and received)
  const messages = await db
    .select({
      id: broMessages.id,
      fromUserId: broMessages.fromUserId,
      toUserId: broMessages.toUserId,
      createdAt: broMessages.createdAt,
      fromUser: {
        id: users.id,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        bio: users.bio,
        displayName: users.displayName,
        profileImageUrl: users.profileImageUrl
      },
      toUser: {
        id: users.id,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        bio: users.bio,
        displayName: users.displayName,
        profileImageUrl: users.profileImageUrl
      }
    })
    .from(broMessages)
    .innerJoin(users, eq(broMessages.fromUserId, users.id))
    .where(or(
      eq(broMessages.fromUserId, userId),
      eq(broMessages.toUserId, userId)
    ))
    .orderBy(desc(broMessages.createdAt));

  return messages;
}

// New function: Get only received Bro messages for activity feed
export async function getReceivedBroMessages(userId: number) {
  const { db } = getClient();
  const broMessages = await ensureBroMessagesTableExists();
  const users = await ensureTableExists();
  
  // Get only Bro messages RECEIVED by the user
  const messages = await db
    .select({
      id: broMessages.id,
      fromUserId: broMessages.fromUserId,
      toUserId: broMessages.toUserId,
      createdAt: broMessages.createdAt,
      fromUser: {
        id: users.id,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        bio: users.bio,
        displayName: users.displayName,
        profileImageUrl: users.profileImageUrl
      }
    })
    .from(broMessages)
    .innerJoin(users, eq(broMessages.fromUserId, users.id))
    .where(eq(broMessages.toUserId, userId))
    .orderBy(desc(broMessages.createdAt));

  return messages;
}

// New function: Get accepted friend relationships for activity feed
export async function getAcceptedFriendRelationships(userId: number) {
  const { db } = getClient();
  const friendRequests = await ensureFriendRequestsTableExists();
  const users = await ensureTableExists();
  
  // Get accepted friend relationships with both user details
  const relationships = await db
    .select({
      id: friendRequests.id,
      fromUserId: friendRequests.fromUserId,
      toUserId: friendRequests.toUserId,
      status: friendRequests.status,
      createdAt: friendRequests.createdAt,
      updatedAt: friendRequests.updatedAt,
      fromUser: {
        id: users.id,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        bio: users.bio,
        displayName: users.displayName,
        profileImageUrl: users.profileImageUrl
      }
    })
    .from(friendRequests)
    .innerJoin(users, eq(friendRequests.fromUserId, users.id))
    .where(and(
      eq(friendRequests.status, 'accepted'),
      or(
        eq(friendRequests.fromUserId, userId),
        eq(friendRequests.toUserId, userId)
      )
    ))
    .orderBy(desc(friendRequests.updatedAt));

  // Now get the details for the other user (toUser) for each relationship
  const relationshipsWithBothUsers = await Promise.all(
    relationships.map(async (rel) => {
      const otherUserId = rel.fromUserId === userId ? rel.toUserId : rel.fromUserId;
      const otherUser = await getUserById(otherUserId);
      
      return {
        ...rel,
        toUser: otherUser[0] || {
          id: otherUserId,
          username: 'Unknown User',
          email: '',
          emailVerified: false,
          bio: null,
          displayName: null,
          profileImageUrl: null
        }
      };
    })
  );

  return relationshipsWithBothUsers;
}

export async function getAllActivity(userId: number) {
  const [friendRequests, receivedBroMessages, acceptedRelationships] = await Promise.all([
    getFriendRequests(userId),
    getReceivedBroMessages(userId),
    getAcceptedFriendRelationships(userId)
  ]);

  // Combine and sort all activity chronologically
  const allActivity = [
    // Incoming friend requests (pending)
    ...friendRequests.incoming.map(req => ({
      type: 'friend_request_incoming' as const,
      id: req.id,
      timestamp: req.createdAt || new Date(),
      data: req
    })),
    
    // Outgoing friend requests (pending)
    ...friendRequests.outgoing.map(req => ({
      type: 'friend_request_outgoing' as const,
      id: req.id,
      timestamp: req.createdAt || new Date(),
      data: req
    })),
    
    // Accepted friend relationships
    ...acceptedRelationships.map(rel => ({
      type: 'friend_request_accepted' as const,
      id: rel.id,
      timestamp: rel.updatedAt || rel.createdAt || new Date(),
      data: rel,
      // Determine if current user was the sender or receiver
      isCurrentUserSender: rel.fromUserId === userId
    })),
    
    // Received Bro messages
    ...receivedBroMessages.map(msg => ({
      type: 'bro_message' as const,
      id: msg.id,
      timestamp: msg.createdAt || new Date(),
      data: msg
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return allActivity;
}

async function ensureTableExists() {
  const { client } = getClient();
  const result = await client`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'User'
    );`;

  if (!result[0].exists) {
    await client`
      CREATE TABLE "User" (
        id SERIAL PRIMARY KEY,
        email VARCHAR(64),
        username VARCHAR(32) UNIQUE,
        password VARCHAR(64),
        "emailVerified" BOOLEAN DEFAULT FALSE,
        bio TEXT,
        "displayName" VARCHAR(64),
        "profileImageUrl" TEXT
      );`;
  } else {
    // Check if emailVerified column exists, if not add it
    const emailVerifiedExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'User' 
        AND column_name = 'emailVerified'
      );`;
    
    if (!emailVerifiedExists[0].exists) {
      await client`
        ALTER TABLE "User" 
        ADD COLUMN "emailVerified" BOOLEAN DEFAULT FALSE;`;
    }

    // Check if username column exists, if not add it
    const usernameExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'User' 
        AND column_name = 'username'
      );`;
    
    if (!usernameExists[0].exists) {
      await client`
        ALTER TABLE "User" 
        ADD COLUMN username VARCHAR(32) UNIQUE;`;
    }

    // Check if bio column exists, if not add it
    const bioExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'User' 
        AND column_name = 'bio'
      );`;
    
    if (!bioExists[0].exists) {
      await client`
        ALTER TABLE "User" 
        ADD COLUMN bio TEXT;`;
    }

    // Check if displayName column exists, if not add it
    const displayNameExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'User' 
        AND column_name = 'displayName'
      );`;
    
    if (!displayNameExists[0].exists) {
      await client`
        ALTER TABLE "User" 
        ADD COLUMN "displayName" VARCHAR(64);`;
    }

    // Check if profileImageUrl column exists, if not add it
    const profileImageUrlExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'User'
        AND column_name = 'profileImageUrl'
      );`;

    if (!profileImageUrlExists[0].exists) {
      await client`
        ALTER TABLE "User"
        ADD COLUMN "profileImageUrl" TEXT;`;
    } else {
      // Check if we need to change the column type to TEXT
      const columnInfo = await client`
        SELECT data_type 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'User' 
        AND column_name = 'profileImageUrl';`;
      
      if (columnInfo[0]?.data_type !== 'text') {
        await client`
          ALTER TABLE "User" 
          ALTER COLUMN "profileImageUrl" TYPE TEXT;`;
      }
    }
  }

  const table = pgTable('User', {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 64 }),
    username: varchar('username', { length: 32 }),
    password: varchar('password', { length: 64 }),
    emailVerified: boolean('emailVerified').default(false),
    bio: text('bio'),
    displayName: varchar('displayName', { length: 64 }),
    profileImageUrl: text('profileImageUrl'), // Changed to TEXT for unlimited size
  });

  return table;
}

async function ensureVerificationTableExists() {
  const { client } = getClient();
  const result = await client`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'VerificationCode'
    );`;

  if (!result[0].exists) {
    await client`
      CREATE TABLE "VerificationCode" (
        id SERIAL PRIMARY KEY,
        email VARCHAR(64),
        code VARCHAR(6),
        used BOOLEAN DEFAULT FALSE,
        "expiresAt" TIMESTAMP
      );`;
  } else {
    // Check if expiresAt column exists, if not add it
    const expiresAtExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'VerificationCode' 
        AND column_name = 'expiresAt'
      );`;
    
    if (!expiresAtExists[0].exists) {
      await client`
        ALTER TABLE "VerificationCode" 
        ADD COLUMN "expiresAt" TIMESTAMP;`;
    }
  }

  const table = pgTable('VerificationCode', {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 64 }),
    code: varchar('code', { length: 6 }),
    used: boolean('used').default(false),
    expiresAt: timestamp('expiresAt'),
  });

  return table;
}

async function ensureFriendRequestsTableExists() {
  const { client } = getClient();
  const result = await client`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'FriendRequest'
    );`;

  if (!result[0].exists) {
    await client`
      CREATE TABLE "FriendRequest" (
        id SERIAL PRIMARY KEY,
        "fromUserId" INTEGER NOT NULL,
        "toUserId" INTEGER NOT NULL,
        status VARCHAR(20) DEFAULT 'pending',
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`;
  }

  const table = pgTable('FriendRequest', {
    id: serial('id').primaryKey(),
    fromUserId: integer('fromUserId').notNull(),
    toUserId: integer('toUserId').notNull(),
    status: varchar('status', { length: 20 }).default('pending'),
    createdAt: timestamp('createdAt').defaultNow(),
    updatedAt: timestamp('updatedAt').defaultNow(),
  });

  return table;
}

async function ensureBroMessagesTableExists() {
  const { client } = getClient();
  const result = await client`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'BroMessage'
    );`;

  if (!result[0].exists) {
    await client`
      CREATE TABLE "BroMessage" (
        id SERIAL PRIMARY KEY,
        "fromUserId" INTEGER NOT NULL,
        "toUserId" INTEGER NOT NULL,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );`;
  }

  const table = pgTable('BroMessage', {
    id: serial('id').primaryKey(),
    fromUserId: integer('fromUserId').notNull(),
    toUserId: integer('toUserId').notNull(),
    createdAt: timestamp('createdAt').defaultNow(),
  });

  return table;
}

// Initialize tables when the module is imported
(async () => {
  try {
    await ensureTableExists();
    await ensureVerificationTableExists();
    await ensureFriendRequestsTableExists();
    await ensureBroMessagesTableExists();
  } catch (error) {
    console.error('Error initializing database tables:', error);
  }
})();
