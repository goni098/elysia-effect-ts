import Elysia from "elysia"
import { errPlugin } from "./plugin"
import { usersRouter } from "./router/user"

new Elysia()
	.use(errPlugin)
	.use(usersRouter)
	.listen(8000, server => {
		console.log("server is listening on port", server.port)
	})
