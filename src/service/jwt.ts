import { sign, verify } from "@node-rs/jsonwebtoken"
import { Effect as E, pipe } from "effect"
import { DateTime } from "luxon"
import { JwtSignErr, JwtVerifyErr } from "../err"
import type { AuthData, Claims } from "../plugin"
import { ACCESS_TOKEN_SECRET } from "../shared/env"

export const jwtSign = (
	payload: AuthData | { sub: number },
	expiresInSecs: number,
	secret = ACCESS_TOKEN_SECRET
): E.Effect<string, JwtSignErr> =>
	pipe(DateTime.now().toSeconds(), iat =>
		E.tryPromise({
			try: () => sign({ data: payload, iat, exp: iat + expiresInSecs }, secret),
			catch: error => new JwtSignErr({ error })
		})
	)

export const jwtVerify = <T = AuthData>(
	token: string,
	secret = ACCESS_TOKEN_SECRET
): E.Effect<Claims<T>, JwtVerifyErr> =>
	E.tryPromise({
		try: () => verify(token, secret) as Promise<Claims<T>>,
		catch: error => new JwtVerifyErr({ error })
	})
