import {NextRequest, NextResponse} from "next/server";
import {auth} from "@/auth";
import prisma from "@/lib/prisma";
import {buildHealthOsImportData} from "@/lib/healthos/import";

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session || !session.user?.id) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({error: "Request body must be JSON"}, {status: 400});
    }

    try {
        const data = buildHealthOsImportData(body, session.user.id);
        const healthData = await prisma.healthData.create({data});
        return NextResponse.json({healthData}, {status: 201});
    } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid HealthOS bundle";
        return NextResponse.json({error: message}, {status: 400});
    }
}
