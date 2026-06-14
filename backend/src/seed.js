/**
 * Seed script — Dữ liệu mẫu 
 * Chạy: node src/seed.js
 */
const bcrypt = require("bcrypt");
const { sequelize } = require("./config/dbConfig");
require("./models");
const db = require("./models");

function calcGrade(tb) {
    if (tb >= 8.5) return "A";
    if (tb >= 7.0) return "B+";
    if (tb >= 5.5) return "B";
    if (tb >= 4.0) return "C+";
    return "C";
}
function clamp(v) { return Math.round(Math.max(0, Math.min(10, v)) * 10) / 10; }

async function seed() {
    try {
        console.log("🔄 1. Kết nối database SQL Server...");
        await sequelize.authenticate();

        // ===========================================================================
        // 1. CLEAN DATABASE
        // ===========================================================================
        console.log("🔄 2. Xóa sạch dữ liệu cũ...");
        const drops = ['NhatKyHeThong','PhucKhao','DotDangKy','Diem','DangKyHoc','LopHP','MonHocTienQuyet','ChiTietChuongTrinh','ChuongTrinhDaoTao','MonHoc','GiangVien','SinhVien','Account','NganhHoc', "GiangVien_MonHoc"];
        await sequelize.query(`DECLARE @s NVARCHAR(MAX)='';SELECT @s+='ALTER TABLE ['+OBJECT_SCHEMA_NAME(parent_object_id)+'].['+OBJECT_NAME(parent_object_id)+'] DROP CONSTRAINT ['+name+']; ' FROM sys.foreign_keys;IF LEN(@s)>0 EXEC sp_executesql @s`).catch(()=>{});
        for (const t of drops) await sequelize.query(`IF OBJECT_ID('${t}','U') IS NOT NULL DROP TABLE [${t}]`).catch(()=>{});

        // ===========================================================================
        // 2. CREATE TABLES
        // ===========================================================================
        console.log("🔄 3. Thiết lập cấu trúc bảng mới...");
        await sequelize.query(`CREATE TABLE NganhHoc (maNganh NVARCHAR(20) PRIMARY KEY, tenNganh NVARCHAR(100) NOT NULL)`);
        await sequelize.query(`CREATE TABLE Account (id INT IDENTITY(1,1) PRIMARY KEY, tenTaiKhoan NVARCHAR(50) NOT NULL UNIQUE, matKhau NVARCHAR(255) NOT NULL, vaiTro NVARCHAR(20) NOT NULL, trangThai NVARCHAR(20) DEFAULT 'HoatDong')`);
        await sequelize.query(`CREATE TABLE SinhVien (mssv NVARCHAR(20) PRIMARY KEY, hoTen NVARCHAR(100) NOT NULL, lop NVARCHAR(20), khoaHoc NVARCHAR(20), accountID INT NOT NULL UNIQUE REFERENCES Account(id), maNganh NVARCHAR(20) REFERENCES NganhHoc(maNganh))`);
        await sequelize.query(`CREATE TABLE GiangVien (maGV NVARCHAR(20) PRIMARY KEY, hoTen NVARCHAR(100) NOT NULL, accountID INT NOT NULL UNIQUE REFERENCES Account(id), khoa NVARCHAR(50))`);
        await sequelize.query(`CREATE TABLE MonHoc (maMH NVARCHAR(20) PRIMARY KEY, tenMH NVARCHAR(200) NOT NULL, soTinChi INT, tyLeCC FLOAT DEFAULT 0.1, tyLeGK FLOAT DEFAULT 0.2, tyLeCK FLOAT DEFAULT 0.7, maNganh NVARCHAR(20) REFERENCES NganhHoc(maNganh))`);
        await sequelize.query(`CREATE TABLE MonHocTienQuyet (maMH NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), maMHTienQuyet NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), PRIMARY KEY (maMH, maMHTienQuyet))`);
        await sequelize.query(`CREATE TABLE LopHP (maLopHP NVARCHAR(20) PRIMARY KEY, maMH NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), maGV NVARCHAR(20) NOT NULL REFERENCES GiangVien(maGV), hocKy INT, namHoc NVARCHAR(20), phongHoc NVARCHAR(20), thu INT, tietBatDau INT, tietKetThuc INT, siSoToiDa INT, siSoHienTai INT DEFAULT 0)`);
        await sequelize.query(`CREATE TABLE DangKyHoc (maLopHP NVARCHAR(20) NOT NULL REFERENCES LopHP(maLopHP), mssv NVARCHAR(20) NOT NULL REFERENCES SinhVien(mssv), ngayDangKy DATETIME DEFAULT GETDATE(), trangThai NVARCHAR(20), PRIMARY KEY (maLopHP, mssv))`);
        await sequelize.query(`CREATE TABLE Diem (id INT IDENTITY(1,1) PRIMARY KEY, mssv NVARCHAR(20) NOT NULL REFERENCES SinhVien(mssv), maLopHP NVARCHAR(20) NOT NULL REFERENCES LopHP(maLopHP), diemCC FLOAT, diemGK FLOAT, diemCK FLOAT, diemTB FLOAT, XepLoai NVARCHAR(20), TrangThai NVARCHAR(20) DEFAULT 'ChuaCongBo', NgayCapNhat DATETIME DEFAULT GETDATE())`);
        await sequelize.query(`CREATE TABLE DotDangKy (id INT IDENTITY(1,1) PRIMARY KEY, hocKy INT, namHoc NVARCHAR(20), khoaHoc NVARCHAR(20), ngayBatDau DATETIME, ngayKetThuc DATETIME, soTinChiToiDa INT)`);
        await sequelize.query(`CREATE TABLE ChuongTrinhDaoTao (id INT IDENTITY(1,1) PRIMARY KEY, maNganh NVARCHAR(20) NOT NULL REFERENCES NganhHoc(maNganh), khoaApDung NVARCHAR(20) NOT NULL)`);
        await sequelize.query(`CREATE TABLE ChiTietChuongTrinh (id INT IDENTITY(1,1) PRIMARY KEY, chuongTrinhID INT NOT NULL REFERENCES ChuongTrinhDaoTao(id) ON DELETE CASCADE, maMH NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), hocKyGoiY INT NOT NULL)`);
        await sequelize.query(`CREATE TABLE NhatKyHeThong (id INT IDENTITY(1,1) PRIMARY KEY, accountID INT NOT NULL REFERENCES Account(id), hanhDong NVARCHAR(100) NOT NULL, bangBiTacDong NVARCHAR(50), thoiGian DATETIME DEFAULT GETDATE(), moTa NVARCHAR(MAX))`);

        const hash = async (pw) => await bcrypt.hash(pw, 10);
        const passHashed = await hash("123456");

        await sequelize.query(`INSERT INTO NganhHoc VALUES ('CNTT', N'Công nghệ thông tin'), ('ATTT', N'An toàn thông tin'), ('DTVT', N'Điện tử viễn thông'), ('KT', N'Kinh tế'), ('DC', N'Khoa Cơ Bản / Đại Cương')`);

        // ===========================================================================
        // 3. DANH MỤC 70 MÔN HỌC CHI TIẾT (14 ĐẠI CƯƠNG + 14 MÔN/NGÀNH x 4)
        // ===========================================================================
        console.log("🔄 4. Đang nạp danh mục 70 Môn học...");
        const monHocs = [
            // Đại Cương (19 môn)
            { maMH: "BAS1101", tenMH: "Triết học Mác - Lênin", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1102", tenMH: "Kinh tế chính trị Mác - Lênin", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1103", tenMH: "Chủ nghĩa xã hội khoa học", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1104", tenMH: "Lịch sử Đảng Cộng sản Việt Nam", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1105", tenMH: "Tư tưởng Hồ Chí Minh", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1201", tenMH: "Giải tích 1", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1226", tenMH: "Đại số tuyến tính", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1203", tenMH: "Vật lý đại cương 1", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1301", tenMH: "Tiếng Anh E1", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1302", tenMH: "Tiếng Anh E2", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1303", tenMH: "Tiếng Anh E3", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1401", tenMH: "Giáo dục quốc phòng HP1", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1402", tenMH: "Giáo dục quốc phòng HP2", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1403", tenMH: "Giáo dục quốc phòng HP3", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1106", tenMH: "Pháp luật đại cương", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1107", tenMH: "Cơ sở văn hóa Việt Nam", soTinChi: 2, maNganh: "DC" },
            { maMH: "BAS1204", tenMH: "Vật lý đại cương 2", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1224", tenMH: "Xác suất thống kê trong kỹ thuật", soTinChi: 3, maNganh: "DC" },
            { maMH: "BAS1227", tenMH: "Tin học cơ bản", soTinChi: 2, maNganh: "DC" },

            // Ngành Công nghệ thông tin (24 môn chuyên ngành mở rộng)
            { maMH: "INT1101", tenMH: "Tin học cơ sở", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1202", tenMH: "Kỹ thuật lập trình máy tính", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1306", tenMH: "Cấu trúc dữ liệu và Giải thuật", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1332", tenMH: "Lập trình hướng đối tượng", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1408", tenMH: "Cơ sở dữ liệu", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1412", tenMH: "Mạng máy tính căn bản", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1416", tenMH: "Kiến trúc phần mềm", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1420", tenMH: "Phân tích thiết kế hệ thống", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1425", tenMH: "Phát triển ứng dụng Web chuyên nghiệp", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1440", tenMH: "Lập trình thiết bị di động", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1450", tenMH: "Trí tuệ nhân tạo căn bản", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1460", tenMH: "Chuyên đề Doanh nghiệp CNTT", soTinChi: 2, maNganh: "CNTT" },
            { maMH: "INT1498", tenMH: "Thực tập tốt nghiệp ngành CNTT", soTinChi: 4, maNganh: "CNTT" },
            { maMH: "INT1499", tenMH: "Đồ án tốt nghiệp đại học CNTT", soTinChi: 7, maNganh: "CNTT" },
            { maMH: "INT1421", tenMH: "Lập trình Java nâng cao", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1426", tenMH: "Kiến trúc hướng dịch vụ (SOA) và Microservices", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1432", tenMH: "Kiểm thử và đảm bảo chất lượng phần mềm", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1441", tenMH: "Lập trình ứng dụng Flutter", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1451", tenMH: "Học máy (Machine Learning) ứng dụng", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1452", tenMH: "Khai phá dữ liệu (Data Mining)", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1453", tenMH: "Xử lý ngôn ngữ tự nhiên", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1461", tenMH: "Điện toán đám mây và công nghệ DevOps", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1462", tenMH: "Quản lý dự án phần mềm", soTinChi: 3, maNganh: "CNTT" },
            { maMH: "INT1470", tenMH: "Hệ thống mạng", soTinChi: 2, maNganh: "CNTT" },

            // Ngành An toàn thông tin (22 môn chuyên ngành mở rộng)
            { maMH: "ATT1201", tenMH: "Kiến trúc máy tính", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1301", tenMH: "Mật mã học cơ sở", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1302", tenMH: "An toàn hệ điều hành", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1401", tenMH: "An toàn mạng máy tính", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1402", tenMH: "Kiểm thử và đánh giá an ninh phần mềm", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1403", tenMH: "Phân tích và phòng chống mã độc", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1405", tenMH: "An ninh mạng nâng cao", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1410", tenMH: "Ẩn mã và thủy vân số", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1415", tenMH: "Điều tra sự cố số (Forensics)", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1420", tenMH: "An toàn hệ thống thông tin", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1430", tenMH: "Quản lý rủi ro an toàn thông tin", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1440", tenMH: "Chuyên đề công nghệ ATTT", soTinChi: 2, maNganh: "ATTT" },
            { maMH: "ATT1498", tenMH: "Thực tập thực tế ATTT", soTinChi: 4, maNganh: "ATTT" },
            { maMH: "ATT1499", tenMH: "Đồ án tốt nghiệp kỹ sư ATTT", soTinChi: 7, maNganh: "ATTT" },
            { maMH: "ATT1406", tenMH: "Tấn công và phòng thủ mạng (Pentest)", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1407", tenMH: "An toàn thông tin ứng dụng Web và Mobile", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1416", tenMH: "Đảo ngược mã nguồn (Reverse Engineering)", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1421", tenMH: "An ninh hệ thống điều khiển công nghiệp (ICS/SCADA)", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1422", tenMH: "Phân tích rủi ro và tuân thủ chuẩn ISO 27001", soTinChi: 2, maNganh: "ATTT" },
            { maMH: "ATT1431", tenMH: "Kiến trúc an ninh doanh nghiệp bảo mật", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1432", tenMH: "An toàn thông tin trên điện toán đám mây", soTinChi: 3, maNganh: "ATTT" },
            { maMH: "ATT1435", tenMH: "Hệ thống phát hiện và phòng chống xâm nhập (IDS/IPS)", soTinChi: 3, maNganh: "ATTT" },

            // Ngành Điện tử viễn thông (25 môn chuyên ngành mở rộng)
            { maMH: "DTV1201", tenMH: "Lý thuyết mạch điện", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1202", tenMH: "Linh kiện điện tử bản dẫn", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1301", tenMH: "Kỹ thuật số chuyên sâu", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1302", tenMH: "Kỹ thuật vi xử lý hệ thống", soTinChi: 4, maNganh: "DTVT" },
            { maMH: "DTV1401", tenMH: "Cơ sở Anten và truyền sóng", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1402", tenMH: "Hệ thống thông tin số", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1405", tenMH: "Kỹ thuật viễn thông quang", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1409", tenMH: "Mạng thông tin di động 4G/5G", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1412", tenMH: "Xử lý tín hiệu số", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1415", tenMH: "Hệ thống nhúng vi điều khiển", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1420", tenMH: "Cơ sở mạng viễn thông", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1430", tenMH: "Chuyên đề thực tế Điện tử", soTinChi: 2, maNganh: "DTVT" },
            { maMH: "DTV1498", tenMH: "Thực tập ngoài doanh nghiệp DTVT", soTinChi: 4, maNganh: "DTVT" },
            { maMH: "DTV1499", tenMH: "Đồ án tốt nghiệp ngành DTVT", soTinChi: 7, maNganh: "DTVT" },
            { maMH: "DTV1303", tenMH: "Thiết kế vi mạch số với VHDL/Verilog", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1403", tenMH: "Thông tin di động thế hệ mới 5G/6G", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1406", tenMH: "Hệ thống thông tin vệ tinh và định vị toàn cầu", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1410", tenMH: "Xử lý ảnh số và video ứng dụng", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1416", tenMH: "Cơ sở Internet vạn vật (IoT) và Thiết bị thông minh", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1417", tenMH: "Thiết kế bo mạch điện tử chuyên nghiệp (Altium)", soTinChi: 2, maNganh: "DTVT" },
            { maMH: "DTV1421", tenMH: "An ninh mạng viễn thông cơ bản", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1422", tenMH: "Lập trình ứng dụng nhúng trên nền Linux", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1425", tenMH: "Cơ sở điện tử y sinh", soTinChi: 2, maNganh: "DTVT" },
            { maMH: "DTV1431", tenMH: "Hệ thống điều khiển tự động và Robot học", soTinChi: 3, maNganh: "DTVT" },
            { maMH: "DTV1432", tenMH: "Công nghệ xử lý tín hiệu Radar", soTinChi: 3, maNganh: "DTVT" },

            // Ngành Kinh tế (23 môn chuyên ngành mở rộng)
            { maMH: "KTE1201", tenMH: "Kinh tế vi mô căn bản", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1202", tenMH: "Kinh tế vĩ mô căn bản", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1301", tenMH: "Kinh tế lượng ứng dụng", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1302", tenMH: "Kế toán tài chính doanh nghiệp", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1401", tenMH: "Quản trị học đại cương", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1402", tenMH: "Marketing căn bản", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1404", tenMH: "Quản trị chiến lược doanh nghiệp", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1410", tenMH: "Tài chính doanh nghiệp", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1415", tenMH: "Quản trị nguồn nhân lực", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1420", tenMH: "Thương mại điện tử", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1430", tenMH: "Phân tích hoạt động kinh doanh", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1440", tenMH: "Chuyên đề thực tập chức danh Kinh tế", soTinChi: 2, maNganh: "KT" },
            { maMH: "KTE1498", tenMH: "Thực tập thực tế sản xuất KT", soTinChi: 4, maNganh: "KT" },
            { maMH: "KTE1499", tenMH: "Khóa luận tốt nghiệp cử nhân Kinh tế", soTinChi: 7, maNganh: "KT" },
            { maMH: "KTE1303", tenMH: "Thống kê kinh doanh doanh nghiệp", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1405", tenMH: "Quản trị chuỗi cung ứng và Logistics quốc tế", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1406", tenMH: "Phân tích và đầu tư chứng khoán căn bản", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1411", tenMH: "Tài chính quốc tế và tỷ giá", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1416", tenMH: "Hành vi tổ chức và nghệ thuật lãnh đạo", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1421", tenMH: "Hành vi người tiêu dùng và nghiên cứu thị trường", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1422", tenMH: "Quản trị rủi ro tài chính doanh nghiệp", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1431", tenMH: "Kinh doanh quốc tế và toàn cầu hóa", soTinChi: 3, maNganh: "KT" },
            { maMH: "KTE1432", tenMH: "Khởi nghiệp và đổi mới sáng tạo", soTinChi: 2, maNganh: "KT" },
        ];
        // Điền tỷ lệ chấm điểm mặc định cho toàn bộ danh sách môn
        monHocs.forEach(m => { m.tyLeCC = 0.1; m.tyLeGK = 0.3; m.tyLeCK = 0.6; });
        await db.MonHoc.bulkCreate(monHocs);

        // Thiết lập tiên quyết chuỗi ngôn ngữ
        await sequelize.query(`INSERT INTO MonHocTienQuyet VALUES ('BAS1302', 'BAS1301'),('BAS1303', 'BAS1302')`);

        // ===========================================================================
        // 4. KHỞI TẠO TÀI KHOẢN ADMIN VÀ 27 GIẢNG VIÊN ĐỦ KHOA
        // ===========================================================================
        console.log("🔄 5. Sinh tài khoản Admin và Giảng viên...");
        const accountsData = [{ tenTaiKhoan: "admin", matKhau: await hash("admin123"), vaiTro: "Admin" }];
        const gvConfig = [{ khoa: "KCB", soLuong: 6 }, { khoa: "CNTT", soLuong: 5 }, { khoa: "ATTT", soLuong: 5 }, { khoa: "DTVT", soLuong: 5 }, { khoa: "KT", soLuong: 6 }];
        const dsGiangVien = [
            // Khoa Cơ Bản (KCB) - 6 giảng viên chuyên trách các môn đại cương, toán, lý, anh văn
            { maGV: "GV001", hoTen: "Nguyễn Minh Triết", khoa: "KCB" },
            { maGV: "GV002", hoTen: "Phạm Vũ Hoàng Long", khoa: "KCB" },
            { maGV: "GV003", hoTen: "Trần Thị Hồng Hạnh", khoa: "KCB" },
            { maGV: "GV004", hoTen: "Ngô Quốc Khánh", khoa: "KCB" },
            { maGV: "GV005", hoTen: "Lê Nguyễn Thục Quyên", khoa: "KCB" },
            { maGV: "GV006", hoTen: "Đặng Hoàng Tiến", khoa: "KCB" },

            // Khoa Công Nghệ Thông Tin (CNTT) - 5 giảng viên chuyên ngành lập trình, web, di động, CSDL
            { maGV: "GV007", hoTen: "Trần Văn Hoàng Huy", khoa: "CNTT" },
            { maGV: "GV008", hoTen: "Lê Gia Bảo", khoa: "CNTT" },
            { maGV: "GV009", hoTen: "Nguyễn Phương Thảo", khoa: "CNTT" },
            { maGV: "GV010", hoTen: "Đỗ Chí Thành", khoa: "CNTT" },
            { maGV: "GV011", hoTen: "Vũ Hải Đạt", khoa: "CNTT" },

            // Khoa An Toàn Thông Tin (ATTT) - 5 giảng viên chuyên ngành mật mã, an ninh mạng, mã độc
            { maGV: "GV012", hoTen: "Bùi Trọng Nhân", khoa: "ATTT" },
            { maGV: "GV013", hoTen: "Phan Văn Hùng Dũng", khoa: "ATTT" },
            { maGV: "GV014", hoTen: "Hoàng Như Quỳnh", khoa: "ATTT" },
            { maGV: "GV015", hoTen: "Trịnh Xuân Bách", khoa: "ATTT" },
            { maGV: "GV016", hoTen: "Lý Đăng Khoa", khoa: "ATTT" },

            // Khoa Điện Tử Viễn Thông (DTVT) - 5 giảng viên chuyên ngành vi xử lý, mạch, nhúng, 4G/5G
            { maGV: "GV017", hoTen: "Võ Quang Vinh", khoa: "DTVT" },
            { maGV: "GV018", hoTen: "Nguyễn Đức Mạnh", khoa: "DTVT" },
            { maGV: "GV019", hoTen: "Mai Trúc Linh", khoa: "DTVT" },
            { maGV: "GV020", hoTen: "Dương Minh Kiệt", khoa: "DTVT" },
            { maGV: "GV021", hoTen: "Phạm Thanh Sơn", khoa: "DTVT" },

            // Khoa Kinh Tế (KT) - 6 giảng viên chuyên ngành quản trị, marketing, tài chính, kế toán
            { maGV: "GV022", hoTen: "Lương Thị Phương Thư", khoa: "KT" },
            { maGV: "GV023", hoTen: "Hồ Hữu Nghĩa", khoa: "KT" },
            { maGV: "GV024", hoTen: "Nguyễn Cát Tường", khoa: "KT" },
            { maGV: "GV025", hoTen: "Trần Anh Tuấn", khoa: "KT" },
            { maGV: "GV026", hoTen: "Đỗ Thị Kim Ngân", khoa: "KT" },
            { maGV: "GV027", hoTen: "Vũ Hoàng Thịnh", khoa: "KT" }
        ];
        for (const gv of dsGiangVien) {
            accountsData.push({
                tenTaiKhoan: gv.maGV.toLowerCase(), 
                matKhau: passHashed,                // mật khẩu mặc định: 123456
                vaiTro: "GiangVien"
            });
        }

        // ===========================================================================
        // 5. SINH ĐỦ 640 SINH VIÊN (4 KHÓA TỪ D22 ĐẾN D25)
        // ===========================================================================
        console.log("🔄 6. Thiết lập danh sách 640 Sinh viên...");
        const hos = ["Nguyễn", "Lê", "Trần", "Vũ", "Hoàng", "Phan", "Bùi", "Võ", "Đặng", "Đỗ", "Ngô", "Phạm", "Dương", "Lương", "Hồ", "Mai"];
        const dems = ["Văn", "Thị", "Minh", "Anh", "Đức", "Thanh", "Ngọc", "Hữu", "Gia", "Bảo", "Phương", "Quang", "Xuân", "Khánh", "Trọng"];
        const tens = ["Tuấn", "Hùng", "Dũng", "Linh", "Trang", "An", "Sơn", "Khánh", "Hà", "Yến", "Tân", "Phong", "Bách", "Khoa", "Kiệt", "Long", "Nam", "Phúc", "Đạt", "Huy"];

        const khoaHocs = [{ nam: 2022 }, { nam: 2023 }, { nam: 2024 }, { nam: 2025 }];
        const nganhList = ["CNTT", "ATTT", "DTVT", "KT"];
        const dsSinhVien = [];
        let svCounter = 1;

        for (const kh of khoaHocs) {
            for (const ng of nganhList) {
                for (let s = 1; s <= 40; s++) {
                    const mssvStr = `SV${String(svCounter).padStart(3, '0')}`;
                    accountsData.push({ tenTaiKhoan: mssvStr.toLowerCase(), matKhau: passHashed, vaiTro: "SinhVien" });
                    const haiSoNam = String(kh.nam).slice(-2);
                    const maLopTheoChuan = `D${haiSoNam}${ng}01`;
                    dsSinhVien.push({
                        mssv: mssvStr, 
                        hoTen: `${hos[Math.floor(Math.random() * hos.length)]} ${dems[Math.floor(Math.random() * dems.length)]} ${tens[Math.floor(Math.random() * tens.length)]}`,
                        lop: maLopTheoChuan, 
                        khoaHoc: kh.nam, 
                        maNganh: ng, 
                    });
                    svCounter++;
                }
            }
        }

        console.log(`🚀 Đang nạp ${accountsData.length} tài khoản vào DB...`);
        const accountsCreated = await db.Account.bulkCreate(accountsData);

        let accPointer = 1;
        for (let i = 0; i < dsGiangVien.length; i++) dsGiangVien[i].accountID = accountsCreated[accPointer++].id;
        await db.GiangVien.bulkCreate(dsGiangVien);

        for (let i = 0; i < dsSinhVien.length; i++) dsSinhVien[i].accountID = accountsCreated[accPointer++].id;
        await db.SinhVien.bulkCreate(dsSinhVien);

        // ===========================================================================
        // 6. PHÒNG ĐÀO TẠO PHÂN CÔNG CHUYÊN MÔN CỐ ĐỊNH & SINH LỚP HỌC PHẦN
        // ===========================================================================
        // ===========================================================================
        // KẾT HỢP: PHÂN CÔNG GIẢNG VIÊN & SINH LỚP HỌC PHẦN THEO LỘ TRÌNH
        // ===========================================================================

        console.log("🔄 7. Phòng Đào tạo tiến hành phân công giảng viên chuyên trách...");
        const anhXaMonSangKhoa = {
            "DC": "KCB", "CNTT": "CNTT", "ATTT": "ATTT", "DTVT": "DTVT", "KT": "KT"
        };
        const banDoChuyenMonGV = {};

        // Sử dụng mảng monHocs gốc của bạn để gán cứng trách nhiệm cho từng GV
        monHocs.forEach((mh, index) => {
            const tenKhoaCuaGv = anhXaMonSangKhoa[mh.maNganh];
            const gvsThuocKhoa = dsGiangVien.filter(g => g.khoa === tenKhoaCuaGv);
            
            if (gvsThuocKhoa.length > 0) {
                // Gắn cố định môn học này cho 1 giảng viên duy nhất trong khoa bằng phép chia dư
                const gvChuyenTrach = gvsThuocKhoa[index % gvsThuocKhoa.length];
                banDoChuyenMonGV[mh.maMH] = gvChuyenTrach.maGV;
            }
        });

        console.log("   📌 Cấu hình chuyên môn mẫu:", Object.entries(banDoChuyenMonGV).slice(0, 5));

        // Khai báo Ma trận Lộ trình để thuật toán bốc môn theo Học kỳ
        const loTrinhMonHoc = {
            CNTT: {
                1: ["BAS1101", "BAS1201", "BAS1301", "BAS1401", "INT1101"],
                2: ["BAS1102", "BAS1226", "BAS1302", "BAS1402", "BAS1403", "INT1202"],
                3: ["BAS1103", "BAS1203", "BAS1303", "BAS1106", "INT1306", "INT1332"],
                4: ["BAS1104", "BAS1204", "BAS1227", "INT1408", "INT1412", "INT1421"],
                5: ["BAS1105", "BAS1224", "INT1416", "INT1420", "INT1425", "INT1470"],
                6: ["BAS1107", "INT1440", "INT1441", "INT1450", "INT1462"],
                7: ["INT1426", "INT1432", "INT1451", "INT1452", "INT1453", "INT1461"],
                8: ["INT1460", "INT1498", "INT1499"]
            },
            ATTT: {
                1: ["BAS1101", "BAS1201", "BAS1301", "BAS1401", "ATT1201"],
                2: ["BAS1102", "BAS1226", "BAS1302", "BAS1402", "BAS1403", "ATT1301"],
                3: ["BAS1103", "BAS1203", "BAS1303", "BAS1106", "ATT1302", "ATT1401"],
                4: ["BAS1104", "BAS1204", "BAS1227", "ATT1402", "ATT1406"],
                5: ["BAS1105", "BAS1224", "ATT1403", "ATT1405", "ATT1407"],
                6: ["BAS1107", "ATT1410", "ATT1415", "ATT1416", "ATT1420"],
                7: ["ATT1421", "ATT1422", "ATT1430", "ATT1431", "ATT1432", "ATT1435"],
                8: ["ATT1440", "ATT1498", "ATT1499"]
            },
            DTVT: {
                1: ["BAS1101", "BAS1201", "BAS1301", "BAS1401", "DTV1201"],
                2: ["BAS1102", "BAS1226", "BAS1302", "BAS1402", "BAS1403", "DTV1202"],
                3: ["BAS1103", "BAS1203", "BAS1303", "BAS1106", "DTV1301", "DTV1302"],
                4: ["BAS1104", "BAS1204", "BAS1227", "DTV1303", "DTV1401", "DTV1402"],
                5: ["BAS1105", "BAS1224", "DTV1405", "DTV1409", "DTV1412", "DTV1417"],
                6: ["BAS1107", "DTV1403", "DTV1415", "DTV1416", "DTV1420"],
                7: ["DTV1406", "DTV1410", "DTV1421", "DTV1422", "DTV1425", "DTV1431", "DTV1432"],
                8: ["DTV1430", "DTV1498", "DTV1499"]
            },
            KT: {
                1: ["BAS1101", "BAS1201", "BAS1301", "BAS1401", "KTE1201"],
                2: ["BAS1102", "BAS1226", "BAS1302", "BAS1402", "BAS1403", "KTE1202"],
                3: ["BAS1103", "BAS1203", "BAS1303", "BAS1106", "KTE1301", "KTE1302"],
                4: ["BAS1104", "BAS1204", "BAS1227", "KTE1303", "KTE1401"],
                5: ["BAS1105", "BAS1224", "KTE1402", "KTE1404", "KTE1405", "KTE1410"],
                6: ["BAS1107", "KTE1406", "KTE1415", "KTE1420", "KTE1421"],
                7: ["KTE1411", "KTE1416", "KTE1422", "KTE1430", "KTE1431", "KTE1432"],
                8: ["KTE1440", "KTE1498", "KTE1499"]
            }
        };

        console.log("🔄 8. Tiến hành mở lớp học phần và xếp lịch học...");
        const bxhLopHP = {}; 
        const dataLopHP = [];
        const dataDangKy = [];
        const dataDiem = [];
        const lopEnrollmentCount = {};

        for (const sv of dsSinhVien) {
            const nganh = sv.maNganh;
            const khoaHoc = sv.khoaHoc; // 2022, 2023, 2024, 2025
            
            // Đếm số kỳ học tối đa dựa trên thời gian thực tế của khóa học
            let soHocKyToiDa = 0;
            if (khoaHoc === 2022) soHocKyToiDa = 8;
            else if (khoaHoc === 2023) soHocKyToiDa = 6;
            else if (khoaHoc === 2024) soHocKyToiDa = 4;
            else if (khoaHoc === 2025) soHocKyToiDa = 2;

            for (let hk = 1; hk <= soHocKyToiDa; hk++) {
                // Tính năm học động (Ví dụ: Khóa 2025 học kỳ 1,2 rơi vào năm "2025-2026")
                const namThuMay = Math.ceil(hk / 2); 
                const namBatDauHocKy = khoaHoc + (namThuMay - 1);
                const namKetThucHocKy = namBatDauHocKy + 1;
                const namHocString = `${namBatDauHocKy}-${namKetThucHocKy}`; 
                
                const hocKyHeThong = hk % 2 !== 0 ? 1 : 2;

                // CHỈ giữ trống điểm cho Học kỳ 2 của năm hiện tại 2025-2026
                const laHocKyMoiNhatHienTai = (namHocString === "2025-2026" && hocKyHeThong === 2);

                const cacMonHocTrongKy = loTrinhMonHoc[nganh][hk] || [];

                const maxCapacity = 40;
                for (const maMH of cacMonHocTrongKy) {
                    const namVietTat = String(namBatDauHocKy).slice(-2);
                    
                    let index = 1;
                    let maLopHP;
                    while (true) {
                        const idxStr = String(index).padStart(2, '0');
                        const tempMaLop = `LHP${namVietTat}${hocKyHeThong}${maMH}${idxStr}`;
                        const currentEnrollment = lopEnrollmentCount[tempMaLop] || 0;
                        if (currentEnrollment < maxCapacity) {
                            maLopHP = tempMaLop;
                            break;
                        }
                        index++;
                    }
                    lopEnrollmentCount[maLopHP] = (lopEnrollmentCount[maLopHP] || 0) + 1;

                    // 💥 ĐÂY LÀ NƠI PHÂN CÔNG GIẢNG VIÊN KHỚP NHAU:
                    // Tra cứu trực tiếp mã GV phụ trách từ `banDoChuyenMonGV` đã quét ở bước trên!
                    let maGVPhuTrach = banDoChuyenMonGV[maMH];
                    
                    // Dự phòng rủi ro nếu môn học đó chưa được map
                    if (!maGVPhuTrach) {
                        const gvThayTe = dsGiangVien.find(g => g.khoa === anhXaMonSangKhoa[nganh]) || dsGiangVien[0];
                        maGVPhuTrach = gvThayTe.maGV;
                    }

                    // Nếu lớp học phần chưa được khởi tạo bởi SV trước, tiến hành push vào mảng
                    if (!bxhLopHP[maLopHP]) {
                        dataLopHP.push({
                            maLopHP: maLopHP,
                            maMH: maMH,
                            maGV: maGVPhuTrach, // Giảng viên chuẩn khoa (Cơ bản / Chuyên ngành)
                            hocKy: hocKyHeThong,
                            namHoc: namHocString,
                            phongHoc: `A2-30${Math.floor(Math.random() * 9) + 1}`,
                            thu: Math.floor(Math.random() * 5) + 2,
                            tietBatDau: Math.random() > 0.5 ? 1 : 6,
                            tietKetThuc: Math.random() > 0.5 ? 4 : 9,
                            siSoToiDa: maxCapacity,
                            siSoHienTai: 0
                        });
                        bxhLopHP[maLopHP] = true;
                    }

                    // Push đăng ký học phần
                    dataDangKy.push({
                        maLopHP: maLopHP,
                        mssv: sv.mssv,
                        trangThai: "ChapNhan",
                    });

                    // Cấp điểm
                    if (laHocKyMoiNhatHienTai) {
                        dataDiem.push({
                            mssv: sv.mssv,
                            maLopHP: maLopHP,
                            diemCC: null,
                            diemGK: null,
                            diemCK: null,
                            diemTB: null,
                            XepLoai: null,
                            TrangThai: "ChuaCongBo"
                        });
                    } else {
                        const cc = Math.floor(Math.random() * 3) + 8; 
                        const gk = parseFloat((Math.random() * 6 + 4).toFixed(1)); 
                        const ck = parseFloat((Math.random() * 6 + 4).toFixed(1)); 
                        const tb = parseFloat((cc * 0.1 + gk * 0.2 + ck * 0.7).toFixed(1));

                        let xl = "F";
                        if (tb >= 8.5) xl = "A";
                        else if (tb >= 7.0) xl = "B";
                        else if (tb >= 5.5) xl = "C";
                        else if (tb >= 4.0) xl = "D";

                        dataDiem.push({
                            mssv: sv.mssv,
                            maLopHP: maLopHP,
                            diemCC: cc,
                            diemGK: gk,
                            diemCK: ck,
                            diemTB: tb,
                            XepLoai: xl,
                            TrangThai: "DaCongBo"
                        });
                    }
                }
            }
        }

        console.log(`🚀 Đang nạp ${dataLopHP.length} Lớp Học Phần mới vào database...`);
        await db.LopHP.bulkCreate(dataLopHP, { chunkSize: 500 });

        console.log(`🚀 Đang nạp ${dataDangKy.length} bản ghi Đăng Ký Môn Học...`);

        const batchSize = 500; 
        for (let i = 0; i < dataDangKy.length; i += batchSize) {
            const batch = dataDangKy.slice(i, i + batchSize);
            
            const values = batch.map(d => 
                `('${d.maLopHP}', '${d.mssv}', 'ChapNhan')`
            ).join(',');

            await sequelize.query(`
                INSERT INTO DangKyHoc (maLopHP, mssv, trangThai)
                VALUES ${values}
            `);
            
            console.log(`   ✅ Đã nạp batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(dataDangKy.length/batchSize)}`);
        }

        console.log(`🚀 Đang nạp ${dataDiem.length} bảng Điểm chi tiết...`);
        const batchSizeDiem = 500;
        for (let i = 0; i < dataDiem.length; i += batchSizeDiem) {
            const batch = dataDiem.slice(i, i + batchSizeDiem);
            
            const values = batch.map(d => {
                const diemCC = d.diemCC !== null ? d.diemCC : 'NULL';
                const diemGK = d.diemGK !== null ? d.diemGK : 'NULL';
                const diemCK = d.diemCK !== null ? d.diemCK : 'NULL';
                const diemTB = d.diemTB !== null ? d.diemTB : 'NULL';
                const xl      = d.XepLoai !== null ? `'${d.XepLoai}'` : 'NULL';
                const trangThai = d.TrangThai ? `'${d.TrangThai}'` : `'ChuaCongBo'`;

                return `('${d.mssv}', '${d.maLopHP}', ${diemCC}, ${diemGK}, ${diemCK}, ${diemTB}, ${xl}, ${trangThai})`;
            }).join(',');

            await sequelize.query(`
                INSERT INTO Diem (mssv, maLopHP, diemCC, diemGK, diemCK, diemTB, XepLoai, TrangThai)
                VALUES ${values}
            `);
            
            console.log(`   ✅ Đã nạp batch Điểm ${Math.floor(i / batchSizeDiem) + 1} / ${Math.ceil(dataDiem.length / batchSizeDiem)}`);
        }

        console.log("🔄 9. Đồng bộ hóa sĩ số lớp học phần...");
        await sequelize.query(`
            UPDATE LopHP 
            SET siSoHienTai = (
                SELECT COUNT(*) FROM DangKyHoc WHERE DangKyHoc.maLopHP = LopHP.maLopHP
            )
        `);
        // Đảm bảo sĩ số tối đa lớn hơn sĩ số hiện tại để có thể đăng ký thử nghiệm
        await sequelize.query(`
            UPDATE LopHP
            SET siSoToiDa = CASE WHEN siSoToiDa <= siSoHienTai THEN siSoHienTai + 20 ELSE siSoToiDa END
        `);
       
        // Đợt đăng ký tín chỉ kỳ hiện tại
        console.log("🔄 Tạo đợt đăng ký...");
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,khoaHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (1,N'2024-2025','2022','2024-08-01','2024-08-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,khoaHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (2,N'2024-2025','2022','2025-01-01','2025-01-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,khoaHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (1,N'2025-2026','2023','2025-08-01','2025-08-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,khoaHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (2,N'2025-2026','2022','2026-01-01','2026-06-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,khoaHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (1,N'2026-2027','2023','2026-08-01','2026-08-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,khoaHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (1,N'2026-2027','2024','2026-09-01','2026-09-30',25)`);
        console.log("   ✅ 4 đợt đăng ký");

        console.log("🔄 Tạo khung chương trình đào tạo cho các khóa...");
        for (const [maNganh, lộTrình] of Object.entries(loTrinhMonHoc)) {
            for (const khoa of ["2022"]) {
                const [ctdtResult] = await sequelize.query(`INSERT INTO ChuongTrinhDaoTao (maNganh, khoaApDung) OUTPUT INSERTED.id VALUES (N'${maNganh}', N'${khoa}')`);
                const ctdtId = ctdtResult[0].id;
                
                for (const [hk, danhSachMon] of Object.entries(lộTrình)) {
                    const hocKyGoiY = parseInt(hk);
                    for (const maMH of danhSachMon) {
                        const [mhCheck] = await sequelize.query(`SELECT 1 FROM MonHoc WHERE maMH = N'${maMH}'`);
                        if (mhCheck.length > 0) {
                            await sequelize.query(`INSERT INTO ChiTietChuongTrinh (chuongTrinhID, maMH, hocKyGoiY) VALUES (${ctdtId}, N'${maMH}', ${hocKyGoiY})`);
                        }
                    }
                }
            }
        }
        console.log("   ✅ Đã nạp xong chương trình đào tạo mẫu");

        console.log("\n" + "=".repeat(65));
        console.log("🎉 KHỞI TẠO KHUNG CHƯƠNG TRÌNH ĐÀO TẠO HOÀN TẤT");
        console.log("=".repeat(65));
        process.exit(0);
    } catch (err) {
        console.error("❌ Thất bại! Lỗi:", err);
        process.exit(1);
    }
}

seed();
