import { createSolanaRpc } from "@solana/kit"

export const rpc = createSolanaRpc("https://api.mainnet-beta.solana.com")

const msgSubscribe = {
	jsonrpc: "2.0",
	id: 1,
	method: "logsSubscribe",
	params: [
		{
			mentions: ["11111111111111111111111111111111"]
		},
		{
			commitment: "finalized"
		}
	]
}

const ws = new WebSocket("wss://api.mainnet-beta.solana.com")

ws.addEventListener("open", () => {
	ws.send(JSON.stringify(msgSubscribe))
})

ws.addEventListener("message", message => {
	console.log("message: ", JSON.parse(message.data))
})

setInterval(() => {
	ws.ping()
}, 3000)
