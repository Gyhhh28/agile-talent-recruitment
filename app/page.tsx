import Link from 'next/link';

export default function Home() {
  return (
    <div>
      <header className="header">
        <nav className="nav">
          <h1>Agile Talent Recruitment</h1>
        </nav>
      </header>
      <div className="container">
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
            Welcome to Talent Recruitment
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '3rem' }}>
            Manage job postings and browse opportunities
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/hr" className="btn btn-primary">
              HR Dashboard
            </Link>
            <Link href="/applicant" className="btn btn-secondary">
              View Jobs
            </Link>
            <Link href="/requisition-status" className="btn btn-secondary">
              Requisition Status
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
