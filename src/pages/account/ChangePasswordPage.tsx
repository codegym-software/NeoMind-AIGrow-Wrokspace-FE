import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "react-oidc-context";

function ChangePasswordPage() {
  const auth = useAuth(); // Lấy auth context để truy cập token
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
      // Gọi AWS Cognito ChangePassword API
      const cognitoRegion = "us-east-1"; // Thay thế bằng region của bạn
      const url = `https://cognito-idp.${cognitoRegion}.amazonaws.com/`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "X-Amz-Target": "AWSCognitoIdentityProviderService.ChangePassword",
          "Content-Type": "application/x-amz-json-1.1",
          "Authorization": `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          "PreviousPassword": currentPassword,
          "ProposedPassword": newPassword,
          "AccessToken": accessToken,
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
    <div style={{ 
      maxWidth: 500, 
      margin: "0 auto", 
      padding: "20px",
      fontFamily: "Arial, sans-serif"
    }}>
      <h2 style={{ 
        textAlign: "center", 
        marginBottom: "30px",
        color: "#333"
      }}>Đổi mật khẩu</h2>
      
      <form onSubmit={onSubmit} style={{ 
        background: "#f9f9f9", 
        padding: "30px", 
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
      }}>
        <div style={{ marginBottom: "20px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "8px", 
            fontWeight: "bold",
            color: "#555"
          }}>Mật khẩu hiện tại</label>
          <div style={{ position: "relative" }}>
            <input 
              type={showPassword.current ? "text" : "password"}
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 40px 12px 12px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                fontSize: "16px",
                boxSizing: "border-box"
              }}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                color: "#666"
              }}
            >
              {showPassword.current ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "8px", 
            fontWeight: "bold",
            color: "#555"
          }}>Mật khẩu mới</label>
          <div style={{ position: "relative" }}>
            <input 
              type={showPassword.new ? "text" : "password"}
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 40px 12px 12px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                fontSize: "16px",
                boxSizing: "border-box"
              }}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                color: "#666"
              }}
            >
              {showPassword.new ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
          
          {/* Password strength indicator */}
          {newPassword && (
            <div style={{ marginTop: "8px" }}>
              <div style={{ 
                display: "flex", 
                gap: "4px", 
                marginBottom: "4px" 
              }}>
                {[1, 2, 3].map((level) => (
                  <div
                    key={level}
                    style={{
                      height: "4px",
                      flex: 1,
                      backgroundColor: level <= passwordStrength.strength 
                        ? passwordStrength.strength === 1 ? "#ff6b6b" 
                        : passwordStrength.strength === 2 ? "#ffa726" 
                        : "#4caf50"
                        : "#e0e0e0",
                      borderRadius: "2px"
                    }}
                  />
                ))}
              </div>
              <span style={{ 
                fontSize: "12px", 
                color: passwordStrength.strength === 3 ? "#4caf50" : "#ff6b6b" 
              }}>
                {passwordStrength.text}
              </span>
            </div>
          )}
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "8px", 
            fontWeight: "bold",
            color: "#555"
          }}>Nhập lại mật khẩu mới</label>
          <div style={{ position: "relative" }}>
            <input 
              type={showPassword.confirm ? "text" : "password"}
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 40px 12px 12px",
                border: confirmPassword && newPassword !== confirmPassword 
                  ? "1px solid #ff6b6b" 
                  : "1px solid #ddd",
                borderRadius: "6px",
                fontSize: "16px",
                boxSizing: "border-box"
              }}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                color: "#666"
              }}
            >
              {showPassword.confirm ? "👁️" : "👁️‍🗨️"}
            </button>
          </div>
          {confirmPassword && newPassword !== confirmPassword && (
            <div style={{ 
              color: "#ff6b6b", 
              fontSize: "12px", 
              marginTop: "4px" 
            }}>
              Mật khẩu xác nhận không khớp
            </div>
          )}
        </div>

        <button 
          className="nav-button" 
          type="submit"
          disabled={isLoading}
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "16px",
            opacity: isLoading ? 0.7 : 1,
            cursor: isLoading ? "not-allowed" : "pointer"
          }}
        >
          {isLoading ? "Đang xử lý..." : "Lưu mật khẩu"}
        </button>
      </form>

      {error && (
        <div style={{ 
          marginTop: "20px", 
          padding: "12px", 
          backgroundColor: "#ffebee", 
          color: "#c62828", 
          borderRadius: "6px",
          border: "1px solid #ffcdd2"
        }}>
          {error}
        </div>
      )}
      
      {message && (
        <div style={{ 
          marginTop: "20px", 
          padding: "12px", 
          backgroundColor: "#e8f5e8", 
          color: "#2e7d32", 
          borderRadius: "6px",
          border: "1px solid #c8e6c9"
        }}>
          {message}
        </div>
      )}
      
      <div style={{ 
        marginTop: "20px", 
        textAlign: "center" 
      }}>
        <Link 
          to="/account" 
          style={{ 
            color: "#1976d2", 
            textDecoration: "none",
            fontSize: "14px"
          }}
        >
          ← Quay lại trang tài khoản
        </Link>
      </div>
    </div>
  );
}

export default ChangePasswordPage;