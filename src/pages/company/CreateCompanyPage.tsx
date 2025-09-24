import { useState } from "react";
import { useAuth } from "react-oidc-context";

export default function CreateCompanyPage() {
  const auth = useAuth();
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = await auth.user?.id_token;
    const res = await fetch("http://localhost:8080/api/companies", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name, logoUrl })
    });
    if (!res.ok) {
      const txt = await res.text();
      setMsg(`Lỗi: ${res.status} ${txt}`);
      return;
    }
    const data = await res.json();
    setMsg(`Tạo thành công! ID: ${data.id}`);
  }

  return (
    <div className="container" style={{maxWidth: 560}}>
      <h3>Tạo công ty</h3>
      <form onSubmit={handleSubmit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Tên công ty *</label>
          <input className="form-control" value={name}
            onChange={(e)=>setName(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Logo URL</label>
          <input className="form-control" value={logoUrl}
            onChange={(e)=>setLogoUrl(e.target.value)} />
        </div>
        <button className="btn btn-primary" type="submit">Tạo</button>
      </form>
      {msg && <div className="alert alert-info mt-3">{msg}</div>}
    </div>
  );
}
