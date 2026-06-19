# ĐỀ CƯƠNG CHI TIẾT BÁO CÁO CÁC CHƯƠNG MÔN KIẾN TRÚC VÀ THIẾT KẾ PHẦN MỀM

Dưới đây là khung cấu trúc báo cáo 5 chương đã được điều chỉnh hợp lý, kèm theo nội dung chi tiết được soạn thảo dựa trên cấu trúc thực tế của dự án.

---

## CHƯƠNG 1: TỔNG QUAN VỀ ĐỀ TÀI

### 1.1. Lý do chọn đề tài
(Nội dung do sinh viên tự viết - Nêu thực trạng quản lý đào tạo tín chỉ, đăng ký môn học và nhập điểm ở các trường Đại học hiện nay).

### 1.2. Mục tiêu nghiên cứu
(Nội dung do sinh viên tự viết - Mục tiêu xây dựng một hệ thống mềm dẻo, áp dụng kiến trúc chuẩn và các design patterns để tối ưu hóa nghiệp vụ).

### 1.3. Phạm vi đề tài
Đề tài tập trung nghiên cứu, thiết kế và triển khai phân hệ Quản lý đăng ký học phần và Điểm học tập trong hệ thống đào tạo tín chỉ, giới hạn cụ thể như sau:
- Về mặt chức năng: Tập trung phát triển các nghiệp vụ cốt lõi gồm: đăng ký lớp học phần, kiểm soát các điều kiện ràng buộc trong đào tạo tín chỉ (như môn học tiên quyết, số tín chỉ tối đa, trùng lịch học), nhập điểm số và tự động quy đổi thang điểm.
- Về đối tượng sử dụng: Hệ thống tập trung giải quyết các tác vụ tương tác trực tiếp của 3 nhóm người dùng gồm: Quản trị viên (Giáo vụ), Sinh viên và Giảng viên.
- Về dữ liệu quản lý: Lưu trữ và quản lý thông tin học tập, thông tin lớp học phần phát sinh trong phạm vi các học kỳ thuộc năm học hiện hành.
- Các nội dung nằm ngoài phạm vi nghiên cứu: Đề tài không đi sâu giải quyết các bài toán phụ trợ khác như: tự động lập thời khóa biểu (auto-scheduling), quản lý và thanh toán học phí trực tuyến, xét duyệt tốt nghiệp, và các dịch vụ hành chính công khác dành cho sinh viên.

### 1.4. Phương pháp nghiên cứu
Để giải quyết bài toán quản lý phức tạp và đảm bảo hệ thống có khả năng bảo trì, nâng cấp dễ dàng, đề tài lựa chọn áp dụng các phương pháp nghiên cứu và phát triển phần mềm sau:

- Phương pháp xây dựng Kiến trúc phần mềm:
  - Tìm hiểu và áp dụng phong cách kiến trúc Client-Server với giao thức truyền tải RESTful API để tách biệt giao diện và xử lý nghiệp vụ.
  - Thiết kế hệ thống theo mô hình Kiến trúc phân tầng (Layered Architecture) để phân tách độc lập các nhiệm vụ: điều hướng (Routing), điều phối (Controller), xử lý nghiệp vụ (Service), và truy xuất dữ liệu (Data Access Layer - DAL).
- Phương pháp áp dụng các Mẫu thiết kế (Design Patterns):
  - Nghiên cứu ứng dụng các mẫu thiết kế hướng đối tượng như Strategy Pattern (áp dụng cho thuật toán quy đổi điểm học lực, kiểm soát điều kiện đăng ký môn học, và kiểm tra trùng lịch lớp học phần) và Factory Method Pattern (khởi tạo động các nhóm hồ sơ tài khoản người dùng theo vai trò). Đồng thời áp dụng kiến trúc phân tầng với Tầng truy xuất dữ liệu (DAL/DAO) để tăng tính linh hoạt và khả năng tái sử dụng mã nguồn.
- Phương pháp Phát triển hướng Kiểm thử (Testing Methodology):
  - Sử dụng phương pháp kiểm thử đơn vị (Unit Testing) để tự động hóa việc đánh giá tính đúng đắn của các luật nghiệp vụ độc lập.
  - Sử dụng phương pháp kiểm thử giao diện đầu cuối (E2E Testing) để giả lập các luồng tương tác thực tế của người dùng trên hệ thống.

---

## CHƯƠNG 2: PHÂN TÍCH YÊU CẦU HỆ THỐNG

### 2.1. Yêu cầu chức năng
Hệ thống phải đáp ứng đầy đủ các yêu cầu chức năng phân chia theo từng nhóm tác nhân cụ thể như sau:
- Tác nhân Quản trị viên (Giáo vụ/Admin):
  - Thiết lập và quản lý danh mục nền tảng: Ngành học (NganhHoc), Môn học (MonHoc) bao gồm cả cấu hình môn học tiên quyết (MonHocTienQuyet), Chương trình đào tạo (ChuongTrinhDaoTao và ChiTietChuongTrinh).
  - Quản lý các tài khoản người dùng (Account) thuộc nhóm Sinh viên (SinhVien) và Giảng viên (GiangVien).
  - Khởi tạo và quản lý Lớp học phần (LopHP) cho từng học kỳ và năm học.
  - Khởi tạo và cấu hình các đợt đăng ký môn học (DotDangKy) giới hạn theo khóa học và số tín chỉ tối đa được phép đăng ký.
  - Giám sát hệ thống thông qua việc truy xuất Nhật ký hệ thống (NhatKyHeThong).
- Tác nhân Sinh viên (Student):
  - Tra cứu thông tin cá nhân và khung chương trình đào tạo của ngành học tương ứng.
  - Đăng ký hoặc hủy đăng ký Lớp học phần trong đợt đăng ký đang mở (chịu sự ràng buộc của quy chế đào tạo).
  - Xem kết quả học tập (bảng điểm) cá nhân chi tiết theo từng học kỳ.
- Tác nhân Giảng viên (Teacher):
  - Quản lý thông tin cá nhân và danh sách Lớp học phần được phân công giảng dạy.
  - Quản lý danh sách sinh viên theo từng lớp học phần phụ trách.
  - Nhập, sửa điểm số thành phần (chuyên cần, giữa kỳ, cuối kỳ) cho sinh viên; hệ thống tự động tính điểm trung bình và quy đổi ra điểm chữ (A, B, C...) và điểm hệ 4.

### 2.2. Quy định nghiệp vụ
Dưới đây là các quy định nghiệp vụ cốt lõi mà hệ thống phải kiểm soát và tuân thủ chặt chẽ:

