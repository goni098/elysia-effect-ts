import { TaggedError } from "effect/Data"
import type { ToReponse } from "../plugin"

export class JwtVerifyErr
	extends TaggedError("JwtVerifyErr")<{
		error: unknown
	}>
	implements ToReponse
{
	status = 401

	toResponse(): Response {
		return Response.json({
			message: String(this.error),
			code: this.status
		})
	}
}

export class JwtSignErr
	extends TaggedError("JwtSignErr")<{
		error: unknown
	}>
	implements ToReponse
{
	status = 500

	toResponse(): Response {
		return Response.json({
			message: this._tag,
			code: this.status
		})
	}
}
