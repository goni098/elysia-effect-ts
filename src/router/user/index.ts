import Elysia from "elysia"
import { tree } from "../../shared/const"
import { me } from "./me"
import { signIn } from "./sign-in"

export const usersRouter = new Elysia({
	name: tree.routers.user.name,
	prefix: tree.routers.user.prefix
})
	.use(me)
	.use(signIn)
