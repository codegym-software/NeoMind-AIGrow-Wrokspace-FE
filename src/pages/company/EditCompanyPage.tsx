import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useParams, Link } from "react-router-dom";
import { uploadImageTo } from "../../lib/uploader";

type Company = { id: string; name: string; logoUrl?: string };

export default function EditCompanyPage() {
  const { id } = useParams<{ id: string }>();
  const auth = useAuth();
  const base = import.meta.env.VITE_API_BASE as string;

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [initialLogoUrl, setInitialLogoUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  function getAuthHeaders(extra?: Record<string, string>): HeadersInit {
    const idToken = auth.user?.id_token;
    return { ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}), ...(extra ?? {}) };
  }

  async function load() {
    if (!id) { setMsg("Thiếu ID công ty"); setLoading(false); return; }
    setLoading(true);
    setMsg(null);
    try {
      const url = new URL(`/api/companies/${id}`, base).toString();
      const res = await fetch(url, { headers: getAuthHeaders() });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Lỗi tải dữ liệu: ${res.status} ${txt}`);
        return;
      }
      const data: Company = await res.json();
      setName(data.name ?? "");
      setLogoUrl(data.logoUrl ?? "");
      setInitialLogoUrl(data.logoUrl ?? "");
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

  async function handleUploadLogo() {
    if (!file) { setMsg("Chưa chọn ảnh"); return; }
    const idToken = auth.user?.id_token;
    if (!idToken) { setMsg("Bạn chưa đăng nhập!"); return; }
    try {
      setUploading(true);
      const r = await uploadImageTo("company-logo", file, idToken, base);
      setLogoUrl(base + r.url);                 
      setMsg("Upload logo thành công!");
    } catch (e: any) {
      setMsg(e.message || "Upload thất bại");
    } finally {
      setUploading(false);
    }
  }

  function handleRevertLogo() {
    setLogoUrl(initialLogoUrl || "");
    setFile(null);
    setMsg("Đã khôi phục logo ban đầu (chưa lưu).");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) { setMsg("Thiếu ID công ty"); return; }
    if (!name.trim()) { setMsg("Tên công ty bắt buộc"); return; }

    try {
      setSaving(true);
      const url = new URL(`/api/companies/${id}`, base).toString();
      const res = await fetch(url, {
        method: "PUT",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ name: name.trim(), logoUrl: logoUrl || undefined }),
      });
      if (!res.ok) {
        const txt = await res.text();
        setMsg(`Cập nhật thất bại: ${res.status} ${txt}`);
        return;
      }
      const data: Company = await res.json();
      setInitialLogoUrl(data.logoUrl ?? "");
      setMsg(`Đã cập nhật: ${data.name}`);
    } catch (e: any) {
      setMsg(e.message || "Có lỗi xảy ra");
    } finally {
      setSaving(false);
    }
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
        <>
          {/* Khu vực đổi logo */}
          <div className="card mt-3">
            <div className="card-body">
              <h6 className="card-title">Logo công ty</h6>

              <div className="row g-3 align-items-center">
                <div className="col-auto">
                  <div className="text-muted small">Hiện tại</div>
                  <div style={{ width: 72, height: 72, border: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6 }}>
                    {initialLogoUrl ? <img src={initialLogoUrl} alt="current" style={{ maxWidth: "100%", maxHeight: "100%" }} /> : <span className="text-muted">No logo</span>}
                  </div>
                </div>

                <div className="col-auto">
                  <div className="text-muted small">Mới (sau upload)</div>
                  <div style={{ width: 72, height: 72, border: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6 }}>
                    {logoUrl ? <img src={logoUrl} alt="new" style={{ maxWidth: "100%", maxHeight: "100%" }} /> : <span className="text-muted">—</span>}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <input
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                <div className="d-flex gap-2 mt-2">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    type="button"
                    onClick={handleUploadLogo}
                    disabled={!file || uploading}
                  >
                    {uploading ? "Đang upload..." : "Upload ảnh mới"}
                  </button>
                  <button
                    className="btn btn-outline-dark btn-sm"
                    type="button"
                    onClick={handleRevertLogo}
                    disabled={logoUrl === initialLogoUrl}
                  >
                    Hoàn tác logo
                  </button>
                </div>
                <div className="mt-2">
                  <label className="form-label">Logo URL</label>
                  <input
                    className="form-control"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="/files/company-logos/xxx.png"
                  />
                  <small className="text-muted">Thay đổi URL nếu cần. Bấm “Lưu” để áp dụng.</small>
                </div>
              </div>
            </div>
          </div>

          {/* Form thông tin chung */}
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

            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </form>
        </>
      )}

      {msg && <div className="alert alert-info mt-3">{msg}</div>}
    </div>
  );
}
