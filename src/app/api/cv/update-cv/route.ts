import {
  getLocalDatabase,
  getLocalSessionUser,
  isLocalDemoEnabled,
  readJsonObject,
} from "@/lib/local-auth";
import { getLocalPostOwner } from "@/lib/local-data";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isLocalDemoEnabled()) {
    return NextResponse.json(
      { detail: "The local demo API is disabled in production." },
      { status: 503 }
    );
  }

  const reviewer = getLocalSessionUser(request);
  if (!reviewer) {
    return NextResponse.json({ detail: "Authentication required." }, { status: 401 });
  }

  const body = await readJsonObject(request);
  const postId = Number(body?.post);
  const applicantId = Number(body?.user);
  if (
    !Number.isSafeInteger(postId) ||
    postId < 1 ||
    !Number.isSafeInteger(applicantId) ||
    applicantId < 1 ||
    (body?.status !== "Accepted" && body?.status !== "Rejected")
  ) {
    return NextResponse.json({ detail: "Invalid application status update." }, { status: 400 });
  }

  const ownerId = getLocalPostOwner(postId);
  if (ownerId === undefined) {
    return NextResponse.json({ detail: "Job post not found." }, { status: 404 });
  }
  if (ownerId !== reviewer.id) {
    return NextResponse.json({ detail: "You cannot update this application." }, { status: 403 });
  }

  const database = getLocalDatabase();
  const application = database
    .prepare("SELECT id FROM applications WHERE post_id = ? AND user_id = ?")
    .get(postId, applicantId) as { id: number } | undefined;
  if (!application) {
    return NextResponse.json({ detail: "Application not found." }, { status: 404 });
  }

  const feedbackSection =
    body.status === "Rejected" && typeof body.rejected_from === "string"
      ? body.rejected_from
      : null;
  database
    .prepare(
      `UPDATE applications
       SET status = ?, feedback_initial = ?
       WHERE id = ?`
    )
    .run(body.status, feedbackSection, application.id);
  database
    .prepare("INSERT INTO notifications (user_id, title) VALUES (?, ?)")
    .run(
      applicantId,
      `Your application status was updated to ${body.status}.`
    );

  return NextResponse.json({ detail: "Application status updated." });
}
