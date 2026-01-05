import {
	address,
	getUtf8Encoder,
	isAddress,
	isSignature,
	type ReadonlyUint8Array,
	signatureBytes,
	getPublicKeyFromAddress as unsafeGetPublicKeyFromAddress,
	verifySignature as unsafeVerifySignature
} from "@solana/kit"
import bs58 from "bs58"
import { Effect as E, pipe } from "effect"
import Elysia from "elysia"
import z from "zod"
import { HttpException } from "../../err"
import { repoPlugin } from "../../plugin"
import { tree } from "../../shared/const"
import { unwrap } from "../../shared/effect"

export const signIn = new Elysia({
	name: tree.routers.user.handlers.signIn.name
})
	.use(repoPlugin)
	.post(
		tree.routers.user.handlers.signIn.path,
		({ body }) =>
			pipe(
				E.Do,
				E.bind("address", () => getPublicKeyFromAddress(body.address)),
				E.let("signature", () => bs58.decode(body.signature)),
				E.let("message", () => getUtf8Encoder().encode(body.message)),
				E.bind("valid", ({ address, signature, message }) =>
					verifySignature(address, signature, message)
				),
				E.flatMap(({ valid, address }) => solveAddress(valid, address)),
				unwrap
			),
		{
			body: z.object({
				address: z.string().refine(isAddress),
				message: z.string(),
				signature: z.string().refine(isSignature)
			})
		}
	)

const verifySignature = (
	address: CryptoKey,
	signature: ReadonlyUint8Array,
	message: ReadonlyUint8Array
) =>
	E.tryPromise({
		try: () =>
			unsafeVerifySignature(address, signatureBytes(signature), message),
		catch: () => HttpException.unauthorized("wrong signature")
	})

const solveAddress = (valid: boolean, address: CryptoKey) =>
	E.if(valid, {
		onFalse: () => HttpException.unauthorized("invalid signature"),
		onTrue: () => E.succeed(address)
	})

const getPublicKeyFromAddress = (addr: string) =>
	E.tryPromise({
		try: () => unsafeGetPublicKeyFromAddress(address(addr)),
		catch: HttpException.internal
	})
