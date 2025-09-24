// src/pages/company/CompanyListPage.tsx
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { Link } from "react-router-dom";

type Company = { id: string; name: string; logoUrl?: string; archivedAt?: string };
type PageResp<T> = {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
};

export default function CompanyListPage() {
  const auth = useAuth();
  const base = import.meta.env.VITE_API_BASE || "http://localhost:8080";

  // search/list state
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Company[]>([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // modal create state
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLogo, setNewLogo] = useState("");

  /** Chỉ thêm Authorization khi có id_token */
  function getAuthHeaders(extra?: Record<string, string>): HeadersInit {
    const idToken = auth.user?.id_token;
    return {
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      ...(extra ?? {}),
    };
  }

  /** Load danh sách (có guard ở useEffect để chỉ gọi khi đã có token) */
  async function loadList(currentPage = page) {
    setLoading(true);
    setMsg(null);
    try {
      const url = new URL("/api/companies", base);
      if (q.trim()) url.searchParams.set("q", q.trim());
      url.searchParams.set("page", String(currentPage));
      url.searchParams.set("size", String(size));

      const res = await fetch(url.toString(), { headers: getAuthHeaders() });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Lỗi tải: ${res.status} ${txt}`);
        return;
      }
      const data: PageResp<Company> = await res.json();
      setRows(data.content ?? []);
      setTotalPages(data.totalPages ?? 0);
    } catch (e: any) {
      setMsg(`Lỗi: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  /** Gọi load chỉ khi auth xong và có token */
  useEffect(() => {
    if (auth.isLoading) return;                                // chờ thư viện auth
    if (!auth.isAuthenticated || !auth.user?.id_token) return; // chưa có token thì thôi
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
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Xóa thất bại: ${res.status} ${txt}`);
        return;
      }
      setMsg("Đã xóa!");
      setPage(0);
      await loadList(0);
    } catch (e: any) {
      setMsg(`Lỗi: ${e.message}`);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) { setMsg("Tên công ty bắt buộc"); return; }
    try {
      const url = new URL("/api/companies", base).toString();
      const res = await fetch(url, {
        method: "POST",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: newName.trim(), logoUrl: newLogo || undefined }),
      });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Tạo thất bại: ${res.status} ${txt}`);
        return;
      }
      setShowCreate(false);
      setNewName(""); setNewLogo("");
      setMsg("Tạo thành công!");
      setPage(0);
      await loadList(0);
    } catch (e: any) {
      setMsg(`Lỗi: ${e.message}`);
    }
  }

  /** UI guard theo trạng thái đăng nhập */
  if (auth.isLoading) return <div className="container">Đang kiểm tra phiên đăng nhập...</div>;

  if (!auth.isAuthenticated || !auth.user?.id_token) {
    return (
      <div className="container">
        <p>Bạn chưa đăng nhập.</p>
        <button className="btn btn-primary" onClick={() => auth.signinRedirect?.()}>
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="container">
      <h3>Quản lý công ty</h3>

      <form className="row g-2 mt-2" onSubmit={handleSearch}>
        <div className="col">
          <input
            className="form-control"
            placeholder="Tìm kiếm theo tên công ty..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="col-auto">
          <button className="btn btn-primary" type="submit">Search</button>
        </div>
        <div className="col-auto">
          <button className="btn btn-success" type="button" onClick={() => setShowCreate(true)}>
            + Tạo mới công ty
          </button>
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
              <th style={{ width: 160 }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td style={{ fontFamily: "monospace" }}>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.logoUrl ? <img src={c.logoUrl} alt="" style={{ height: 24 }} /> : "-"}</td>
                <td>
                  <div className="btn-group">
                    <Link className="btn btn-sm btn-outline-primary" to={`/companies/${c.id}/edit`}>Sửa</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.id)}>Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center text-muted">Không có dữ liệu</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex gap-2">
        <button
          className="btn btn-outline-secondary btn-sm"
          disabled={page <= 0}
          onClick={() => setPage((p) => p - 1)}
        >
          ‹ Prev
        </button>
        <span className="align-self-center small">Page {page + 1}/{Math.max(totalPages, 1)}</span>
        <button
          className="btn btn-outline-secondary btn-sm"
          disabled={page + 1 >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next ›
        </button>
      </div>

      {/* Modal tạo mới */}
      {showCreate && (
        <div className="modal d-block" tabIndex={-1} role="dialog" style={{ background: "rgba(0,0,0,.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <form onSubmit={handleCreate}>
                <div className="modal-header">
                  <h5 className="modal-title">Tạo mới công ty</h5>
                  <button type="button" className="btn-close" onClick={() => setShowCreate(false)}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Tên công ty *</label>
                    <input className="form-control" value={newName} onChange={(e) => setNewName(e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Logo URL</label>
                    <input className="form-control" value={newLogo} onChange={(e) => setNewLogo(e.target.value)} />
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" type="button" onClick={() => setShowCreate(false)}>Hủy</button>
                  <button className="btn btn-primary" type="submit">Tạo</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
