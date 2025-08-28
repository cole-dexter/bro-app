import { drizzle } from 'drizzle-orm/postgres-js';
import { pgTable, serial, varchar, boolean, timestamp } from 'drizzle-orm/pg-core';
import { eq, or, and } from 'drizzle-orm';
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
        "emailVerified" BOOLEAN DEFAULT FALSE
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
  }

  const table = pgTable('User', {
    id: serial('id').primaryKey(),
    email: varchar('email', { length: 64 }),
    username: varchar('username', { length: 32 }),
    password: varchar('password', { length: 64 }),
    emailVerified: boolean('emailVerified').default(false),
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

// Initialize tables when the module is imported
(async () => {
  try {
    await ensureTableExists();
    await ensureVerificationTableExists();
  } catch (error) {
    console.error('Error initializing database tables:', error);
  }
})();
