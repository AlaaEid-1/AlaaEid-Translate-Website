import { NextRequest, NextResponse } from "next/server";
import Ably from "ably";

export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get("clientId") || "guest";

  if (!process.env.ABLY_API_KEY) {
    return NextResponse.json({ error: "Missing ABLY_API_KEY" }, { status: 500 });
  }

  try {
    const client = new Ably.Rest({ key: process.env.ABLY_API_KEY });

    const tokenRequest = await client.auth.createTokenRequest({ clientId });
    return NextResponse.json(tokenRequest);
  } catch (err) {
    console.error("Error creating token:", err);
    return NextResponse.json({ error: "Failed to create token" }, { status: 500 });
  }
}
