import { NoSuchElementException } from "effect/Cause"
import Elysia from "elysia"
import { DbErr, HttpException, JwtSignErr, JwtVerifyErr } from "../err"
import { tree } from "../shared/const"

export interface ToReponse {
	status: number
	toResponse(): Response
}

export const errPlugin = new Elysia({ name: tree.plugins.err.name })
	.error({
		HttpException,
		DbErr,
		JwtSignErr,
		JwtVerifyErr,
		NoSuchElementException
	})
	.onError({ as: "global" }, ({ error }) => {
		return error
	})
