import Link from "next/link";
import AdminSubmissions from "./AdminSubmissions";


export default function AdminDashboard() {
  return (
    <main className="admin-dashboard">
      <div className="admin-heading">
        <p className="subtitle">CHRISTMAS MEMORIES</p>
        <h1>Photo Dashboard</h1>
        <p>View and manage submitted reflection photos.</p>
        <Link href="/">← Back to Website</Link>
      </div>

      <section>
        <AdminSubmissions />
      </section>
    </main>
  );
}
