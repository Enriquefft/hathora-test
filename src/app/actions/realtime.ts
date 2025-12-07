"use server";
import { env } from "@/env";

export async function getRealtimeClientSecret(): Promise<string> {
    const apiKey = env.OPENAI_API_KEY;
    if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not set on the server");
    }

    const resp = await fetch(
        "https://api.openai.com/v1/realtime/client_secrets",
        {
            body: JSON.stringify({
                expires_after: {
                    anchor: "created_at",
                    seconds: 600,
                },
                session: {
                    audio: {
                        output: {
                            voice: "alloy",
                        },
                    },
                    instructions: "You are a concise, friendly podcast co-host.",
                    model: "gpt-realtime", // or gpt-4o-realtime-preview, etc.
                    type: "realtime",
                },
            }),
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            method: "POST",
        },
    );

    if (!resp.ok) {
        const text = await resp.text();
        console.error("Failed to create client secret:", text);
        throw new Error("Failed to create client secret");
    }

    const data = (await resp.json()) as { value: string };
    if (!data.value) {
        throw new Error("No client secret returned by OpenAI");
    }

    return data.value;
}
