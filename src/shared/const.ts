export const tree = {
	plugins: {
		auth: {
			name: "plugin.auth"
		},
		err: {
			name: "plugin.err"
		},
		repo: {
			name: "plugin.repo"
		},
		eft: {
			name: "plugin.eft"
		}
	},
	routers: {
		user: {
			name: "router.user",
			prefix: "/users",
			handlers: {
				me: {
					name: "handler.get.me",
					path: "/me"
				},
				signIn: {
					name: "handler.post.sign-in",
					path: "/sign-in"
				}
			}
		}
	}
} as const
