# NBA Intelligence V1
Website cá nhân. Không cần Supabase. Không bật billing Gemini nếu muốn chỉ dùng Free Tier. ESPN là endpoint không chính thức, không bảo đảm uptime/điều khoản sử dụng; kiểm tra trước khi public.

## Deploy
1. Giải nén, mở terminal tại thư mục có package.json.
2. Tạo repository GitHub trống, chạy git init, git add ., git commit -m "NBA Intelligence V1", git branch -M main, git remote add origin URL_REPO, git push -u origin main.
3. Vercel New Project, import repo. Framework preset Other, không cần build command, output directory mặc định (không chọn public). Thêm Environment Variables GEMINI_API_KEY, GEMINI_MODEL (gemini-3.1-flash-lite nếu còn free), AI_ACCESS_CODE (mã bí mật riêng), deploy.
4. Mở URL Vercel. Dùng ngày giờ Việt Nam. Mã truy cập AI không phải API key. Không chia sẻ mã để tránh người khác dùng quota.

Local: npx vercel dev (cần tài khoản Vercel), tạo .env.local theo .env.example hoặc cấu hình project trên Vercel.

V1: Lịch theo ngày, chi tiết trận, B2B theo lịch ET, lịch sử 10 trận đã hoàn thành trong mùa hiện tại, điểm số, box score từng trận, chấn thương ESPN, AI theo yêu cầu. B2B dựa trên lịch ngày trước (có thể chưa diễn ra); ngày nghỉ dựa trên trận đã kết thúc. H2H chỉ trong 10 trận gần đây của mỗi đội. Không tự động đối chiếu PDF NBA Official. ESPN có thể thiếu dữ liệu. Không phải hệ thống dự báo kết quả. Chưa kiểm thử live ESPN/Gemini hoặc deploy thực tế.