#### a. Nghiệp vụ quản lý điểm thi
- Quy định nghiệp vụ:
  - Mỗi môn học có các thành phần điểm (chuyên cần, giữa kỳ, cuối kỳ) với tỷ lệ phần trăm khác nhau tùy theo môn học. Tỷ lệ điểm thành phần được quy định bởi khoa phụ trách môn học và được lưu trữ trong cơ sở dữ liệu.
  - Khi tính điểm trung bình, hệ thống sẽ tự động truy vấn tỷ lệ của từng môn học để áp dụng công thức tính điểm trung bình cho đúng với tỷ lệ thành phần của môn học đó.
  - Thang điểm được sử dụng là 0 đến 10, cho phép điểm lẻ và được làm tròn đến 1 chữ số thập phân khi hiển thị.
  - Giảng viên chỉ được phép nhập điểm cho lớp mà mình phụ trách.
  - Sau khi nhập điểm, giảng viên phải kiểm tra lại và xác nhận lưu.
- Phần mềm tuân thủ:
  - Form nhập điểm chỉ hiển thị danh sách lớp của giảng viên hiện tại.
  - Không cho phép nhập giá trị điểm ngoài khoảng 0–10.
  - Hệ thống kiểm tra tính hợp lệ của giá trị điểm trước khi lưu vào cơ sở dữ liệu.
  - Khi lưu điểm, hệ thống tự động tính điểm trung bình theo công thức.

#### b. Nghiệp vụ xem bảng điểm cá nhân (sinh viên)
- Quy định nghiệp vụ:
  - Mỗi sinh viên chỉ được xem điểm cá nhân của chính mình.
  - Điểm các môn học được lấy từ cơ sở dữ liệu chính thức của hệ thống đào tạo.
  - Sinh viên không được phép chỉnh sửa hoặc xóa thông tin điểm.
- Phần mềm tuân thủ:
  - Hệ thống chỉ hiển thị bảng điểm của sinh viên theo tài khoản đăng nhập.
  - Sinh viên không có quyền sửa đổi dữ liệu điểm.
  - Có tính năng xem điểm trung bình học kỳ (thang 10) và xếp loại (Giỏi, Khá, Trung bình, Yếu, Rớt).

#### c. Nghiệp vụ thống kê điểm trung bình
- Quy định nghiệp vụ:
  - Điểm trung bình học kỳ được tính theo số tín chỉ.
  - Xếp loại học lực dựa trên điểm trung bình học kỳ:
    - 8.5 – 10.0: Giỏi
    - 7.0 – 8.4: Khá
    - 5.5 – 6.9: Trung bình
    - 4.0 – 5.4: Yếu
    - < 4.0: Rớt
- Phần mềm tuân thủ:
  - Hệ thống tự động tính điểm trung bình tích lũy có trọng số tín chỉ.
  - Hiển thị rõ loại học lực và số tín chỉ tích lũy.
  - Không tính các môn chưa có điểm vào điểm trung bình.

#### d. Nghiệp vụ đăng ký môn học
- Quy định nghiệp vụ:
  - Sinh viên chỉ được đăng ký môn học trong thời gian đăng ký do phòng đào tạo quy định theo từng học kỳ.
  - Mỗi sinh viên có giới hạn số tín chỉ tối đa được đăng ký trong một học kỳ.
  - Sinh viên chỉ được đăng ký các lớp học phần đang mở trong học kỳ hiện tại.
  - Một lớp học phần chỉ được phép đăng ký khi còn đủ sĩ số.
  - Sinh viên không được đăng ký hai lớp học phần có lịch học trùng nhau.
  - Một số môn học có điều kiện tiên quyết thì sinh viên chỉ được đăng ký nếu đã hoàn thành các môn yêu cầu trước đó.
  - Sinh viên có thể hủy đăng ký trong thời gian cho phép; sau thời hạn này hệ thống không cho phép thay đổi.
- Phần mềm tuân thủ:
  - Hệ thống chỉ mở chức năng đăng ký môn học trong khoảng thời gian đăng ký hợp lệ.
  - Khi sinh viên đăng ký, hệ thống tự động kiểm tra: Số tín chỉ đã đăng ký so với giới hạn tối đa; Trùng lịch học giữa các lớp học phần; Sĩ số lớp học phần còn trống; Điều kiện môn học tiên quyết (nếu có).
  - Hệ thống không cho phép đăng ký nếu vi phạm bất kỳ điều kiện nào và hiển thị thông báo lỗi phù hợp.

#### e. Nghiệp vụ quản lý lớp học phần
- Quy định nghiệp vụ:
  - Chỉ Admin hoặc phòng đào tạo mới có quyền tạo và quản lý lớp học phần.
  - Mỗi lớp học phần phải thuộc một môn học cụ thể và một học kỳ xác định.
  - Mỗi lớp học phần phải có giảng viên phụ trách.
  - Sĩ số lớp học phần phải được xác định ngay từ khi tạo lớp và không vượt quá giới hạn quy định.
  - Không được phép tạo hai lớp học phần trùng thời gian, phòng học hoặc giảng viên trong cùng một khung giờ.
- Phần mềm tuân thủ:
  - Hệ thống chỉ cho phép Admin truy cập chức năng tạo và quản lý lớp học phần.
  - Khi tạo lớp học phần, hệ thống kiểm tra: Trùng lịch phòng học theo thời gian; Trùng lịch giảng viên theo thời gian; Tính hợp lệ của môn học trong chương trình đào tạo.
  - Khi lớp học phần được tạo thành công, hệ thống tự động lưu vào cơ sở dữ liệu và gán mã lớp học phần duy nhất.
  - Mọi thay đổi lớp học phần đều được ghi log để phục vụ kiểm tra và truy vết.

#### f. Nghiệp vụ quản lý môn học và chương trình đào tạo
- Quy định nghiệp vụ:
  - Mỗi môn học phải có mã môn học duy nhất trên toàn hệ thống.
  - Mỗi môn học phải có đầy đủ thông tin gồm: mã môn, tên môn, số tín chỉ và tỷ lệ điểm thành phần (chuyên cần, giữa kỳ, cuối kỳ).
  - Tổng tỷ lệ điểm thành phần của một môn học phải bằng 100%.
  - Một môn học có thể được thiết lập môn học tiên quyết để làm điều kiện đăng ký học phần tiếp theo.
  - Không được phép thiết lập vòng lặp môn tiên quyết (ví dụ: A là tiên quyết của B nhưng B lại là tiên quyết của A).
  - Mỗi chương trình đào tạo phải thuộc một ngành học và một khóa áp dụng xác định. Không được tồn tại hai chương trình đào tạo có cùng ngành học và cùng khóa áp dụng.
  - Mỗi môn học chỉ được xuất hiện một lần trong cùng một chương trình đào tạo, dù ở bất kỳ học kỳ nào.
  - Khi xóa chương trình đào tạo, hệ thống chỉ cho phép thực hiện nếu chương trình chưa phát sinh dữ liệu đăng ký học phần hoặc dữ liệu điểm số.
