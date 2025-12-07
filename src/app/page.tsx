"use client";

import { useState } from "react";
import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";
import { getRealtimeClientSecret } from "./actions/realtime";

type Status = "idle" | "connecting" | "connected" | "error";

export default function HomePage() {
    const [status, setStatus] = useState<Status>("idle");
    const [session, setSession] = useState<RealtimeSession | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    async function handleConnect() {
        if (status === "connected" || status === "connecting") return;

        setStatus("connecting");
        setErrorMessage(null);

        try {
            // 1. Call the Server Action directly
            const clientSecret = await getRealtimeClientSecret();

            // 2. Create a Realtime voice agent
            const agent = new RealtimeAgent({
                name: "Podcast Co-host",
                instructions:
                    "You are a helpful, concise podcast co-host. Answer in a conversational tone.",
            });

            // 3. Create a session
            const s = new RealtimeSession(agent, {
                model: "gpt-realtime",
            });

            // 4. Connect using the ephemeral client secret
            await s.connect({
                apiKey: clientSecret,
            });

            setSession(s);
            setStatus("connected");
            console.log("Voice session connected!");
        } catch (err: any) {
            console.error(err);
            setStatus("error");
            setErrorMessage(err?.message ?? "Unknown error");
        }
    }

    async function handleDisconnect() {
        if (!session) return;
        try {
            await session.disconnect();
        } catch (err) {
            console.error("Error disconnecting session", err);
        } finally {
            setSession(null);
            setStatus("idle");
        }
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
            <h1 className="text-2xl font-semibold">Minimal Voice Engine Demo</h1>
            <p className="text-sm text-gray-600 max-w-md text-center">
                Click <strong>Connect</strong>, allow microphone access, and start
                talking. The AI will respond in real time using the Realtime voice
                model.
            </p>

            <div className="flex gap-3">
                <button
                    onClick={handleConnect}
                    disabled={status === "connecting" || status === "connected"}
                    className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                    {status === "connecting" ? "Connecting…" : "Connect"}
                </button>
                <button
                    onClick={handleDisconnect}
                    disabled={status !== "connected"}
                    className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                    Disconnect
                </button>
            </div>

            <p className="text-xs text-gray-500">
                Status: <span className="font-mono">{status}</span>
            </p>

            {errorMessage && (
                <p className="text-xs text-red-600 max-w-md text-center">
                    Error: {errorMessage}
                </p>
            )}
        </main>
    );
}
