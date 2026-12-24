import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { jwt } from "better-auth/plugins"
import { MongoClient, ObjectId } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.BETTER_AUTH_DB_URI as string)
const db = client.db("bechedawdb")

const badRequest = (message: string) => new APIError("BAD_REQUEST", { message })

function assertPasswordRule(password: unknown) {
  if (
    typeof password !== "string" ||
    password.length < 6 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password)
  ) {
    throw badRequest(
      "Password needs at least 6 characters, with one uppercase and one lowercase letter"
    )
  }
}

function assertName(name: unknown) {
  const length = typeof name === "string" ? name.trim().length : 0
  if (length < 2 || length > 60) {
    throw badRequest("Name must be between 2 and 60 characters")
  }
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    // One users collection, shared with the Express API.
    modelName: "users",
    fields: { image: "profileImage" },
    // input: false means a client can never set these through BetterAuth.
    additionalFields: {
      role: { type: "string", input: false, defaultValue: "user" },
      sellerStatus: { type: "string", input: false, required: false },
      isBanned: { type: "boolean", input: false, defaultValue: false },
      isSuspended: { type: "boolean", input: false, defaultValue: false },
    },
  },
  // The app does not offer these. Left open, anyone who logs in with a public
  // demo account could change its password or take it over. Profiles are
  // edited through the Express API, which checks every field.
  disabledPaths: [
    "/update-user",
    "/update-session",
    "/change-password",
    "/change-email",
    "/verify-password",
    "/request-password-reset",
    "/reset-password",
    "/delete-user",
    "/delete-user/callback",
    "/send-verification-email",
    "/link-social",
    "/unlink-account",
    "/get-access-token",
    "/refresh-token",
  ],
  // Counts in the database, because serverless instances share no memory.
  // BetterAuth turns the limits on in production only.
  rateLimit: { storage: "database" },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return
      assertName(ctx.body?.name)
      assertPasswordRule(ctx.body?.password)
      if (ctx.body?.image) {
        throw badRequest("Add a profile photo after registration")
      }
      const accountType = ctx.body?.accountType
      if (accountType !== "buy" && accountType !== "sell") {
        throw badRequest("Choose whether you want to buy or sell")
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        // Registration sends accountType, never a role. Google sign-ups have
        // no accountType and become buyers.
        before: async (user, ctx) => {
          const wantsToSell =
            ctx?.path === "/sign-up/email" && ctx.body?.accountType === "sell"
          return {
            data: {
              ...user,
              role: wantsToSell ? "seller" : "user",
              sellerStatus: wantsToSell ? "pending" : null,
              isBanned: false,
              isSuspended: false,
            },
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await db
            .collection("users")
            .findOne(
              { _id: new ObjectId(session.userId) },
              { projection: { isBanned: 1 } }
            )
          if (user?.isBanned) {
            throw new APIError("FORBIDDEN", {
              message:
                "This account has been banned. Contact support for help.",
            })
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        // Fixed names, so the check does not depend on deployment URLs.
        // They must match api/src/config/env.js.
        issuer: "bechedaw-web",
        audience: "bechedaw-api",
        expirationTime: "15m",
        // The token carries the user id only. Express reads the role from the
        // database on every request.
        definePayload: () => ({}),
      },
    }),
  ],
})
