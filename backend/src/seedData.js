// seedData.js — Dữ liệu mẫu 2 năm học, 100 SV
const hoList = ["Nguyễn","Trần","Lê","Phạm","Hoàng","Huỳnh","Phan","Vũ","Võ","Đặng","Bùi","Đỗ","Hồ","Ngô","Dương","Lý"];
const demList = ["Văn","Thị","Minh","Đức","Hoàng","Thanh","Quốc","Anh","Hữu","Ngọc","Xuân","Thu","Phương","Bảo","Tấn","Hồng"];
const tenListNam = ["An","Bình","Cường","Dũng","Đạt","Hải","Hùng","Khoa","Long","Minh","Nam","Phúc","Quân","Sơn","Tài","Thắng","Toàn","Trung","Tuấn","Vinh","Bảo","Duy","Hiếu","Kiên","Lâm"];
const tenListNu = ["Anh","Chi","Dung","Giang","Hà","Hạnh","Hoa","Hương","Lan","Linh","Mai","My","Ngân","Ngọc","Nhung","Phương","Quyên","Thảo","Trang","Vy","Châu","Diệu","Huyền","Khánh","Ly"];

function genStudents(khoaYear, startIdx, count) {
  const result = [];
  for (let i = 0; i < count; i++) {
    const idx = startIdx + i;
    const mssv = `SV${String(idx).padStart(3,"0")}`;
    const isFemale = i % 3 === 1;
    const ho = hoList[(i*7+idx)%hoList.length];
    const dem = isFemale ? demList[(i*3+1)%demList.length] : demList[(i*5)%demList.length];
    const ten = isFemale ? tenListNu[i%tenListNu.length] : tenListNam[i%tenListNam.length];
    const lopNum = (i%3)+1;
    const kh = khoaYear.toString().slice(2);
    result.push({ mssv, hoTen:`${ho} ${dem} ${ten}`, lop:`CNTT0${lopNum}-K${kh}`, khoaHoc:`${khoaYear}-${khoaYear+4}` });
  }
  return result;
}

const svK2024 = genStudents(2024, 1, 50);
const svK2025 = genStudents(2025, 51, 50);

// Student grade profiles (deterministic based on index)
const profiles = {};
[...svK2024,...svK2025].forEach((sv,i) => {
  const base = 5 + (((i*7+3)%50)/50)*5; // 5.0 - 10.0
  profiles[sv.mssv] = [Math.min(10,base+0.5), Math.min(10,base-0.3), Math.min(10,base)];
});

