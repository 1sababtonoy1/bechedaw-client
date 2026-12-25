import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth"
import { connectToDatabase } from "@/lib/db"

const handler = toNextJsHandler(auth)

function whenConnected(handle: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    try {
      await connectToDatabase()
    } catch (error) {
      console.error("Database connection failed:", error)
      return Response.json(
        { message: "Login is unavailable right now. Please try again." },
        { status: 503 }
      )
    }
    return handle(request)
  }
}

export const GET = whenConnected(handler.GET)
export const POST = whenConnected(handler.POST)
