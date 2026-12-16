import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { jwt } from "better-auth/plugins"
import { nextCookies } from "better-auth/next-js"
import { MongoClient } from "mongodb"

function createAuthBundle() {
  const uri = process.env.DATA_BASE_URL || process.env.MONGODB_URI

  if (!uri) {
    throw new Error("DATA_BASE_URL (MongoDB URI) is not configured")
  }

  const dbName = process.env.MONGODB_DB_NAME || "Renthub"
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8_000,
  })

  // Connect before handing the client to the adapter. A failed connection is
  // not cached by `getAuth()` below so the next request starts a fresh client.
  return client.connect().then((connectedClient) => {
    const db = connectedClient.db(dbName)

    const auth = betterAuth({
      database: mongodbAdapter(db, { client: connectedClient }),
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
      },
      user: {
        additionalFields: {
          role: {
            type: "string",
            required: false,
            defaultValue: "customer",
            input: true,
          },
          phone: {
            type: "string",
            required: false,
            defaultValue: "",
            input: false,
          },
          address: {
            type: "string",
            required: false,
            defaultValue: "",
            input: false,
          },
        },
      },
      socialProviders: {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      },
      databaseHooks: {
        user: {
          create: {
            // Self-registration may only create customers or owners. Admin
            // accounts are created by seeding or promoted by an admin. Google
            // sign-ups never send a role, so they fall back to customer.
            before: async (user) => {
              const requestedRole = (user as { role?: unknown }).role
              const role = requestedRole === "owner" ? "owner" : "customer"
              return { data: { ...user, role } }
            },
          },
        },
      },
      plugins: [jwt(), nextCookies()],
    })

    return { auth, client: connectedClient, db }
  })
}

type AuthBundle = Awaited<ReturnType<typeof createAuthBundle>>

const globalForAuth = globalThis as typeof globalThis & {
  __rentHubAuth?: Promise<AuthBundle>
}

/** Returns the shared Better Auth instance, creating it on first use. */
export function getAuth(): Promise<AuthBundle> {
  if (!globalForAuth.__rentHubAuth) {
    globalForAuth.__rentHubAuth = createAuthBundle().catch((error) => {
      globalForAuth.__rentHubAuth = undefined
      throw error
    })
  }

  return globalForAuth.__rentHubAuth
}

export async function getDb() {
  const { db } = await getAuth()
  return db
}
