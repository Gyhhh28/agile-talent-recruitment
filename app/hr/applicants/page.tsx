"use client";

import { useEffect, useState } from "react";
import { ApplicationWithDetails } from "@/types/application";

export default function HrApplicationsPage() {
  const [applications, setApplications] =
    useState<ApplicationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplicants, setSelectedApplicants] = useState<
    ApplicationWithDetails[]
  >([]);

  // --- Add Referral Form States ---
  const [refName, setRefName] = useState("");
  const [refEmail, setRefEmail] = useState("");
  const [refResume, setRefResume] = useState("");
  const [refMessage, setRefMessage] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await fetch("/api/hr/applications");
        const data = await res.json();
        setApplications(data);
      } catch (err) {
        console.error("Failed to fetch applications", err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const handleApprovalChange = async (
    applicationId: string,
    status: "approved" | "rejected"
  ) => {
    await fetch(`/api/hr/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    setApplications(prev =>
      prev.map(app =>
        app.id === applicationId ? { ...app, status } : app
      )
    );
  };

  const downloadResumes = async () => {
    if (selectedApplicants.length === 0) {
      alert("Please select at least one applicant");
      return;
    }

    const res = await fetch("/api/uploads/bulk-download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicants: selectedApplicants.map(app => ({
          name: app.applicant.name,
          email: app.applicant.email,
          jobTitle: app.job.title,
        })),
      }),
    });

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "resumes.zip";
    a.click();
  };

  const handleAddReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refName || !refEmail) {
      setRefMessage("Name and email are required.");
      return;
    }

    try {
      const res = await fetch("/api/applicants/create-referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: refName,
          email: refEmail,
          resumeUrl: refResume || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setRefMessage(`Referral added: ${data.applicant.name}`);
        setRefName("");
        setRefEmail("");
        setRefResume("");
      } else {
        setRefMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setRefMessage("Network error");
    }
  };

  if (loading) {
    return <p style={{ padding: "1rem" }}>Loading applications...</p>;
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
        HR – Applications
      </h1>

      {/* --- Add Referral Form --- */}
      <div
        style={{
          marginBottom: "1.5rem",
          padding: "1rem",
          border: "1px solid #ccc",
          borderRadius: "6px",
        }}
      >
        <h3>Add Referral Applicant</h3>
        <form onSubmit={handleAddReferral} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Name"
            value={refName}
            onChange={e => setRefName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={refEmail}
            onChange={e => setRefEmail(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Resume URL (optional)"
            value={refResume}
            onChange={e => setRefResume(e.target.value)}
          />
          <button type="submit" style={{ backgroundColor: "#2563eb", color: "white", padding: "0.5rem 1rem", borderRadius: "6px" }}>
            Add Referral
          </button>
        </form>
        {refMessage && <p style={{ marginTop: "0.5rem" }}>{refMessage}</p>}
      </div>

      {/* --- Existing Resume Download Button --- */}
      <button
        onClick={downloadResumes}
        style={{
          marginBottom: "1rem",
          padding: "0.5rem 1rem",
          backgroundColor: "#2563eb",
          color: "white",
          borderRadius: "6px",
        }}
      >
        Download Selected Resumes
      </button>

      {/* --- Applications Table --- */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          backgroundColor: "white",
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f3f4f6" }}>
            <th style={{ padding: "0.75rem", width: "40px" }}>
              <input
                type="checkbox"
                onChange={e => {
                  if (e.target.checked) {
                    setSelectedApplicants(applications);
                  } else {
                    setSelectedApplicants([]);
                  }
                }}
              />
            </th>
            <th style={{ padding: "0.75rem" }}>Applicant</th>
            <th style={{ padding: "0.75rem" }}>Email</th>
            <th style={{ padding: "0.75rem" }}>Job</th>
            <th style={{ padding: "0.75rem" }}>Status</th>
            <th style={{ padding: "0.75rem" }}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {applications.map(app => (
            <tr
              key={app.id}
              style={{ borderBottom: "1px solid #e5e7eb" }}
            >
              <td style={{ padding: "0.75rem" }}>
                <input
                  type="checkbox"
                  checked={selectedApplicants.some(
                    a => a.id === app.id
                  )}
                  onChange={e => {
                    if (e.target.checked) {
                      setSelectedApplicants(prev => [...prev, app]);
                    } else {
                      setSelectedApplicants(prev =>
                        prev.filter(a => a.id !== app.id)
                      );
                    }
                  }}
                />
              </td>
              <td style={{ padding: "0.75rem" }}>
                {app.applicant.name}
              </td>
              <td style={{ padding: "0.75rem" }}>
                {app.applicant.email}
              </td>
              <td style={{ padding: "0.75rem" }}>
                {app.job.title}
              </td>
              <td style={{ padding: "0.75rem" }}>
                {app.status}
              </td>
              <td style={{ padding: "0.75rem" }}>
                <button
                  onClick={() =>
                    handleApprovalChange(app.id, "approved")
                  }
                  style={{ marginRight: "0.5rem" }}
                >
                  Approve
                </button>
                <button
                  onClick={() =>
                    handleApprovalChange(app.id, "rejected")
                  }
                >
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
