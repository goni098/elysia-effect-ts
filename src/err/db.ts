import { TaggedError } from "effect/Data"
import type { ToReponse } from "../plugin"

export class DbErr
	extends TaggedError("DbErr")<{ error: unknown }>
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
