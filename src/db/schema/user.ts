import { pgTable, varchar } from "drizzle-orm/pg-core"
import { baseTable } from "./base"

export const userTable = pgTable("user", {
	address: varchar({ length: 44 }).notNull().unique(),
	...baseTable
})

export type UserTable = typeof userTable