- Phần mềm tuân thủ:
  - Hệ thống chỉ cho phép Admin truy cập chức năng quản lý môn học và chương trình đào tạo.
  - Khi tạo mới và cập nhật môn học, hệ thống kiểm tra tính duy nhất của mã môn học trước khi lưu dữ liệu, tính hợp lệ của số tín chỉ và tỷ lệ điểm thành phần.
  - Khi thiết lập môn học tiên quyết, hệ thống kiểm tra: Môn học tiên quyết có tồn tại trong hệ thống; Không phát sinh quan hệ tiên quyết vòng lặp.
  - Khi tạo mới hoặc sao chép chương trình đào tạo, hệ thống kiểm tra trùng ngành học và khóa áp dụng.
  - Khi thêm môn học vào chương trình đào tạo, hệ thống tự động kiểm tra xem môn học đã tồn tại ở học kỳ khác trong cùng chương trình chưa. Nếu môn học đã tồn tại trong chương trình đào tạo, hệ thống sẽ chặn thao tác thêm mới và tự động ẩn môn học đó khỏi danh sách được phép chọn.
  - Khi xóa chương trình đào tạo, hệ thống kiểm tra dữ liệu liên quan như đăng ký học phần và điểm số trước khi cho phép xóa.
  - Mọi thao tác thêm, sửa, xóa môn học hoặc chương trình đào tạo đều được ghi log để phục vụ kiểm tra và truy vết.

### 2.3. Yêu cầu phi chức năng
- Khả năng đáp ứng và Kiểm soát đồng thời: Hệ thống có khả năng xử lý lượng lớn yêu cầu đăng ký học phần đồng thời từ hàng trăm sinh viên tại các thời điểm cao điểm, đảm bảo thời gian phản hồi nhanh và kiểm soát chặt chẽ ở Backend nhằm ngăn chặn xung đột (như đăng ký quá sĩ số, trùng lịch học).
- Tính nhất quán dữ liệu: Toàn bộ dữ liệu được quản lý tập trung và đảm bảo tính toàn vẹn (ACID) thông qua cơ chế Database Transaction tại cơ sở dữ liệu quan hệ SQL Server.
- An toàn bảo mật: Các API nhạy cảm phải được bảo vệ bằng cơ chế xác thực Token (JWT), phân quyền truy cập nghiêm ngặt và lưu trữ nhật ký thao tác tác động dữ liệu (NhatKyHeThong).

### 2.4. Biểu đồ Use Case và Đặc tả Use Case
- Xây dựng biểu đồ Use Case tổng quát.
- Đặc tả các Use Case trọng tâm: Đăng ký học phần, Nhập điểm.

---

## CHƯƠNG 3: THIẾT KẾ HỆ THỐNG

### 3.1. Kiến trúc hệ thống
Hệ thống được thiết kế theo mô hình kiến trúc ba tầng (3-Tier Architecture) kết hợp mô hình Client-Server REST API, cụ thể:
- Tầng giao diện (Presentation Tier): Xây dựng bằng ReactJS, đảm nhận hiển thị giao diện người dùng dành cho sinh viên, giảng viên và quản trị viên. Tầng này chịu trách nhiệm hiển thị trực quan dữ liệu và tiếp nhận các thao tác từ phía người dùng.
- Tầng xử lý nghiệp vụ (Application/Business Logic Tier): Xây dựng bằng NodeJS và ExpressJS, là tầng trung gian xử lý toàn bộ logic nghiệp vụ cốt lõi của hệ thống như: Quản lý môn học và chương trình đào tạo, quản lý tài khoản và phân quyền, xử lý đăng ký môn học, tính toán điểm trung bình/GPA, kiểm tra các điều kiện ràng buộc.
- Tầng dữ liệu (Data Tier): Sử dụng Microsoft SQL Server làm hệ quản trị cơ sở dữ liệu để lưu trữ và truy xuất thông tin (sinh viên, giảng viên, điểm số, lớp học...). Sử dụng ORM Sequelize để ánh xạ các bảng quan hệ thành đối tượng (model) trong mã nguồn, giảm thiểu lỗi truy vấn SQL và nâng cao khả năng bảo trì.

Đánh giá tính phù hợp của kiến trúc đối với hệ thống:
- Sự phù hợp của mô hình Client-Server RESTful API:
  - Tối ưu hóa hiệu năng và trải nghiệm người dùng: Mô hình SPA (Single Page Application) rất thích hợp cho phân hệ Đăng ký học phần vốn yêu cầu tải dữ liệu nhanh chóng và liên tục, giúp trình duyệt chỉ truyền nhận dữ liệu JSON thô từ máy chủ thay vì tải lại toàn bộ trang HTML, mang lại trải nghiệm mượt mà cho sinh viên trong các đợt đăng ký cao điểm.
  - Phân tách và nâng cao hiệu suất phát triển: Rất phù hợp để đội ngũ lập trình Frontend (React) và Backend (Express) có thể phát triển và kiểm thử song song dựa trên tài liệu đặc tả API đã thống nhất, đẩy nhanh tiến độ hoàn thành dự án.
  - Khả năng mở rộng và tái sử dụng: Thiết kế API chuẩn RESTful tạo điều kiện thuận lợi để hệ thống dễ dàng liên kết với các phân hệ phụ trợ khác hoặc phát triển ứng dụng di động cho sinh viên và giảng viên trong tương lai mà không cần lập trình lại Backend.
- Sự phù hợp của mô hình Kiến trúc ba tầng (3-Tier / Layered):
  - Đảm bảo tính độc lập và phân tách trách nhiệm: Phân tách rõ ràng giữa giao diện hiển thị (ReactJS), xử lý logic (NodeJS) và lưu trữ dữ liệu (SQL Server) giúp tránh được ảnh hưởng dây chuyền khi có sự thay đổi về quy chế chấm điểm hoặc nâng cấp giao diện.
  - Đảm bảo an toàn thông tin và dữ liệu học thuật: Hệ thống quản lý điểm thi yêu cầu tính an toàn dữ liệu rất cao. Việc tầng giao diện không kết nối trực tiếp đến Database mà phải thông qua tầng trung gian để xác thực phân quyền bằng Token (JWT) giúp bảo vệ tối đa dữ liệu điểm số và thông tin sinh viên, ngăn chặn các hành vi tấn công trực tiếp vào CSDL.
  - Hỗ trợ tối ưu cho công tác kiểm thử nghiệp vụ: Các quy tắc ràng buộc trong đăng ký học phần và tính điểm rất phức tạp. Kiến trúc phân tầng giúp tách biệt logic để dễ dàng viết các kịch bản kiểm thử đơn vị (Unit Test) độc lập, giúp kiểm tra tính đúng đắn của các luật nghiệp vụ một cách triệt để trước khi chạy thực tế.

