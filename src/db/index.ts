import { drizzle } from "drizzle-orm/bun-sql"
import { DATABASE_URL } from "../shared/env"

export const db = drizzle({
	connection: DATABASE_URL
})

export type Db = typeof db
