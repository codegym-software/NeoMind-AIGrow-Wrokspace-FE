import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "react-oidc-context";
import "../../assets/css/ChangePasswordPage.css";


function ChangePasswordPage() {
  const auth = useAuth(); 
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setIsLoading(true);

    if (!currentPassword) {
      setError("Vui lòng nhập mật khẩu hiện tại");
      setIsLoading(false);
      return;
    }

    // Yêu cầu: >=8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!strongPasswordRegex.test(newPassword)) {
      setError("Mật khẩu mới phải ≥8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt");
      setIsLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      setIsLoading(false);
      return;
    }

    // Lấy access token từ OIDC context
    const accessToken = auth.user?.access_token;
    if (!accessToken) {
      setError("Bạn chưa đăng nhập. Vui lòng đăng nhập lại.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/account/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.user?.id_token}`, 
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          accessToken: auth.user?.access_token, 
        }),
      });

      if (response.ok) {
        setMessage("Đổi mật khẩu thành công!");
        // Xóa các trường input sau khi thành công
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const errorData = await response.json();
        console.error("Cognito API Error:", errorData);
        
        // Xử lý lỗi từ AWS Cognito
        const errorType = errorData.__type || errorData.type || "";
        const errorMessage = errorType.split("#").pop() || errorType;
        
        if (errorMessage === "NotAuthorizedException") {
          setError("Mật khẩu hiện tại không đúng.");
        } else if (errorMessage === "InvalidPasswordException") {
          setError("Mật khẩu mới không đáp ứng yêu cầu bảo mật.");
        } else if (errorMessage === "InvalidParameterException") {
          setError("Thông tin đầu vào không hợp lệ.");
        } else if (errorMessage === "LimitExceededException") {
          setError("Quá nhiều lần thử. Vui lòng thử lại sau.");
        } else if (errorMessage === "UserNotFoundException") {
          setError("Không tìm thấy người dùng. Vui lòng đăng nhập lại.");
        } else if (errorMessage === "PasswordResetRequiredException") {
          setError("Bạn cần đặt lại mật khẩu trước khi có thể đổi mật khẩu.");
        } else {
          setError(`Đổi mật khẩu thất bại. Lỗi: ${errorMessage}`);
        }
      }
    } catch (error: unknown) {
      console.error("Network error:", error);
      setError("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  // Validation functions
  const validatePassword = (password: string) => {
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return strongPasswordRegex.test(password);
  };

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, text: "" };
    if (password.length < 8) return { strength: 1, text: "Quá ngắn" };
    if (!validatePassword(password)) return { strength: 2, text: "Yếu" };
    return { strength: 3, text: "Mạnh" };
  };

  const passwordStrength = getPasswordStrength(newPassword);

  return (
    <div className="change-password-container">
      <h2 className="change-password-title">Đổi mật khẩu</h2>
      <form onSubmit={onSubmit} className="change-password-form">
        <div className="form-group">
          <label className="form-label">Mật khẩu hiện tại</label>
          <div className="input-wrapper">
            <input 
              type={showPassword.current ? "text" : "password"}
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="form-input"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
              className="show-password-btn"
            >
              {showPassword.current ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Mật khẩu mới</label>
          <div className="input-wrapper">
            <input 
              type={showPassword.new ? "text" : "password"}
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)}
              className="form-input"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
              className="show-password-btn"
            >
              {showPassword.new ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
          {newPassword && (
            <div className="password-strength-wrapper">
              <div className="password-strength-bar">
                {[1, 2, 3].map((level) => (
                  <div
                    key={level}
                    className={`strength-block strength-${passwordStrength.strength} ${level <= passwordStrength.strength ? "active" : ""}`}
                  />
                ))}
              </div>
              <span className={`strength-text strength-${passwordStrength.strength}`}>
                {passwordStrength.text}
              </span>
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Nhập lại mật khẩu mới</label>
          <div className="input-wrapper">
            <input 
              type={showPassword.confirm ? "text" : "password"}
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`form-input${confirmPassword && newPassword !== confirmPassword ? " input-error" : ""}`}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
              className="show-password-btn"
            >
              {showPassword.confirm ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
          {confirmPassword && newPassword !== confirmPassword && (
            <div className="error-text">
              Mật khẩu xác nhận không khớp
            </div>
          )}
        </div>

        <button 
          className="nav-button submit-btn"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Đang xử lý..." : "Lưu mật khẩu"}
        </button>
      </form>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      
      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}
      
      <div className="back-link-wrapper">
        <Link 
          to="/account" 
          className="back-link"
        >
          ← Quay lại trang tài khoản
        </Link>
      </div>
    </div>
  );
}

export default ChangePasswordPage;