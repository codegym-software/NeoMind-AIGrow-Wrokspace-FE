import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { Link } from "react-router-dom";

type Company = { id: string; name: string; logoUrl?: string };
type PageResp<T> = { content: T[]; totalPages: number; totalElements: number; number: number; size: number };

export default function CompanyListPage() {
  const auth = useAuth();
  const base = import.meta.env.VITE_API_BASE || "http://localhost:8080";

  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Company[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function getAuthHeaders(extra?: Record<string, string>): HeadersInit {
    const idToken = auth.user?.id_token;
    return { ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}), ...(extra ?? {}) };
  }

  async function loadList(currentPage = page) {
    setLoading(true);
    setMsg(null);
    try {
      const url = new URL("/api/companies", base);
      if (q.trim()) url.searchParams.set("q", q.trim());
      url.searchParams.set("page", String(currentPage));
      url.searchParams.set("size", String(size));
      const res = await fetch(url.toString(), { headers: getAuthHeaders() });
      if (!res.ok) { setMsg(`Lỗi tải: ${res.status} ${await res.text()}`); return; }
      const data: PageResp<Company> = await res.json();
      setRows(data.content ?? []);
      setTotalPages(data.totalPages ?? 0);
    } catch (e:any) {
      setMsg(`Lỗi: ${e.message}`);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    if (auth.isLoading) return;
    if (!auth.isAuthenticated || !auth.user?.id_token) return;
    loadList(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.isAuthenticated, auth.user?.id_token]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(0);
    await loadList(0);
  }

  async function handleDelete(id: string) {
    if (!confirm("Xóa công ty này?")) return;
    try {
      const url = new URL(`/api/companies/${id}`, base).toString();
      const res = await fetch(url, { method: "DELETE", headers: getAuthHeaders() });
      if (!res.ok) { setMsg(`Xóa thất bại: ${res.status} ${await res.text()}`); return; }
      setMsg("Đã xóa!");
      setPage(0);
      await loadList(0);
    } catch (e:any) { setMsg(`Lỗi: ${e.message}`); }
  }

  if (auth.isLoading) return <div className="container">Đang kiểm tra phiên đăng nhập...</div>;
  if (!auth.isAuthenticated || !auth.user?.id_token) {
    return (
      <div className="container">
        <p>Bạn chưa đăng nhập.</p>
        <button className="btn btn-primary" onClick={() => auth.signinRedirect?.()}>Đăng nhập</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h3>Quản lý công ty</h3>

      <form className="row g-2 mt-2" onSubmit={handleSearch}>
        <div className="col">
          <input className="form-control" placeholder="Tìm kiếm theo tên công ty..."
                 value={q} onChange={(e)=>setQ(e.target.value)} />
        </div>
        <div className="col-auto">
          <button className="btn btn-primary" type="submit">Search</button>
        </div>
        <div className="col-auto">
          {/* 👉 chuyển sang trang tạo mới */}
          <Link className="btn btn-success" to="/companies/new">+ Tạo mới công ty</Link>
        </div>
      </form>

      {msg && <div className="alert alert-info mt-3">{msg}</div>}

      <div className="table-responsive mt-3">
        <table className="table table-striped align-middle">
          <thead>
          <tr>
            <th>ID</th>
            <th>Tên công ty</th>
            <th>Logo</th>
            <th style={{width:160}}>Hành động</th>
          </tr>
          </thead>
          <tbody>
          {rows.map(c => (
            <tr key={c.id}>
              <td style={{fontFamily:"monospace"}}>{c.id}</td>
              <td>{c.name}</td>
              <td>{c.logoUrl ? <img src={c.logoUrl} alt="" style={{height:24}}/> : "-"}</td>
              <td>
                <div className="btn-group">
                  <Link className="btn btn-sm btn-outline-primary" to={`/companies/${c.id}/edit`}>Sửa</Link>
                  <button className="btn btn-sm btn-outline-danger" onClick={()=>handleDelete(c.id)}>Xóa</button>
                </div>
              </td>
            </tr>
          ))}
          {!loading && rows.length === 0 && (
            <tr><td colSpan={4} className="text-center text-muted">Không có dữ liệu</td></tr>
          )}
          </tbody>
        </table>
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-outline-secondary btn-sm" disabled={page<=0} onClick={()=>setPage(p=>p-1)}>‹ Prev</button>
        <span className="align-self-center small">Page {page+1}/{Math.max(totalPages,1)}</span>
        <button className="btn btn-outline-secondary btn-sm" disabled={page+1>=totalPages} onClick={()=>setPage(p=>p+1)}>Next ›</button>
      </div>
    </div>
  );
}
