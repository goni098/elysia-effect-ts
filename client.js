import { fetch } from "bun"

const url = "http://localhost:8000/users/sign-in"

const response = await fetch({
	url,
	headers: {
		Accept: "application/json",
		"Content-Type": "application/json"
	},
	method: "POST",
	body: JSON.stringify({
		address: "aas",
		message: "0909",
		signature: "abx"
	})
})

console.log("status: ", response.status)

const data = await response.json()

console.log("data: ", data)
