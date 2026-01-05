import {
	count,
	eq,
	type InferInsertModel,
	type InferSelectModel,
	type SQL
} from "drizzle-orm"
import type {
	IndexColumn,
	PgTransactionConfig,
	SelectedFields
} from "drizzle-orm/pg-core"
import type {
	JoinNullability,
	SelectResult
} from "drizzle-orm/query-builders/select.types"
import type { createUpdateSchema } from "drizzle-zod"
import { Array as A, Effect as E, pipe } from "effect"
import type { NoSuchElementException } from "effect/Cause"
import type { z } from "zod"
import { DbErr } from "../../err/db.js"
import { type Db, db } from "../index.js"
import type { BaseTable } from "../schema/base.js"

type Model<T extends BaseTable> = InferSelectModel<T>

type InsertData<T extends BaseTable> = InferInsertModel<T>

type UpdateData<T extends BaseTable> = z.infer<
	ReturnType<typeof createUpdateSchema<T>>
>

type SelectReturns<Selection> = SelectResult<
	Selection,
	"single",
	Record<string, JoinNullability>
>

type QueryReturns<
	Table extends BaseTable,
	Selection
> = Selection extends undefined ? Model<Table> : SelectReturns<Selection>

type TxParams<P> = (
	tx: Parameters<Parameters<Db["transaction"]>[0]>[0]
) => Promise<P>

interface FindOption<S> {
	select?: S
	filter?: SQL
	sort?: SQL
	limit?: number
	offset?: number
}

interface FindByIdParam<S> {
	id: bigint
	select?: S
}

interface FindFirstParam<S> {
	filter: SQL
	select?: S
}

interface InsertOnConflictParam<T extends BaseTable> {
	data: InsertData<T>
	conflict?: IndexColumn | IndexColumn[]
}

interface UpsertParam<T extends BaseTable> {
	data: InsertData<T>
	where: SQL
}

interface UpdateParam<T extends BaseTable> {
	data: UpdateData<T>
	where: SQL
}

interface AggregateParam<T> {
	target: SQL<T>
	filter?: SQL
}

export class BaseRepo<T extends BaseTable> {
	constructor(private table: T) {}

	findById<S extends SelectedFields | undefined = undefined>({
		id,
		select
	}: FindByIdParam<S>): E.Effect<
		QueryReturns<T, S>,
		DbErr | NoSuchElementException
	> {
		return this.findFirst({ filter: eq(this.table.id, id), select })
	}

	$count(filter?: SQL): E.Effect<number, DbErr> {
		return pipe(
			this.$aggregate({ filter, target: count(this.table.id) }),
			E.catchTag("NoSuchElementException", () => E.succeed(0))
		)
	}

	$aggregate<Agg>({
		filter,
		target
	}: AggregateParam<Agg>): E.Effect<Agg, DbErr | NoSuchElementException> {
		return pipe(
			this.find({ filter, select: { val: target } }),
			E.flatMap(A.get(0)),
			E.map(record => record.val)
		)
	}

	find<S extends SelectedFields | undefined>(
		opts: FindOption<S> = {}
	): E.Effect<QueryReturns<T, S>[], DbErr> {
		return pipe(
			db.select(opts.select as SelectedFields).from(this.table as BaseTable),
			E.succeed,
			E.map(query => (opts.filter ? query.where(opts.filter) : query)),
			E.map(query => (opts.sort ? query.orderBy(opts.sort) : query)),
			E.map(query => (opts.limit ? query.limit(opts.limit) : query)),
			E.map(query => (opts.offset ? query.offset(opts.offset) : query)),
			E.flatMap(query =>
				E.tryPromise({
					try: () =>
						query.execute() as unknown as Promise<QueryReturns<T, S>[]>,
					catch: error => new DbErr({ error })
				})
			)
		)
	}

	findFirst<S extends SelectedFields | undefined = undefined>({
		filter,
		select
	}: FindFirstParam<S>): E.Effect<
		QueryReturns<T, S>,
		DbErr | NoSuchElementException
	> {
		return pipe(
			E.tryPromise({
				try: () =>
					db
						.select(select as SelectedFields)
						.from(this.table as BaseTable)
						.where(filter) as unknown as Promise<QueryReturns<T, S>[]>,
				catch: error => new DbErr({ error })
			}),
			E.flatMap(A.get(0))
		)
	}

	$transaction<P>(
		tx: TxParams<P>,
		config?: PgTransactionConfig
	): E.Effect<P, DbErr> {
		return E.tryPromise({
			try: () => db.transaction(tx, config),
			catch: error => new DbErr({ error })
		})
	}

	insert(params: InsertData<T>): E.Effect<void, DbErr> {
		return E.tryPromise({
			try: () => db.insert(this.table).values(params),
			catch: error => new DbErr({ error })
		}).pipe(E.asVoid)
	}

	insertOnConflictDoUpdate({
		data,
		conflict
	}: InsertOnConflictParam<T>): E.Effect<void, DbErr> {
		return E.tryPromise({
			try: () =>
				db
					.insert(this.table as BaseTable)
					.values(data)
					.onConflictDoUpdate({
						set: data as unknown as UpdateData<T>,
						target: conflict ?? this.table.id
					}),
			catch: error => new DbErr({ error })
		}).pipe(E.asVoid)
	}

	insertOnConflictDoNothing({
		data,
		conflict
	}: InsertOnConflictParam<T>): E.Effect<void, DbErr> {
		return E.tryPromise({
			try: () =>
				db
					.insert(this.table as BaseTable)
					.values(data)
					.onConflictDoNothing({
						target: conflict
					}),
			catch: error => new DbErr({ error })
		}).pipe(E.asVoid)
	}

	insertWithReturning(data: InsertData<T>): E.Effect<Model<T>, DbErr> {
		return pipe(
			E.tryPromise({
				try: () =>
					db.insert(this.table).values(data).returning() as Promise<Model<T>[]>,
				catch: error => new DbErr({ error })
			}),
			E.flatMap(A.get(0)),
			E.catchTag("NoSuchElementException", () =>
				E.dieMessage("Get none from returing")
			)
		)
	}

	upsert({ data, where }: UpsertParam<T>): E.Effect<Model<T>, DbErr> {
		return pipe(
			this.findFirst({ filter: where }),
			E.catchTag("NoSuchElementException", () => this.insertWithReturning(data))
		)
	}

	update({ data, where }: UpdateParam<T>): E.Effect<void, DbErr> {
		return pipe(
			E.tryPromise({
				try: () =>
					db
						.update(this.table as BaseTable)
						.set(data)
						.where(where),
				catch: error => new DbErr({ error })
			})
		)
	}
}
