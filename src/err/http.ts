import { TaggedError } from "effect/Data"
import type { ToReponse } from "../plugin"

export class HttpException
	extends TaggedError("HttpException")<{
		message: string
		status: number
	}>
	implements ToReponse
{
	static unauthorized(message: string) {
		return new HttpException({ status: 401, message })
	}

	static internal(error: unknown) {
		return new HttpException({ status: 500, message: String(error) })
	}

	toResponse(): Response {
		return Response.json(
			{ message: this.message, code: this.status },
			{ status: this.status }
		)
	}
}