module.exports = {
  monHocs: [
    {maMH:"CS101",tenMH:"Nhập môn lập trình",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"MA101",tenMH:"Toán cao cấp 1",soTinChi:3,tyLeCC:0.1,tyLeGK:0.4,tyLeCK:0.5},
    {maMH:"PH101",tenMH:"Vật lý đại cương",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"ENG101",tenMH:"Tiếng Anh 1",soTinChi:2,tyLeCC:0.2,tyLeGK:0.3,tyLeCK:0.5},
    {maMH:"CS105",tenMH:"Toán rời rạc",soTinChi:3,tyLeCC:0.1,tyLeGK:0.4,tyLeCK:0.5},
    {maMH:"CS103",tenMH:"Kỹ thuật lập trình",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"MA102",tenMH:"Toán cao cấp 2",soTinChi:3,tyLeCC:0.1,tyLeGK:0.4,tyLeCK:0.5},
    {maMH:"CS104",tenMH:"Cấu trúc dữ liệu và giải thuật",soTinChi:4,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"ENG102",tenMH:"Tiếng Anh 2",soTinChi:2,tyLeCC:0.2,tyLeGK:0.3,tyLeCK:0.5},
    {maMH:"MA103",tenMH:"Xác suất thống kê",soTinChi:3,tyLeCC:0.1,tyLeGK:0.4,tyLeCK:0.5},
    {maMH:"CS201",tenMH:"Cơ sở dữ liệu",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"CS202",tenMH:"Lập trình hướng đối tượng",soTinChi:4,tyLeCC:0.2,tyLeGK:0.3,tyLeCK:0.5},
    {maMH:"CS203",tenMH:"Mạng máy tính",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"CS204",tenMH:"Hệ điều hành",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"CS205",tenMH:"Phân tích thiết kế HTTT",soTinChi:3,tyLeCC:0.2,tyLeGK:0.3,tyLeCK:0.5},
    {maMH:"CS206",tenMH:"Công nghệ phần mềm",soTinChi:3,tyLeCC:0.2,tyLeGK:0.3,tyLeCK:0.5},
    {maMH:"CS207",tenMH:"Lập trình Web",soTinChi:4,tyLeCC:0.2,tyLeGK:0.2,tyLeCK:0.6},
    {maMH:"CS208",tenMH:"Trí tuệ nhân tạo",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"CS209",tenMH:"An toàn thông tin",soTinChi:3,tyLeCC:0.1,tyLeGK:0.3,tyLeCK:0.6},
    {maMH:"CS210",tenMH:"Đồ án chuyên ngành",soTinChi:3,tyLeCC:0.2,tyLeGK:0.2,tyLeCK:0.6},
  ],
  tienQuyet: [
    ["MA102","MA101"],["CS103","CS101"],["CS104","CS101"],["ENG102","ENG101"],
    ["CS201","CS104"],["CS202","CS103"],["CS204","CS201"],
    ["CS206","CS202"],["CS207","CS201"],["CS208","CS202"],["CS210","CS206"],
  ],
  giangViens: [
    {maGV:"GV001",hoTen:"Nguyễn Văn An",khoa:"Công nghệ thông tin"},
    {maGV:"GV002",hoTen:"Trần Thị Bình",khoa:"Công nghệ thông tin"},
    {maGV:"GV003",hoTen:"Lê Hoàng Cường",khoa:"Khoa học máy tính"},
  ],
  sinhViens: [...svK2024, ...svK2025],
  svK2024, svK2025,
  // [maLopHP, maMH, maGV, hocKy, namHoc, phong, thu, tBD, tKT, max, current_placeholder]
  lopHPs: [
    // 2024-2025 HK1 — CS101,MA101 có 2 lớp
    ["CS101-01","CS101","GV001",1,"2024-2025","A301",2,1,3,30,0],
    ["CS101-02","CS101","GV002",1,"2024-2025","A302",4,1,3,30,0],
    ["MA101-01","MA101","GV003",1,"2024-2025","B201",3,1,3,50,0],
    ["PH101-01","PH101","GV003",1,"2024-2025","C101",4,4,6,50,0],
    ["ENG101-01","ENG101","GV002",1,"2024-2025","D101",5,4,5,50,0],
    ["CS105-01","CS105","GV001",1,"2024-2025","A303",6,1,3,50,0],
    // 2024-2025 HK2 — CS103,CS104 có 2 lớp
    ["CS103-01","CS103","GV001",2,"2024-2025","A301",2,1,3,30,0],
    ["CS103-02","CS103","GV002",2,"2024-2025","A302",4,1,3,30,0],
    ["MA102-01","MA102","GV003",2,"2024-2025","B201",3,1,3,50,0],
    ["CS104-01","CS104","GV001",2,"2024-2025","A303",5,1,4,30,0],
    ["CS104-02","CS104","GV002",2,"2024-2025","A304",6,1,4,30,0],
    ["ENG102-01","ENG102","GV002",2,"2024-2025","D101",3,4,5,50,0],
    ["MA103-01","MA103","GV003",2,"2024-2025","B202",4,4,6,50,0],
    // 2025-2026 HK1 — K2025 năm nhất + K2024 năm hai — CS101,CS201 có 2 lớp
    ["CS101-03","CS101","GV001",1,"2025-2026","A301",2,1,3,30,0],
    ["CS101-04","CS101","GV002",1,"2025-2026","A302",4,1,3,30,0],
    ["MA101-02","MA101","GV003",1,"2025-2026","B201",3,1,3,50,0],
    ["PH101-02","PH101","GV003",1,"2025-2026","C101",5,4,6,50,0],
    ["ENG101-02","ENG101","GV002",1,"2025-2026","D101",6,4,5,50,0],
    ["CS105-02","CS105","GV001",1,"2025-2026","A303",6,1,3,50,0],
    ["CS201-01","CS201","GV002",1,"2025-2026","B301",2,4,6,30,0],
    ["CS201-02","CS201","GV001",1,"2025-2026","B302",4,4,6,30,0],
    ["CS202-01","CS202","GV001",1,"2025-2026","A401",3,4,7,50,0],
    ["CS203-01","CS203","GV002",1,"2025-2026","B303",5,1,3,50,0],
    ["CS204-01","CS204","GV003",1,"2025-2026","C201",2,7,9,50,0],
    ["CS205-01","CS205","GV002",1,"2025-2026","B304",6,7,9,50,0],
    // 2025-2026 HK2 — CS103,CS206 có 2 lớp
    ["CS103-03","CS103","GV001",2,"2025-2026","A301",2,1,3,30,0],
    ["CS103-04","CS103","GV002",2,"2025-2026","A302",4,1,3,30,0],
    ["MA102-02","MA102","GV003",2,"2025-2026","B201",3,1,3,50,0],
    ["CS104-03","CS104","GV001",2,"2025-2026","A303",5,1,4,50,0],
    ["ENG102-02","ENG102","GV002",2,"2025-2026","D101",3,4,5,50,0],
    ["MA103-02","MA103","GV003",2,"2025-2026","B202",4,4,6,50,0],
    ["CS206-01","CS206","GV001",2,"2025-2026","A401",2,4,6,30,0],
    ["CS206-02","CS206","GV002",2,"2025-2026","A402",6,4,6,30,0],
    ["CS207-01","CS207","GV001",2,"2025-2026","A403",4,4,7,50,0],
    ["CS208-01","CS208","GV002",2,"2025-2026","B301",5,4,6,50,0],
    ["CS209-01","CS209","GV003",2,"2025-2026","C201",2,7,9,50,0],
    ["CS210-01","CS210","GV001",2,"2025-2026","A404",6,7,9,50,0],
  ],
  // Generate enrollments: split students into 2 groups for 2-section subjects
  genEnrollments() {
    const g1_24 = svK2024.slice(0,25).map(s=>s.mssv);
    const g2_24 = svK2024.slice(25).map(s=>s.mssv);
    const all_24 = svK2024.map(s=>s.mssv);
    const g1_25 = svK2025.slice(0,25).map(s=>s.mssv);
    const g2_25 = svK2025.slice(25).map(s=>s.mssv);
    const all_25 = svK2025.map(s=>s.mssv);
    return [
      // 2024-2025 HK1
      ["CS101-01",g1_24,"2024-08-15"],["CS101-02",g2_24,"2024-08-15"],
      ["MA101-01",all_24,"2024-08-15"],["PH101-01",all_24,"2024-08-15"],
      ["ENG101-01",all_24,"2024-08-15"],["CS105-01",all_24,"2024-08-15"],
      // 2024-2025 HK2
      ["CS103-01",g1_24,"2025-01-10"],["CS103-02",g2_24,"2025-01-10"],
      ["MA102-01",all_24,"2025-01-10"],
      ["CS104-01",g1_24,"2025-01-10"],["CS104-02",g2_24,"2025-01-10"],
      ["ENG102-01",all_24,"2025-01-10"],["MA103-01",all_24,"2025-01-10"],
      // 2025-2026 HK1 — K2025
      ["CS101-03",g1_25,"2025-08-15"],["CS101-04",g2_25,"2025-08-15"],
      ["MA101-02",all_25,"2025-08-15"],["PH101-02",all_25,"2025-08-15"],
      ["ENG101-02",all_25,"2025-08-15"],["CS105-02",all_25,"2025-08-15"],
      // 2025-2026 HK1 — K2024
      ["CS201-01",g1_24,"2025-08-15"],["CS201-02",g2_24,"2025-08-15"],
      ["CS202-01",all_24,"2025-08-15"],["CS203-01",all_24,"2025-08-15"],
      ["CS204-01",all_24,"2025-08-15"],["CS205-01",all_24,"2025-08-15"],
      // 2025-2026 HK2 — K2025
      ["CS103-03",g1_25,"2026-01-10"],["CS103-04",g2_25,"2026-01-10"],
      ["MA102-02",all_25,"2026-01-10"],["CS104-03",all_25,"2026-01-10"],
      ["ENG102-02",all_25,"2026-01-10"],["MA103-02",all_25,"2026-01-10"],
      // 2025-2026 HK2 — K2024
      ["CS206-01",g1_24,"2026-01-10"],["CS206-02",g2_24,"2026-01-10"],
      ["CS207-01",all_24,"2026-01-10"],["CS208-01",all_24,"2026-01-10"],
      ["CS209-01",all_24,"2026-01-10"],["CS210-01",all_24,"2026-01-10"],
    ];
  },
  studentProfiles: profiles,
  publishedSemesters: ["1-2024-2025","2-2024-2025","1-2025-2026"],
  currentSemester: "2-2025-2026",
};
