// src/pages/company/EditCompanyPage.tsx
import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useParams, Link } from "react-router-dom";

type Company = { id: string; name: string; logoUrl?: string };

export default function EditCompanyPage() {
  const { id } = useParams<{ id: string }>();
  const auth = useAuth();
  const base = import.meta.env.VITE_API_BASE || "http://localhost:8080";

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  function getAuthHeaders(extra?: Record<string, string>): HeadersInit {
    const idToken = auth.user?.id_token;
    return { ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}), ...(extra ?? {}) };
  }

  async function load() {
    if (!id) { setMsg("Thiếu ID công ty"); setLoading(false); return; }
    setLoading(true);
    setMsg(null);
    try {
      const url = new URL(`/api/companies/${id}`, base).toString(); // ✅ đúng URL
      const res = await fetch(url, { headers: getAuthHeaders() });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Lỗi tải dữ liệu: ${res.status} ${txt}`);
        return;
      }
      const data: Company = await res.json();
      setName(data.name ?? "");
      setLogoUrl(data.logoUrl ?? "");
    } catch (e: any) {
      setMsg(`Lỗi: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (auth.isLoading) return;
    if (!auth.isAuthenticated || !auth.user?.id_token) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.isAuthenticated, auth.user?.id_token, id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) { setMsg("Thiếu ID công ty"); return; }
    try {
      const url = new URL(`/api/companies/${id}`, base).toString(); // ✅ đúng URL
      const res = await fetch(url, {
        method: "PUT",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: name.trim(), logoUrl }),
      });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Cập nhật thất bại: ${res.status} ${txt}`);
        return;
      }
      const data: Company = await res.json();
      setMsg(`Đã cập nhật: ${data.name}`);
    } catch (e: any) {
      setMsg(`Lỗi: ${e.message}`);
    }
  }

  // Guards UI
  if (auth.isLoading) return <div className="container">Đang kiểm tra phiên đăng nhập...</div>;
  if (!auth.isAuthenticated || !auth.user?.id_token) {
    return (
      <div className="container">
        <p>Bạn chưa đăng nhập.</p>
        <button className="btn btn-primary" onClick={() => auth.signinRedirect?.()}>Đăng nhập</button>
      </div>
    );
  }
  if (!id) return <div className="container">Không tìm thấy ID công ty.</div>;

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="d-flex align-items-center justify-content-between">
        <h3>Sửa công ty</h3>
        <Link to="/companies" className="btn btn-link">← Quay lại danh sách</Link>
      </div>

      {loading ? (
        <div>Đang tải...</div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3">
          <div className="mb-3">
            <label className="form-label">Tên công ty *</label>
            <input
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Logo URL</label>
            <input
              className="form-control"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" type="submit">Lưu</button>
        </form>
      )}

      {msg && <div className="alert alert-info mt-3">{msg}</div>}
    </div>
  );
}
