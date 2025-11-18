# Hướng dẫn cấu hình AWS Cognito cho Development

## Thông tin hiện tại

- **User Pool Region**: `ap-southeast-2` (Sydney)
- **User Pool ID**: `ap-southeast-2tespims7c`
- **Client ID**: `1eg6hhsgee31ha8hh6lg2kjn9p`
- **Authority**: `https://ap-southeast-2tespims7c.auth.ap-southeast-2.amazoncognito.com`

## Vấn đề hiện tại

❌ Lỗi CORS khi truy cập Cognito từ `http://localhost:3000`

## Giải pháp

### Cách 1: Cấu hình AWS Cognito User Pool (Khuyến nghị)

1. **Đăng nhập AWS Console**
   - Truy cập: https://console.aws.amazon.com
   - Chọn region: `ap-southeast-2` (Sydney)

2. **Truy cập Cognito**
   - Vào **Services** > **Cognito**
   - Chọn User Pool: `ap-southeast-2tespims7c`

3. **Cấu hình App Client**
   - Vào tab **App integration**
   - Tìm và click vào App client: `1eg6hhsgee31ha8hh6lg2kjn9p`
   - Hoặc click **Edit** trong danh sách App clients

4. **Cập nhật Hosted UI settings**
   
   **Allowed callback URLs:**
   ```
   http://localhost:3000
   ```
   
   **Allowed sign-out URLs:**
   ```
   http://localhost:3000/logout
   http://localhost:3000
   ```
   
   **Allowed OAuth scopes**: Chọn tất cả:
   - ✅ openid
   - ✅ email  
   - ✅ phone
   - ✅ profile
   - ✅ aws.cognito.signin.user.admin

   **Allowed OAuth flows**: Chọn:
   - ✅ Authorization code grant
   - ✅ Implicit grant

5. **Lưu thay đổi**
   - Click **Save changes**

6. **Kiểm tra lại**
   - Refresh trang `http://localhost:3000`
   - Lỗi CORS sẽ biến mất

### Cách 2: Sử dụng Chrome với CORS disabled (Quick fix cho dev)

Tạo file `start-chrome-no-cors.bat` trong thư mục project:

```batch
@echo off
echo Starting Chrome without CORS for development...
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir="C:\ChromeDev" --disable-web-security --disable-features=SiteIsolation
pause
```

**Chạy file này** và truy cập `http://localhost:3000`

⚠️ **Lưu ý**: Chỉ dùng cho development, không an toàn cho production!

## Kiểm tra cấu hình

Sau khi cấu hình xong, mở browser console và kiểm tra:
- ✅ Không có lỗi CORS
- ✅ Có thể click "Đăng nhập" 
- ✅ Redirect đến Cognito Login page
- ✅ Login thành công và redirect lại localhost:3000

## Tài liệu tham khảo

- AWS Cognito Docs: https://docs.aws.amazon.com/cognito/
- OIDC Configuration: https://cognito-idp.ap-southeast-2.amazonaws.com/ap-southeast-2tespims7c/.well-known/openid-configuration









