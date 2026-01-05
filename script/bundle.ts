async function build() {
	const entrypoints = ["src/server.ts", "src/event-stream.ts"]

	const out = await Promise.all(
		entrypoints.map(entrypoint =>
			Bun.build({
				compile: true,
				minify: true,
				target: "bun",
				outdir: "target",
				entrypoints: [entrypoint]
			})
		)
	)

	for (const o of out) {
		if (o.success) {
			console.log("compiled", o.outputs[0]?.path)
		} else {
			console.error("compile failed")
		}
	}
}

build()
