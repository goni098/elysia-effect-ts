import { bigint, bigserial, type pgTable } from "drizzle-orm/pg-core"
import { pipe } from "effect"
import { DateTime } from "luxon"

export const baseTable = {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	createdAt: bigint("created_at", { mode: "bigint" })
		.notNull()
		.default(pipe(DateTime.now().toSeconds(), Math.floor, BigInt)),
	updatedAt: bigint("updated_at", { mode: "bigint" })
		.notNull()
		.$onUpdate(() => pipe(DateTime.now().toSeconds(), Math.floor, BigInt))
}

export type BaseTable = ReturnType<typeof pgTable<string, typeof baseTable>>
