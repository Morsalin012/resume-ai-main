import {
  getLocalSessionUser,
  isLocalDemoEnabled,
} from "@/lib/local-auth";
import { updateLocalProfile } from "@/lib/local-data";
import {
  extractLocalCvText,
  LocalCvProcessingError,
} from "@/lib/local-cv-parser";
import {
  extractProfileWithOpenRouter,
  isOpenRouterCvConfigured,
  OpenRouterCvError,
} from "@/lib/openrouter-cv-extractor";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }
  const user = getLocalSessionUser(request);
  if (!user) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  }
  if (!isOpenRouterCvConfigured()) {
    return NextResponse.json(
      {
        detail:
          "OpenRouter CV extraction is not configured. Add OPENROUTER_API_KEY to .env.local and restart the development server.",
      },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_FILE_SIZE + 1024 * 1024) {
    return NextResponse.json(
      { detail: "The uploaded CV must be 10 MB or smaller." },
      { status: 413 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { detail: "Upload a PDF file using the pdf_file form field." },
      { status: 400 }
    );
  }

  const file = formData.get("pdf_file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { detail: "Choose a PDF CV to upload." },
      { status: 400 }
    );
  }
  if (file.size === 0) {
    return NextResponse.json({ detail: "The selected PDF is empty." }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { detail: "The uploaded CV must be 10 MB or smaller." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const fileHeader = Buffer.from(bytes.subarray(0, 1024)).toString("latin1");
  if (!fileHeader.includes("%PDF-")) {
    return NextResponse.json(
      { detail: "The selected file is not a valid PDF." },
      { status: 415 }
    );
  }

  try {
    const cvText = await extractLocalCvText(bytes);
    const extractedProfile = await extractProfileWithOpenRouter(cvText);
    const profile = updateLocalProfile(user.id, extractedProfile);
    return NextResponse.json({ profile });
  } catch (error) {
    if (
      error instanceof LocalCvProcessingError ||
      error instanceof OpenRouterCvError
    ) {
      return NextResponse.json({ detail: error.message }, { status: error.status });
    }
    throw error;
  }
}