### 3.2. Biểu đồ thành phần và triển khai (Component & Deployment Diagram)
- Biểu đồ thành phần (Component Diagram): Thể hiện mối liên kết vật lý giữa React SPA, Express Backend, Sequelize và Database.
- Biểu đồ triển khai (Deployment Diagram): Sơ đồ triển khai hạ tầng ứng dụng trên các nút phần cứng (Client Browser -> Web App Server Node.js -> Database Server SQL Server).

### 3.3. Thiết kế Cơ sở dữ liệu (ERD & Data Dictionary)
Hệ thống được thiết kế theo mô hình hướng đối tượng, các thực thể chính trong cơ sở dữ liệu được biểu diễn qua các lớp (model) tương ứng:
- Account: lưu thông tin tài khoản và phân quyền người dùng.
- SinhVien: lưu thông tin sinh viên và kết quả học tập.
- GiangVien: quản lý thông tin giảng viên và lớp giảng dạy.
- MonHoc: lưu thông tin môn học và tín chỉ.
- LopHP: quản lý lớp học phần theo từng học kỳ.
- DangKyHoc: lưu thông tin đăng ký môn học của sinh viên.
- Diem: lưu trữ điểm thành phần và điểm tổng kết.

Mối quan hệ giữa các lớp dữ liệu:
- Account liên kết với SinhVien hoặc GiangVien theo vai trò người dùng (quan hệ 1-1).
- SinhVien đăng ký LopHP thông qua DangKyHoc (quan hệ nhiều-nhiều).
- GiangVien phụ trách giảng dạy LopHP (quan hệ 1-nhiều).
- LopHP thuộc một MonHoc cụ thể (quan hệ 1-nhiều).
- MonHoc liên kết đệ quy với chính nó qua bảng MonHocTienQuyet để ràng buộc điều kiện đăng ký môn học.
- Diem là bảng liên kết điểm số của SinhVien đối với một LopHP cụ thể.
- DotDangKy quản lý thời gian và đối tượng cho phép đăng ký lớp học phần của SinhVien.

Sơ đồ thực thể liên kết (ERD):
- Bản vẽ ERD thể hiện cấu trúc cơ sở dữ liệu quan hệ của hệ thống.

Từ điển dữ liệu:
- Bảng mô tả chi tiết các thuộc tính, khóa chính, khóa ngoại, kiểu dữ liệu của các bảng thực tế trong dự án.

### 3.4. Thiết kế chi tiết xử lý (Detailed Processing Design)
Dưới đây là thiết kế động của các luồng nghiệp vụ chính và phương án áp dụng các mẫu thiết kế (Design Patterns) để tối ưu hóa mã nguồn:

#### 3.4.1. Biểu đồ tuần tự (Sequence Diagram) Đăng ký học phần
Luồng tương tác thực tế từ giao diện người dùng qua các lớp xử lý và lưu xuống cơ sở dữ liệu.

#### 3.4.2. Phân hệ tính điểm: Strategy Pattern và Factory Pattern

Lý do áp dụng (Đặt vấn đề):
  Hiện tại, hệ thống mới chỉ triển khai thuật toán tính điểm và quy đổi cho một hệ đào tạo duy nhất là Đại học chính quy. Tuy nhiên, theo hướng phát triển lâu dài của nhà trường, hệ thống sẽ cần mở rộng quản lý cho nhiều hệ đào tạo khác (như Thạc sĩ, Tiến sĩ, hệ Liên thông, Vừa học vừa làm) với các quy chế tính điểm trung bình và thang điểm chữ khác biệt.
  Nếu lập trình cứng thuật toán bằng cấu trúc rẽ nhánh if-else hoặc switch-case thông thường, việc bổ sung thêm các hệ đào tạo mới trong tương lai sẽ bắt buộc phải can thiệp trực tiếp vào mã nguồn nghiệp vụ cốt lõi, dễ dẫn đến lỗi dây chuyền và vi phạm nguyên lý đóng/mở (Open-Closed Principle).
  Do đó, việc áp dụng Strategy Pattern ngay từ bây giờ tạo ra nền tảng sẵn sàng cho tương lai: khi tích hợp thêm hệ đào tạo mới, lập trình viên chỉ cần tạo thêm lớp chiến lược mới kế thừa từ lớp cơ sở mà không cần sửa đổi bất kỳ dòng code cũ nào.

Cấu trúc thiết kế:
  - Lớp giao diện chiến lược (Strategy Interface / Abstract Class): GradingStrategy (định nghĩa các phương thức chung).
  - Các lớp chiến lược cụ thể (Concrete Strategies): UndergraduateGradingStrategy (áp dụng cho hệ đại học chính quy), PostgraduateGradingStrategy (áp dụng cho hệ cao học).
  - Lớp ngữ cảnh sử dụng chiến lược (Context Class): TeacherService.
  - Lớp nhà máy bổ trợ (Helper Factory Class): GradingStrategyFactory.

Mã nguồn cài đặt minh họa:

Lớp chiến lược cụ thể cho hệ Đại học chính quy (UndergraduateGradingStrategy.js):
```javascript
class UndergraduateGradingStrategy {
    calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        if (diemCC == null || diemGK == null || diemCK == null) return null;
        return Math.round((diemCC * tyLeCC + diemGK * tyLeGK + diemCK * tyLeCK) * 100) / 100;
    }

    getLetterGrade(score) {
        if (score == null) return null;
        if (score >= 8.5) return "A";
        if (score >= 8.0) return "B+";
        if (score >= 7.0) return "B";
        if (score >= 6.5) return "C+";
        if (score >= 5.5) return "C";
        if (score >= 5.0) return "D+";
        if (score >= 4.0) return "D";
        return "F";
    }

    getGPA4(letterGrade) {
        if (!letterGrade) return null;
        const map = { A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0.0 };
        return map[letterGrade] ?? null;
    }

    getGradeLabel(score) {
        if (score == null) return null;
        if (score >= 8.5) return "Giỏi";
        if (score >= 7.0) return "Khá";
        if (score >= 5.5) return "Trung bình";
        if (score >= 4.0) return "Yếu";
        return "Rớt";
    }
}
```

