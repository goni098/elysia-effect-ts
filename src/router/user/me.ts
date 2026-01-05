import Elysia from "elysia"
import { authPlugin, repoPlugin } from "../../plugin"
import { tree } from "../../shared/const"

export const me = new Elysia({
	name: tree.routers.user.handlers.me.name
})
	.use(repoPlugin)
	.use(authPlugin)
	.get(tree.routers.user.handlers.me.path, ({ claims }) => {
		console.log("claims: ", claims)
		return {}
	})
