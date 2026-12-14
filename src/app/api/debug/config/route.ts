import { NextResponse } from "next/server";
import { isVulnerable } from "@/lib/security-mode";

/**
 * A02 Security Misconfiguration: endpoint debug yang lupa dimatikan.
 * Hanya hidup di mode vulnerable; di mode secure endpoint ini seolah tidak ada (404).
 */
export async function GET() {
    if (!(await isVulnerable())) return new NextResponse(null, { status: 404 });

    return NextResponse.json({
        nodeEnv: process.env.NODE_ENV,
        nodeVersion: process.version,
        cwd: process.cwd(),
        uptimeSeconds: Math.round(process.uptime()),
        databaseUrl: process.env.DATABASE_URL,
        allowVulnerableMode: process.env.ALLOW_VULNERABLE_MODE,
    });
}