export default async function(req: Request) { 

    const code = req.headers.get("demo-code")
    const expected = process.env.ACCESS_CODE
    if (!expected || code != expected) {
        return new Response("Wrong access code", {status: 401})
    }
    const [tokenRes, signedUrlRes] = await Promise.all([
        fetchFromElevenLabs("token"),
        fetchFromElevenLabs("get-signed-url"),
    ])
    if (!tokenRes.ok || !signedUrlRes.ok) {
        for (const res of [tokenRes, signedUrlRes]) {
            if (!res.ok) console.error("Elevenlabs error:", res.url, res.status, await res.text())
        }
        return new Response("Failed to get conversation token", {status: 500})
    }

    const {token} = await tokenRes.json()
    const {signed_url} = await signedUrlRes.json()
    console.log("Agent ID used:", process.env.ELEVENLABS_AGENT_ID, "Branch:", process.env.ELEVENLABS_BRANCH_ID ?? "default");
    return Response.json({token, signedUrl: signed_url})
}

function fetchFromElevenLabs(endpoint: "token" | "get-signed-url") {
    const params = new URLSearchParams({agent_id: process.env.ELEVENLABS_AGENT_ID!})
    // optional: use a specific agent branch (e.g. for testing a prompt variant); without it, ElevenLabs uses its default routing
    const branchId = process.env.ELEVENLABS_BRANCH_ID
    if (branchId) params.set("branch_id", branchId)

    return fetch(`https://api.elevenlabs.io/v1/convai/conversation/${endpoint}?${params}`,
        {headers: {"xi-api-key": process.env.ELEVENLABS_API_KEY!}}
    )
}

export const config = {path: "/api/token"} // function becomes into an api by Netlify, (serverless function) accessible with fetch("/api/token")