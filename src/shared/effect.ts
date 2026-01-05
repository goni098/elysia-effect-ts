import { Effect as E, Either, identity, pipe } from "effect"

export const unwrap = <A, E>(effect: E.Effect<A, E>) =>
	pipe(effect, E.either, E.runPromise).then(
		Either.match({
			onLeft: error => {
				throw error
			},
			onRight: identity
		})
	)
