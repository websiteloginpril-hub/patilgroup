import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get("name") || formData.get("first-name") || "";
    const email = formData.get("email") || "";
    const phone = formData.get("phone") || "";
    const position = formData.get("position") || "";
    const resume = formData.get("resume") as File | null;
    const source = formData.get("source") || "website";

    console.log(`[Career Application] Received application:`, {
      name: String(name),
      email: String(email),
      phone: String(phone),
      position: String(position),
      resumeName: resume ? resume.name : "None",
      resumeSize: resume ? resume.size : 0,
      source: String(source),
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Application received successfully. Thank you for your interest in Patil Group.",
    });
  } catch (error: any) {
    console.error("[Career Application Error]:", error);
    return NextResponse.json(
      { error: "Failed to process application. Please email careers@patilgroup.com" },
      { status: 500 }
    );
  }
}