Lớp nhà máy khởi tạo chiến lược (GradingStrategyFactory.js):
```javascript
class GradingStrategyFactory {
    static getStrategy(maMH = "", maNganh = "") {
        // Mặc định trả về chiến lược tính điểm hệ đại học chính quy
        // Nếu mã môn bắt đầu bằng "CH" sẽ trả về PostgraduateGradingStrategy
        return new UndergraduateGradingStrategy();
    }
}
```

#### 3.4.3. Nghiệp vụ đăng ký môn học: Strategy Pattern (Mẫu Chiến lược)

Lý do áp dụng (Đặt vấn đề):
  Nghiệp vụ đăng ký môn học chứa rất nhiều quy tắc ràng buộc phức tạp của Bộ Giáo dục và nhà trường (kiểm tra đợt mở, kiểm tra trùng lịch học, kiểm tra môn học tiên quyết, giới hạn tín chỉ tối đa, sĩ số lớp...).
  Nếu gộp tất cả các thuật toán kiểm tra này vào một hàm duy nhất trong Service, code sẽ trở thành một khối spaghetti khổng lồ, cực kỳ khó đọc, khó bảo trì và không thể viết Unit Test cho từng điều kiện riêng biệt.
  Áp dụng Strategy Pattern giúp định nghĩa một tập hợp các thuật toán validation (các chiến lược kiểm tra) độc lập, đóng gói từng thuật toán lại và dễ dàng hoán đổi/duyệt qua chúng mà không ảnh hưởng đến luồng xử lý đăng ký môn học chính.

Cấu trúc thiết kế:
  - Lớp giao diện chiến lược (Strategy Interface): RegistrationRule (định nghĩa phương thức chung validate).
  - Các lớp chiến lược cụ thể (Concrete Strategies): ActiveDotRule, PrerequisitesRule, ScheduleConflictRule, MaxCreditsRule, ClassCapacityRule.
  - Lớp ngữ cảnh sử dụng chiến lược (Context Class): DangKyHocService.

Mã nguồn cài đặt minh họa:

Lớp giao diện chiến lược (RegistrationRule.js):
```javascript
class RegistrationRule {
    async validate(mssv, maLopHP, context) {
        throw new Error("Method 'validate()' must be implemented.");
    }
}
```

Lớp chiến lược cụ thể kiểm tra sĩ số lớp học phần (ClassCapacityRule.js):
```javascript
class ClassCapacityRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const lopHP = context.lopHP;
        if (lopHP && lopHP.siSoToiDa && lopHP.siSoHienTai >= lopHP.siSoToiDa) {
            throw { status: 400, message: "Lớp học phần đã đủ sĩ số." };
        }
    }
}
```

#### 3.4.4. Xếp lịch lớp học phần: Strategy Pattern (Mẫu Chiến lược)

Lý do áp dụng (Đặt vấn đề):
  Khi tạo mới hoặc cập nhật một lớp học phần, hệ thống cần kiểm tra chặt chẽ các ràng buộc về lịch (không trùng phòng học, không trùng lịch giảng viên).
  Các quy tắc kiểm tra này độc lập nhưng đều có chung mục đích là xác thực tính hợp lệ của lịch học. Việc áp dụng Strategy Pattern giúp đóng gói từng quy tắc kiểm tra lịch thành một lớp thuật toán độc lập, dễ dàng quản lý và mở rộng.

Cấu trúc thiết kế:
  - Lớp giao diện chiến lược (Strategy Interface): SchedulingRule (định nghĩa phương thức validate).
  - Các lớp chiến lược cụ thể (Concrete Strategies): RoomConflictRule, TeacherConflictRule.
  - Lớp ngữ cảnh sử dụng chiến lược (Context Class): LopHPService.

Mã nguồn cài đặt minh họa:

Lớp giao diện chiến lược xếp lịch (SchedulingRule.js):
```javascript
class SchedulingRule {
    async validate(data, excludeMaLopHP, transaction = null) {
        throw new Error("Method 'validate()' must be implemented.");
    }
}
```

Lớp chiến lược kiểm tra trùng lịch phòng học (RoomConflictRule.js):
```javascript
class RoomConflictRule extends SchedulingRule {
    async validate(data, excludeMaLopHP, transaction = null) {
        const { hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc } = data;
        if (phongHoc && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictRoom = await LopHPRepository.findConflictRoom({
                hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, excludeMaLopHP
            }, transaction);
            if (conflictRoom) {
                throw {
                    status: 400,
                    message: "Trùng lịch phòng học cùng học kỳ."
                };
            }
        }
    }
}
```

#### 3.4.5. Tạo tài khoản người dùng: Factory Method Pattern (Mẫu Phương pháp nhà máy)

Lý do áp dụng (Đặt vấn đề):
  Hệ thống quản lý 3 nhóm tài khoản có cấu trúc dữ liệu và logic khởi tạo hồ sơ chi tiết (profile) hoàn toàn khác nhau (Sinh viên có mã ngành, khóa học; Giảng viên có khoa; Admin có quyền quản trị tối cao).
  Nếu viết gộp chung toàn bộ logic này vào một lớp duy nhất, mã nguồn sẽ vi phạm nguyên lý Single Responsibility. Việc sử dụng Factory Method Pattern giúp định nghĩa một giao diện tạo đối tượng, để các lớp con quyết định việc khởi tạo dữ liệu profile tương ứng. Đồng thời, thiết kế này giúp hệ thống dễ dàng mở rộng và bổ sung thêm các vai trò người dùng mới trong tương lai (ví dụ như Phụ huynh, Thanh tra đào tạo) mà không cần can thiệp hay làm ảnh hưởng đến mã nguồn khởi tạo hiện tại, đảm bảo tuân thủ nguyên lý Đóng/Mở (Open-Closed Principle).

Cấu trúc thiết kế:
  - Lớp giao diện nhà máy (Creator Abstract Class): UserCreator (định nghĩa phương thức và quy trình chung).
  - Các lớp nhà máy cụ thể (Concrete Creators): StudentCreator, TeacherCreator, AdminCreator.
  - Lớp giao diện sản phẩm (Product Interface): UserProfile.
  - Các lớp sản phẩm cụ thể (Concrete Products): StudentProfile, TeacherProfile, AdminProfile.
  - Lớp nhà máy điều phối (Helper Factory Class): UserCreatorFactory.

Mã nguồn cài đặt minh họa:

Lớp giao diện nhà máy (UserCreator.js):
```javascript
class UserCreator {
    createUserProfile(account) {
        throw new Error("Method 'createUserProfile()' must be implemented by subclasses.");
    }
}
```

