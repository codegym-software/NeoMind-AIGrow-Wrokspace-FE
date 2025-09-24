import { useAuth } from "react-oidc-context";
import { Link, useNavigate } from "react-router-dom";

function AccountPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  console.log(auth.user)
  const profile = auth.user?.profile as Record<string, unknown> | undefined;
  const email = profile?.email as string | undefined;
  const givenName = profile?.given_name as string | undefined;
  const familyName = profile?.family_name as string | undefined;
  const preferredUsername = profile?.preferred_username as string | undefined;
  const name = (
    (profile?.name as string | undefined) ||
    (givenName || familyName
      ? [givenName, familyName].filter(Boolean).join(" ")
      : undefined) ||
    preferredUsername ||
    email
  );
  const gender = profile?.gender as string | undefined;

  return (
    <div>
      <h2>Thông tin tài khoản</h2>
      <div>
        <div><strong>Email:</strong> {email || "-"}</div>
        <div><strong>Tên:</strong> {name || "-"}</div>
        <div><strong>Giới tính:</strong> {gender || "-"}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <button className="nav-button" onClick={() => navigate("/account/change-password")}>Đổi mật khẩu</button>
        <Link to="/">Về Trang chủ</Link>
      </div>
    </div>
  );
}

export default AccountPage;

