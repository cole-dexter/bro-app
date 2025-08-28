import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

// Database connection
const client = postgres(`${process.env.POSTGRES_URL!}?sslmode=require`);
const db = drizzle(client);

export async function runMigrations() {
  try {
    console.log('Starting database migrations...');

    // Check if User table exists
    const userTableExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'User'
      );`;

    if (userTableExists[0].exists) {
      console.log('User table exists, checking for emailVerified column...');
      
      // Check if emailVerified column exists
      const emailVerifiedExists = await client`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_schema = 'public' 
          AND table_name = 'User' 
          AND column_name = 'emailVerified'
        );`;

      if (!emailVerifiedExists[0].exists) {
        console.log('Adding emailVerified column to User table...');
        await client`
          ALTER TABLE "User" 
          ADD COLUMN "emailVerified" BOOLEAN DEFAULT FALSE;`;
        console.log('emailVerified column added successfully');
      } else {
        console.log('emailVerified column already exists');
      }

      // Check if username column exists
      const usernameExists = await client`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_schema = 'public' 
          AND table_name = 'User' 
          AND column_name = 'username'
        );`;

      if (!usernameExists[0].exists) {
        console.log('Adding username column to User table...');
        await client`
          ALTER TABLE "User" 
          ADD COLUMN "username" VARCHAR(32) UNIQUE;`;
        console.log('username column added successfully');
      } else {
        console.log('username column already exists');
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
          ADD COLUMN "profileImageUrl" VARCHAR(10000);`;
      } else {
        // Check if we need to increase the column size
        const columnInfo = await client`
          SELECT character_maximum_length 
          FROM information_schema.columns 
          WHERE table_schema = 'public' 
          AND table_name = 'User' 
          AND column_name = 'profileImageUrl';`;
        
        if (columnInfo[0]?.character_maximum_length < 10000) {
          await client`
            ALTER TABLE "User" 
            ALTER COLUMN "profileImageUrl" TYPE VARCHAR(10000);`;
        }
      }
    } else {
      console.log('Creating User table...');
      await client`
        CREATE TABLE "User" (
          id SERIAL PRIMARY KEY,
          email VARCHAR(64),
          username VARCHAR(32) UNIQUE,
          password VARCHAR(64),
          "emailVerified" BOOLEAN DEFAULT FALSE
        );`;
      console.log('User table created successfully');
    }

    // Check if VerificationCode table exists
    const verificationTableExists = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'VerificationCode'
      );`;

    if (!verificationTableExists[0].exists) {
      console.log('Creating VerificationCode table...');
      await client`
        CREATE TABLE "VerificationCode" (
          id SERIAL PRIMARY KEY,
          email VARCHAR(64),
          code VARCHAR(6),
          used BOOLEAN DEFAULT FALSE,
          "expiresAt" TIMESTAMP
        );`;
      console.log('VerificationCode table created successfully');
    } else {
      console.log('VerificationCode table exists, checking for expiresAt column...');
      
      // Check if expiresAt column exists, if not add it
      const expiresAtExists = await client`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_schema = 'public' 
          AND table_name = 'VerificationCode' 
          AND column_name = 'expiresAt'
        );`;
      
      if (!expiresAtExists[0].exists) {
        console.log('Adding expiresAt column to VerificationCode table...');
        await client`
          ALTER TABLE "VerificationCode" 
          ADD COLUMN "expiresAt" TIMESTAMP;`;
        console.log('expiresAt column added successfully');
      } else {
        console.log('expiresAt column already exists');
      }
    }

    console.log('All migrations completed successfully!');
    
    // Close the connection
    await client.end();
    
  } catch (error) {
    console.error('Migration failed:', error);
    await client.end();
    throw error;
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Migrations completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migrations failed:', error);
      process.exit(1);
    });
}