Lớp nhà máy cụ thể để tạo Sinh viên (StudentCreator.js):
```javascript
class StudentCreator extends UserCreator {
    createUserProfile(account) {
        return new StudentProfile(account);
    }
}
```

Lớp nhà máy điều phối dựa trên vai trò (UserCreatorFactory.js):
```javascript
class UserCreatorFactory {
    static getCreator(vaiTro) {
        switch (vaiTro) {
            case "SinhVien":
                return new StudentCreator();
            case "GiangVien":
                return new TeacherCreator();
            case "Admin":
                return new AdminCreator();
            default:
                throw new Error("Unsupported role");
        }
    }
}
```

#### 3.4.6. Xác thực phân quyền: Chain of Responsibility (Mẫu Chuỗi trách nhiệm)

Lý do áp dụng (Đặt vấn đề):
  Các yêu cầu HTTP từ Client gửi lên Backend cần được xác thực và phân quyền truy cập thông qua nhiều bước kiểm tra độc lập (kiểm tra tính hợp lệ của token JWT -> giải mã lấy thông tin tài khoản -> đối chiếu vai trò người dùng có được phép truy cập đường dẫn API hiện tại).
  If lập trình gộp tất cả các bước kiểm tra này vào từng Route hoặc Controller riêng lẻ, mã nguồn sẽ bị lặp lại rất nhiều, khó bảo trì và dễ xảy ra sai sót bảo mật.
  Áp dụng mẫu Chain of Responsibility thông qua cơ chế Middleware giúp tách rời các bước kiểm tra thành các bộ xử lý (Handlers) độc lập nối tiếp nhau. Yêu cầu (Request) sẽ đi qua chuỗi xử lý này, mỗi bộ lọc tự quyết định tiếp tục chuyển giao yêu cầu cho bộ lọc tiếp theo (thông qua hàm next()) hoặc chặn đứng và trả về phản hồi lỗi ngay lập tức.

Cấu trúc thiết kế:
  - Bộ xử lý xác thực (Handler 1): verifyToken (kiểm tra token JWT, giải mã và gắn thông tin user vào request).
  - Bộ xử lý phân quyền (Handler 2): requireRole (so khớp vai trò người dùng với các vai trò được cấp phép truy cập API).
  - Lớp điều phối chuỗi: Cơ chế next() của ExpressJS giúp di chuyển yêu cầu qua các mắt xích của chuỗi.

Mã nguồn cài đặt minh họa:

Bộ xử lý xác thực và phân quyền (authMiddleware.js):
```javascript
const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Chưa đăng nhập." });
        }
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Gắn thông tin vào request
        next(); // Chuyển sang mắt xích tiếp theo trong chuỗi
    } catch (error) {
        return res.status(401).json({ message: "Token không hợp lệ." });
    }
};

const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Chưa xác thực." });
        }
        if (!roles.includes(req.user.vaiTro)) {
            return res.status(403).json({ message: "Không có quyền truy cập." });
        }
        next(); // Chuyển sang mắt xích tiếp theo trong chuỗi
    };
};
```

### 3.5. Cấu trúc mã nguồn của hệ thống
Dự án được phân chia độc lập thành hai thư mục chính phục vụ kiến trúc Client-Server: thư mục backend quản lý logic nghiệp vụ và cơ sở dữ liệu, thư mục frontend quản lý giao diện tương tác người dùng.

- Cấu trúc thư mục gốc (Root):
  - backend: Chứa mã nguồn máy chủ (Node.js, ExpressJS).
  - frontend: Chứa mã nguồn ứng dụng Client (ReactJS).
  - package.json: Quản lý dependencies và các tập lệnh chạy dự án.

- Cấu trúc chi tiết thư mục Backend (backend/src):
  - config: Chứa tệp dbConfig.js thiết lập kết nối cơ sở dữ liệu Microsoft SQL Server thông qua Sequelize ORM.
  - controllers: Chứa các tệp tiếp nhận yêu cầu HTTP từ Router, gọi Service xử lý nghiệp vụ và trả phản hồi JSON về Client (ví dụ AdminController.js, TeacherController.js, DangKyHocController.js).
  - middleware: Chứa authMiddleware.js chịu trách nhiệm lọc yêu cầu, kiểm tra tính hợp lệ của mã JWT token và phân quyền tài khoản.
  - models: Định nghĩa các thực thể dữ liệu ánh xạ xuống bảng trong SQL Server bằng Sequelize (ví dụ SinhVien.js, GiangVien.js, Diem.js, LopHP.js).
  - repository: Thư mục chứa các lớp đối tượng truy cập dữ liệu (DAO) nhằm đóng gói các câu lệnh truy vấn từ database, giúp tầng Service không bị phụ thuộc trực tiếp vào ORM (ví dụ TeacherRepository.js, DangKyHocRepository.js).
  - routes: Định nghĩa các đường dẫn gọi API (endpoints) được chia theo phân hệ chức năng (ví dụ AdminRoutes.js, TeacherRoutes.js, DangKyHocRoutes.js).
  - services: Tầng xử lý logic nghiệp vụ cốt lõi của phần mềm, bao gồm các thư mục áp dụng các mẫu thiết kế:
    - gradingStrategies: Chứa các thuật toán tính toán và quy đổi điểm số theo từng hệ đào tạo (Strategy Pattern).
    - registrationRules: Chứa các bộ kiểm tra ràng buộc khi đăng ký môn học (Strategy Pattern).
    - schedulingRules: Chứa các bộ kiểm tra trùng lịch học và phòng học khi xếp lịch (Strategy Pattern).
    - userCreators: Chứa nhà máy khởi tạo profile tài khoản của Sinh viên, Giảng viên và Admin (Factory Method Pattern).
  - server.js: Tệp khởi chạy chính của máy chủ Backend.
  - seed.js: Tập lệnh xây dựng cấu trúc bảng dữ liệu ban đầu và nạp dữ liệu chạy thử (seeding).

- Cấu trúc chi tiết thư mục Frontend (frontend/src):
  - components: Chứa các trang và thành phần giao diện của React:
    - Giao diện Admin: Trang quản lý tài khoản (AdminPage.js), quản lý môn học (MonHocPage.js), quản lý lớp học phần (LopHPPage.js), quản lý chương trình đào tạo (CurriculumPage.js), quản lý đợt đăng ký (DotDangKyPage.js) và trang tổng quan số liệu (AdminDashboard.js).
    - Giao diện Sinh viên: Đăng ký học phần (RegistrationPage.js) và xem kết quả học tập học kỳ (StudentPage.js).
    - Giao diện Giảng viên: Danh sách lớp giảng dạy và nhập điểm sinh viên (TeacherPage.js).
    - Giao diện dùng chung: Đăng nhập hệ thống (RolePage.js), thanh điều hướng bên (Sidebar.js), quản lý thông tin cá nhân (ProfilePage.js).
  - services: Chứa apiClient.js đóng gói các hàm Fetch API để thực hiện cuộc gọi mạng (HTTP request) đến máy chủ Backend.
  - styles: Chứa các tệp CSS định hình kiểu dáng giao diện cho từng component React tương ứng.
  - App.js: Định nghĩa các tuyến đường điều hướng (Routes) cho toàn ứng dụng và thực hiện kiểm tra phân quyền truy cập Router ở Client.
  - index.js: Điểm khởi đầu cấu hình và kết xuất (render) ứng dụng React.

