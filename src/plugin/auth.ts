import { Array as A, Effect as E, pipe } from "effect"
import Elysia from "elysia"
import { HttpException } from "../err"
import { jwtVerify } from "../service/jwt"
import { tree } from "../shared/const"
import { unwrap } from "../shared/effect"

export interface AuthData {
	id: bigint
	address: string
}

export interface Claims<T = AuthData> {
	data: T
	iat: number
	exp: number
}

export const authPlugin = new Elysia({
	name: tree.plugins.auth.name
}).derive({ as: "scoped" }, ({ headers }) =>
	pipe(
		headers,
		lookupToken,
		E.flatMap(jwtVerify),
		E.map(claims => ({ claims })),
		unwrap
	)
)

const lookupToken = (
	headers: Record<string, string | undefined>
): E.Effect<string, HttpException> =>
	pipe(
		headers.authorization?.split("Bearer ") ?? [],
		A.fromIterable,
		A.get(1),
		E.flatMap(E.fromNullable),
		E.mapError(() => HttpException.unauthorized("Missing Bearer token"))
	)
