import { pgTable, varchar } from "drizzle-orm/pg-core"
import { baseTable } from "./base"

export const settingTable = pgTable("setting", {
	key: varchar().notNull().unique(),
	value: varchar().notNull(),
	...baseTable
})

export type SettingTable = typeof settingTable
