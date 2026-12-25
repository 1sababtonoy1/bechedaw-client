import { MongoClient } from "mongodb"

export const client = new MongoClient(
  process.env.BETTER_AUTH_DB_URI as string,
  {
    serverSelectionTimeoutMS: 10_000,
  }
)
export const db = client.db("bechedawdb")

// Await this before using the database. BetterAuth starts connecting as soon as
// it is imported, and Vercel may pause the server in the middle of that. After
// a failed first attempt the driver answers every query with "Topology is
// closed" until connect() is called again. When connected, this does nothing.
export async function connectToDatabase() {
  try {
    await client.connect()
  } catch {
    // The failed attempt may be an old one that was paused. Start a new one.
    await client.connect()
  }
}
