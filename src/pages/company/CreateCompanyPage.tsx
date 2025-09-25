import { useState } from "react";
import { useAuth } from "react-oidc-context";
import { Link, useNavigate } from "react-router-dom";
import { uploadImageTo } from "../../lib/uploader";

export default function CreateCompanyPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const base = import.meta.env.VITE_API_BASE as string;

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  function getAuthHeaders(extra?: Record<string, string>): HeadersInit {
    const idToken = auth.user?.id_token;
    return { ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}), ...(extra ?? {}) };
  }

  async function handleUploadLogo() {
    if (!file) { setMsg("Chưa chọn ảnh"); return; }
    const idToken = auth.user?.id_token;
    if (!idToken) { setMsg("Bạn chưa đăng nhập!"); return; }
    try {
      setUploading(true);
      const r = await uploadImageTo("company-logo", file, idToken, base);
      setLogoUrl(base + r.url);
      setMsg("Upload logo thành công!");
    } catch (e:any) {
      setMsg(e.message || "Upload thất bại");
    } finally { setUploading(false); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const idToken = auth.user?.id_token;
    if (!idToken) { setMsg("Bạn chưa đăng nhập!"); return; }
    if (!name.trim()) { setMsg("Tên công ty bắt buộc"); return; }

    try {
      setLoading(true);
      const url = new URL("/api/companies", base).toString();
      const res = await fetch(url, {
        method: "POST",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: name.trim(), logoUrl: logoUrl || undefined }),
      });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Lỗi: ${res.status} ${txt}`);
        return;
      }
      setMsg("Tạo thành công!");
      // về lại danh sách
      navigate("/companies");
    } catch (e:any) {
      setMsg(e.message || "Có lỗi xảy ra");
    } finally { setLoading(false); }
  }

  if (auth.isLoading) return <div className="container">Đang kiểm tra phiên đăng nhập...</div>;
  if (!auth.isAuthenticated || !auth.user?.id_token) {
    return (
      <div className="container" style={{ maxWidth: 560 }}>
        <p>Bạn chưa đăng nhập.</p>
        <button className="btn btn-primary" onClick={() => auth.signinRedirect?.()}>Đăng nhập</button>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="d-flex align-items-center justify-content-between">
        <h3>Tạo công ty</h3>
        <Link to="/companies" className="btn btn-link">← Quay lại danh sách</Link>
      </div>

      {/* Upload logo */}
      <div className="card mt-3">
        <div className="card-body">
          <h6 className="card-title">Logo công ty (tùy chọn)</h6>
          <div className="mb-3">
            <input type="file" accept="image/*" className="form-control"
                   onChange={(e)=> setFile(e.target.files?.[0] ?? null)} />
            <div className="d-flex align-items-center gap-2 mt-2">
              <button className="btn btn-outline-secondary btn-sm" type="button"
                      onClick={handleUploadLogo} disabled={!file || uploading}>
                {uploading ? "Đang upload..." : "Upload ảnh"}
              </button>
              {logoUrl && <img src={logoUrl} alt="logo" style={{height:36}} />}
            </div>
          </div>
          <div className="mb-0">
            <label className="form-label">Logo URL (tự điền sau upload, có thể sửa tay)</label>
            <input className="form-control" value={logoUrl}
                   onChange={(e)=>setLogoUrl(e.target.value)}
                   placeholder="/files/company-logos/xxx.png" />
          </div>
        </div>
      </div>

      {/* Form tạo mới */}
      <form onSubmit={handleSubmit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Tên công ty *</label>
          <input className="form-control" value={name}
                 onChange={(e)=>setName(e.target.value)} required />
        </div>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Đang tạo..." : "Tạo"}
        </button>
      </form>

      {msg && <div className="alert alert-info mt-3">{msg}</div>}
    </div>
  );
}
