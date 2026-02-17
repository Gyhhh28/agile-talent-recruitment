import { NextResponse } from "next/server";
import JSZip from "jszip";

export async function POST(req: Request) {
  const { applicants } = await req.json();

  if (!applicants || applicants.length === 0) {
    return NextResponse.json(
      { error: "No applicants selected" },
      { status: 400 }
    );
  }

  const zip = new JSZip();

  applicants.forEach((applicant: any, index: number) => {
    const content = `
Name: ${applicant.name}
Email: ${applicant.email}
Job Applied: ${applicant.jobTitle ?? "N/A"}
`;

    zip.file(
      `${index + 1}_${applicant.name}_resume.txt`,
      content.trim()
    );
  });

  const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

  return new NextResponse(zipBuffer, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": "attachment; filename=resumes.zip",
    },
  });
}