---

## CHƯƠNG 4: CÀI ĐẶT VÀ KIỂM THỬ HỆ THỐNG
4.1. Công nghệ và môi trường cài đặt
- Ngôn ngữ lập trình: JavaScript (ES6+).
- Phía Client (Frontend):
  - Framework: ReactJS (sử dụng React Router Dom để điều hướng và quản lý router).
  - Thư viện giao tiếp API: Sử dụng Fetch API (tích hợp sẵn trong trình duyệt) để gọi RESTful API.
  - Thư viện bổ trợ giao diện: Lucide React, React Icons.
- Phía Server (Backend):
  - Môi trường chạy mã nguồn: Node.js (sử dụng nodemon để tự động tải lại server khi lập trình).
  - Web Framework: Express.js để xây dựng RESTful API.
  - Tương tác Cơ sở dữ liệu: Sequelize ORM kết hợp driver tedious để làm việc với SQL Server.
  - Bảo mật và Xác thực: JsonWebToken (JWT) cho phiên làm việc, bcrypt để băm mật khẩu bảo mật.
  - Quản lý cấu hình: Dotenv quản lý các biến môi trường cấu hình kết nối.
- Cơ sở dữ liệu: Hệ quản trị cơ sở dữ liệu quan hệ Microsoft SQL Server.
- Công cụ kiểm thử (Testing): Jest (kiểm thử đơn vị), Supertest (kiểm thử API), Selenium Webdriver (kiểm thử giao diện đầu cuối E2E).
- Công cụ phát triển: Visual Studio Code, hệ thống quản lý phiên bản Git và nền tảng Github.
4.2. Giao diện chương trình và các chức năng chính
(Với mỗi màn hình, sinh viên chụp ảnh minh họa thực tế từ trình duyệt, đánh số hình kèm tên hình, và mô tả theo cấu trúc: Mục đích chức năng, Các trường thông tin/nút bấm chính, và Kết quả phản hồi của hệ thống).

- Giao diện Đăng nhập và chuyển hướng phân quyền:
  - Hình 4.1: Giao diện đăng nhập hệ thống
  - Mô tả: Thành phần gồm hai ô nhập liệu Tên tài khoản và Mật khẩu, cho phép người dùng xác thực thông tin để truy cập hệ thống. Bên dưới là nút Đăng nhập với tông màu xanh dương đậm, giúp người dùng dễ nhận biết và thao tác nhanh. Giao diện được thiết kế đơn giản, trực quan, đảm bảo tính thuận tiện và nhất quán với phong cách tổng thể của hệ thống.

- Giao diện dành cho Sinh viên:
  - Hình 4.2: Giao diện Đăng ký học phần và Xem kết quả học tập
  - Mô tả Đăng ký học phần: Thành phần gồm bảng danh sách lớp học phần đang mở kèm nút Đăng ký, và bảng các môn học đã chọn được đặt bên dưới để tránh thay đổi chiều cao giao diện khi thao tác. Giao diện tự động sắp xếp lớp học phần cùng môn cạnh nhau và tự động làm mờ các lớp học phần trùng môn giúp sinh viên dễ nhận biết, đăng ký nhanh chóng và không bị gián đoạn bởi thông báo lặp lại.
  - Mô tả Xem kết quả học tập: Giao diện hiển thị bảng điểm chi tiết các môn học của sinh viên theo từng học kỳ kèm điểm trung bình thang 10, điểm hệ 4 và xếp loại học lực tương ứng, bố cục rõ ràng giúp sinh viên dễ dàng theo dõi.

- Giao diện dành cho Giảng viên:
  - Hình 4.3: Giao diện Danh sách lớp phụ trách và Nhập điểm
  - Mô tả: Thành phần gồm danh sách lớp học phần giảng dạy và bảng nhập điểm chuyên cần, giữa kỳ, cuối kỳ cho sinh viên. Bên dưới là nút Công bố điểm màu xanh giúp giảng viên dễ nhận biết và thao tác nhanh. Danh sách giảng viên được tối ưu hóa tự động lọc theo khoa chuyên môn tương ứng của môn học để tránh chọn nhầm.

- Giao diện dành cho Quản trị viên:
  - Hình 4.4: Giao diện Quản lý tài khoản
  - Mô tả Quản lý tài khoản: Thành phần gồm thanh bên điều hướng, thẻ thống kê số lượng tài khoản, thanh tìm kiếm lọc theo vai trò/lớp/khoa và nút Tạo tài khoản mới màu xanh. Bên dưới là bảng thông tin tài khoản chi tiết kèm các nút thao tác Sửa, Khóa, Đổi mật khẩu và Xóa trực quan, giúp quản trị viên quản lý người dùng nhanh chóng.
  - Hình 4.5: Giao diện Quản lý môn học
  - Mô tả Quản lý môn học: Thành phần gồm thanh tìm kiếm theo mã hoặc tên môn học, nút Tạo môn học mới màu xanh. Bên dưới là bảng hiển thị danh sách môn học chi tiết (mã môn, tên môn, số tín chỉ, tỷ lệ điểm thành phần, môn tiên quyết) kèm các nút thao tác Sửa, Gán môn tiên quyết và Xóa trực quan, giúp quản trị viên quản lý học phần thuận tiện.
  - Hình 4.6: Giao diện Quản lý chương trình đào tạo
  - Mô tả Quản lý chương trình đào tạo: Thành phần gồm bộ chọn ngành/khóa áp dụng, nút Xóa chương trình và nút Tạo chương trình mới màu xanh. Bên dưới hiển thị lộ trình chi tiết chia theo từng học kỳ của các năm học (Học kỳ 1 năm 1, Học kỳ 2 năm 1,...), mỗi học kỳ là một thẻ chứa danh sách môn học kèm nút Thêm môn học mới, giúp quản trị viên thiết lập khung chương trình đào tạo dễ dàng.
  - Hình 4.7: Giao diện Quản lý lớp học phần
  - Mô tả Quản lý lớp học phần: Thành phần gồm thanh tìm kiếm lớp học phần, bộ lọc theo học kỳ, năm học và nút Tạo lớp HP mới màu xanh. Bên dưới là bảng thông tin chi tiết của các lớp học phần (mã lớp, mã môn, tên môn, tín chỉ, giảng viên, lịch học, phòng học, sĩ số hiện tại/tối đa) kèm các nút thao tác Sửa và Xóa trực quan, giúp quản trị viên dễ dàng xếp lớp và theo dõi.
  - Hình 4.8: Giao diện Quản lý đợt đăng ký
  - Mô tả Quản lý đợt đăng ký: Thành phần gồm bộ lọc đợt đăng ký theo năm học, khóa học và nút Tạo đợt ĐK mới màu xanh. Bên dưới là bảng hiển thị danh sách các đợt đăng ký (học kỳ, năm học, khóa đối tượng áp dụng, ngày bắt đầu/kết thúc, số tín chỉ tối đa, trạng thái hoạt động) kèm các nút thao tác Sửa và Xóa trực quan, giúp quản trị viên mở và đóng đợt đăng ký linh hoạt.
  - Hình 4.9: Giao diện Nhật ký hệ thống
  - Mô tả Nhật ký hệ thống: Giao diện hiển thị danh sách nhật ký ghi lại các hành động trong hệ thống theo trình tự thời gian (tên tài khoản thực hiện, loại hành động, bảng bị tác động, mô tả chi tiết hoạt động), giúp quản trị viên dễ dàng theo dõi và kiểm tra lịch sử thao tác dữ liệu.
4.3. Kịch bản và kết quả Kiểm thử đơn vị (Unit Testing với Jest)
4.4. Kịch bản và kết quả Kiểm thử giao diện (E2E Testing với Selenium)

---

## CHƯƠNG 5: KẾT LUẬN & HƯỚNG PHÁT TRIỂN
5.1. Kết quả đạt được
Qua quá trình phân tích, thiết kế và cài đặt thực tế, đề tài đã đạt được các kết quả cụ thể như sau:
- Về sản phẩm phần mềm: Xây dựng thành công hệ thống Quản lý điểm và Đăng ký học phần hoàn chỉnh. Hệ thống chạy ổn định và đáp ứng tốt các chức năng nghiệp vụ thực tế dành cho cả ba tác nhân: Sinh viên (đăng ký học phần, tra cứu chương trình đào tạo, xem bảng điểm học kỳ), Giảng viên (nhập điểm số thành phần, công bố điểm lớp học phần) và Quản trị viên (quản lý tài khoản người dùng, môn học, chương trình đào tạo, lớp học phần, đợt đăng ký và theo dõi nhật ký hoạt động hệ thống).
- Về áp dụng mẫu thiết kế (Design Patterns): Áp dụng thành công các mẫu thiết kế hướng đối tượng để giải quyết các bài toán phức tạp. Cụ thể, Strategy Pattern giúp module hóa các luật kiểm tra ràng buộc khi xếp lớp, đăng ký môn học và công thức tính toán/quy đổi thang điểm. Factory Method Pattern giúp tối ưu luồng tạo tài khoản và chuyển hướng phân quyền động. Việc phân chia Tầng truy xuất dữ liệu (DAL/DAO) độc lập giúp phân tách hoàn toàn các câu lệnh truy xuất dữ liệu khỏi tầng logic nghiệp vụ, nâng cao khả năng bảo trì.
- Về tối ưu hiệu năng: Giải quyết dứt điểm các lỗi nghẽn truy vấn và timeout trên SQL Server bằng cách phân tích và tạo chỉ mục (Index) tối ưu trên các bảng Diem và DangKyHoc, hạ thời gian phản hồi từ hơn 5 giây xuống dưới 120 miligiây khi xử lý tập dữ liệu lớn.
- Về chất lượng và kiểm thử: Xây dựng hệ thống kiểm thử tự động toàn diện bao gồm Unit Testing với Jest và Supertest ở Backend để kiểm soát chặt chẽ tính chính xác của các luật nghiệp vụ, và E2E Testing với Selenium ở Frontend để mô phỏng chính xác các luồng tương tác thực tế của người dùng.

5.2. Hạn chế của hệ thống
Mặc dù đã đạt được những kết quả khả quan, hệ thống vẫn tồn tại một số điểm hạn chế cần khắc phục:
- Cơ chế thông báo: Hệ thống chưa hỗ trợ gửi thông báo tự động theo thời gian thực (Real-time notifications) tới người dùng khi giảng viên cập nhật/công bố điểm hoặc khi quản trị viên mở đợt đăng ký học phần mới.
- Khả năng tương thích thiết bị: Giao diện hiện tại được thiết kế tối ưu tốt nhất trên trình duyệt máy tính cá nhân (Desktop), chưa tối ưu hoàn toàn trải nghiệm hiển thị (Responsive) trên màn hình thiết bị di động có kích thước nhỏ.
- Tính bảo mật nâng cao: Cơ chế xác thực mới chỉ dừng lại ở JWT token cơ bản, chưa tích hợp các hình thức bảo mật nâng cao như xác thực hai yếu tố (2FA) hoặc liên kết hệ thống xác thực một lần (SSO) với các hệ thống sẵn có của nhà trường.

5.3. Hướng phát triển trong tương lai
Để hệ thống hoàn thiện và mang tính ứng dụng thực tiễn cao hơn, hướng phát triển tiếp theo của đề tài tập trung vào các nội dung sau:
- Tích hợp kết nối thời gian thực: Áp dụng công nghệ WebSockets (như Socket.io) để gửi thông báo tức thời đến sinh viên ngay khi giảng viên công bố điểm hoặc khi có thay đổi về thời khóa biểu lớp học phần.
- Tối ưu trải nghiệm di động: Tiến hành tối ưu hóa giao diện thiết bị di động hoặc phát triển ứng dụng di động chuyên biệt (Mobile App) bằng các framework như React Native hay Flutter để nâng cao trải nghiệm của sinh viên.
- Mở rộng nghiệp vụ chấm điểm: Phát triển thêm các thuật toán quy đổi điểm đa dạng cho các hệ đào tạo khác (Vừa học vừa làm, Thạc sĩ, Tiến sĩ) dựa trên việc kế thừa và mở rộng các Strategy hiện có.
- Tích hợp xác thực tập trung: Nghiên cứu tích hợp các cổng xác thực một lần (SSO) như CAS, OAuth2 hoặc SAML để kết nối đồng bộ hệ thống vào hạ tầng công nghệ thông tin chung của nhà trường.
