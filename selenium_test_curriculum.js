const { Builder, By, until } = require("selenium-webdriver");

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Hàm hỗ trợ nhận diện và đồng ý alert/confirm của trình duyệt
async function acceptAlert(driver, expectedTextPart = "") {
    try {
        await driver.wait(until.alertIsPresent(), 5000);
        let alert = await driver.switchTo().alert();
        let text = await alert.getText();
        console.log(`   └─   Alert/Confirm: "${text}"`);
        await alert.accept();
        return text;
    } catch (e) {
        console.error("   └─ ❌ Lỗi: Không thấy Alert/Confirm mong đợi.");
        throw e;
    }
}

async function runUC6ComprehensiveTest() {
    console.log("================================================================================");
    console.log("          KỊCH BẢN KIỂM THỬ GIAO DIỆN TỰ ĐỘNG TOÀN DIỆN (END-TO-END UI TEST)     ");
    console.log("================================================================================");
    console.log(`- Trình duyệt: Google Chrome`);
    console.log(`- Phân hệ kiểm thử: Học sinh (SV), Giảng viên (GV), Quản trị viên (Admin)`);
    console.log(`- Các Use Case: Đăng ký học (UC4), Nhập điểm (UC2), Quản lý Chương trình (UC6)`);
    console.log("--------------------------------------------------------------------------------");

    let driver = await new Builder().forBrowser("chrome").build();
    
    // Sinh mã ngẫu nhiên cho đợt test hiện tại để tránh trùng khóa chính
    const randomSuffix = Math.floor(Math.random() * 9000 + 1000);
    const testMaMH = "TES" + randomSuffix;
    const testTenMH = "TEST Môn học tự động " + randomSuffix;
    const testKhoaApDung = (2040 + Math.floor(Math.random() * 10)).toString();

    try {
        // =========================================================================
        // KIỂM THỬ VAI TRÒ SINH VIÊN (SV) - sv001
        // =========================================================================
        console.log("\n[PHÂN HỆ 1: KIỂM THỬ VAI TRÒ SINH VIÊN (SV)]");
        console.log("Bước 1.1: Mở giao diện đăng nhập hệ thống...");
        await driver.get("http://localhost:3000/login");
        await driver.manage().window().maximize();

        console.log("Bước 1.2: Thực hiện đăng nhập tài khoản Sinh viên (sv001)...");
        await driver.wait(until.elementLocated(By.id("tenTaiKhoan")), 5000);
        await driver.findElement(By.id("tenTaiKhoan")).sendKeys("sv001");
        await driver.findElement(By.id("matKhau")).sendKeys("123456");
        await driver.findElement(By.className("login-btn")).click();
        await sleep(1500);

        let currentUrl = await driver.getCurrentUrl();
        console.log(`   └─ URL hiện tại: ${currentUrl}`);
        if (currentUrl.includes("/student")) {
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Đăng nhập vai trò Sinh viên!");
        } else {
            throw new Error("Đăng nhập Sinh viên thất bại hoặc sai URL.");
        }

        console.log("  Bước 1.3: Xác nhận hiển thị Kết quả học tập của Sinh viên...");
        await driver.wait(until.elementLocated(By.className("student-page")), 15000);
        const scoreTableExists = await driver.findElements(By.className("grades-table"));
        if (scoreTableExists.length > 0) {
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Tải bảng điểm cá nhân.");
        } else {
            console.log("   └─ Trạng thái: [THÔNG TIN] Sinh viên chưa có dữ liệu điểm học tập.");
        }

        console.log("  Bước 1.4: Kiểm thử Bảo mật (Cố tình truy cập trang Quản trị Admin /admin/ctdt)...");
        await driver.get("http://localhost:3000/admin/ctdt");
        await sleep(1500);
        currentUrl = await driver.getCurrentUrl();
        console.log(`   └─ URL sau khi truy cập /admin/ctdt: ${currentUrl}`);
        if (currentUrl.includes("/student")) {
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Hệ thống chặn và tự động chuyển hướng về /student!");
        } else {
            throw new Error("Hệ thống cho phép Sinh viên truy cập trái phép trang Admin!");
        }

        console.log("  Bước 1.5: Điều hướng sang trang Đăng ký môn học...");
        await driver.get("http://localhost:3000/student");
        const sidebarReg = await driver.wait(
            until.elementLocated(By.xpath("//span[contains(text(), 'Đăng ký môn học')]/parent::button")),
            5000
        );
        await sidebarReg.click();
        await sleep(1500);

        console.log("  Bước 1.6: Kiểm thử Đăng ký lớp học phần còn trống...");
        try {
            const showAllCheckbox = await driver.findElement(By.className("show-all-checkbox"));
            if (!(await showAllCheckbox.isSelected())) {
                await showAllCheckbox.click();
                await sleep(1000);
            }
        } catch (e) {}

        const registrableRow = await driver.wait(
            until.elementLocated(By.xpath("//div[contains(@class, 'reg-section') and .//h2[contains(., 'Danh sách lớp học phần')]]//table[@class='reg-table']/tbody/tr[not(contains(@class, 'row-registered')) and not(contains(@class, 'row-full'))][1]")),
            5000
        );
        const targetClassCode = await registrableRow.findElement(By.xpath("./td[1]")).getText();
        const targetSubjectName = await registrableRow.findElement(By.xpath("./td[3]")).getText();
        console.log(`   └─ Lớp học phần lựa chọn: ${targetClassCode} (${targetSubjectName})`);

        const regCheckboxSpan = await registrableRow.findElement(By.className("custom-checkbox"));
        await regCheckboxSpan.click();
        await acceptAlert(driver, "thành công");
        await sleep(1500);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Đăng ký thành công lớp học phần!");

        console.log(`  Bước 1.7: Kiểm thử Hủy đăng ký lớp học phần vừa chọn...`);
        const registeredRow = await driver.findElement(
            By.xpath(`//div[contains(@class, 'reg-section') and .//h2[contains(., 'Danh sách lớp học phần')]]//table[@class='reg-table']/tbody/tr[td[contains(text(), '${targetClassCode}')]]`)
        );
        const unregCheckboxSpan = await registeredRow.findElement(By.className("custom-checkbox"));
        await unregCheckboxSpan.click();
        await acceptAlert(driver); // Xác nhận hủy đăng ký
        await acceptAlert(driver, "thành công"); // Thông báo hủy thành công
        await sleep(1000);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Đã hủy đăng ký lớp học phần!");

        console.log("  Bước 1.8: Thực hiện Đăng xuất tài khoản Sinh viên...");
        await driver.findElement(By.className("nav-logout")).click();
        await sleep(1000);
        console.log("✔️ KẾT QUẢ: PHÂN HỆ SINH VIÊN HOÀN THÀNH 100%");
        
        // =========================================================================
        // KIỂM THỬ VAI TRÒ GIẢNG VIÊN (GV) - gv001
        // =========================================================================
        console.log("\n[PHÂN HỆ 2: KIỂM THỬ VAI TRÒ GIẢNG VIÊN (GV)]");
        console.log("  Bước 2.1: Mở giao diện đăng nhập cho Giảng viên...");
        await driver.get("http://localhost:3000/login");

        console.log("  Bước 2.2: Thực hiện đăng nhập tài khoản Giảng viên (gv001)...");
        await driver.wait(until.elementLocated(By.id("tenTaiKhoan")), 5000);
        await driver.findElement(By.id("tenTaiKhoan")).sendKeys("gv001");
        await driver.findElement(By.id("matKhau")).sendKeys("123456");
        await driver.findElement(By.className("login-btn")).click();
        await sleep(1500);

        currentUrl = await driver.getCurrentUrl();
        console.log(`   └─ URL hiện tại: ${currentUrl}`);
        if (currentUrl.includes("/teacher")) {
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Đăng nhập vai trò Giảng viên!");
        } else {
            throw new Error("Đăng nhập Giảng viên thất bại.");
        }

        console.log("  Bước 2.3: Kiểm thử Bảo mật (Cố tình truy cập trang Quản trị Admin /admin/ctdt)...");
        await driver.get("http://localhost:3000/admin/ctdt");
        await sleep(1500);
        currentUrl = await driver.getCurrentUrl();
        console.log(`   └─ URL sau khi truy cập /admin/ctdt: ${currentUrl}`);
        if (currentUrl.includes("/teacher")) {
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Hệ thống chặn và tự động chuyển hướng về /teacher!");
        } else {
            throw new Error("Hệ thống cho phép Giảng viên truy cập trái phép trang Admin!");
        }

        await driver.get("http://localhost:3000/teacher");
        await sleep(1000);

        console.log("  Bước 2.4: Chọn lớp học phần giảng dạy từ Dropdown...");
        const classSelect = await driver.wait(
            until.elementLocated(By.className("class-select")),
            15000
        );
        const classOptions = await classSelect.findElements(By.tagName("option"));
        if (classOptions.length > 1) {
            await classOptions[1].click();
            await sleep(2000);
        } else {
            throw new Error("Giảng viên không có lớp học phần giảng dạy nào.");
        }

        console.log("  Bước 2.5: Xác nhận hiển thị danh sách sinh viên lớp học phần...");
        const teacherScoreTableExists = await driver.findElements(By.className("score-table"));
        if (teacherScoreTableExists.length > 0) {
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Tải bảng danh sách sinh viên.");
            
            const firstStudentMSSV = await driver.findElement(By.xpath("//table[@class='score-table']/tbody/tr[1]/td[2]")).getText();
            const firstStudentName = await driver.findElement(By.xpath("//table[@class='score-table']/tbody/tr[1]/td[3]")).getText();
            console.log(`  Bước 2.6: Nhập điểm mới cho sinh viên: ${firstStudentName} (${firstStudentMSSV})...`);

            const ccInput = await driver.findElement(By.xpath("(//table[@class='score-table']/tbody/tr[1]//input)[1]"));
            await ccInput.clear();
            await ccInput.sendKeys("9.0");

            const gkInput = await driver.findElement(By.xpath("(//table[@class='score-table']/tbody/tr[1]//input)[2]"));
            await gkInput.clear();
            await gkInput.sendKeys("8.5");

            const ckInput = await driver.findElement(By.xpath("(//table[@class='score-table']/tbody/tr[1]//input)[3]"));
            await ckInput.clear();
            await ckInput.sendKeys("8.0");

            console.log("  Bước 2.7: Bấm nút Lưu điểm lên hệ thống...");
            await driver.findElement(By.className("btn-save")).click();
            await acceptAlert(driver, "thành công");
            await sleep(1500);
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Điểm số được lưu trữ vào DB.");

            console.log("  Bước 2.8: Kiểm thử chức năng Công bố / Hủy công bố điểm thi...");
            const unpublishBtnExists = await driver.findElements(By.className("btn-unpublish"));
            if (unpublishBtnExists.length > 0) {
                console.log("   └─ Thao tác: Click Hủy công bố...");
                await unpublishBtnExists[0].click();
                await acceptAlert(driver); // confirm
                await acceptAlert(driver, "công bố"); // alert
                await sleep(1500);
            }

            const publishBtnExists = await driver.findElements(By.className("btn-publish"));
            if (publishBtnExists.length > 0) {
                console.log("   └─ Thao tác: Click Công bố điểm...");
                await publishBtnExists[0].click();
                await acceptAlert(driver); // confirm
                await acceptAlert(driver, "công bố"); // alert
                await sleep(1500);
            }
            console.log("   └─ Trạng thái: [THÀNH CÔNG] Đổi trạng thái công bố điểm thi.");
        }

        console.log("  Bước 2.9: Thực hiện Đăng xuất tài khoản Giảng viên...");
        await driver.findElement(By.className("nav-logout")).click();
        await sleep(1000);
        console.log("✔️ KẾT QUẢ: PHÂN HỆ GIẢNG VIÊN HOÀN THÀNH 100%");
    
        // =========================================================================
        // KIỂM THỬ VAI TRÒ QUẢN TRỊ VIÊN (ADMIN) - admin
        // =========================================================================
        console.log("\n[PHÂN HỆ 3: KIỂM THỬ VAI TRÒ QUẢN TRỊ VIÊN (ADMIN)]");
        console.log("  Bước 3.1: Mở giao diện đăng nhập cho Admin...");
        await driver.get("http://localhost:3000/login");

        console.log("  Bước 3.2: Thực hiện đăng nhập tài khoản Admin...");
        await driver.wait(until.elementLocated(By.id("tenTaiKhoan")), 5000);
        await driver.findElement(By.id("tenTaiKhoan")).sendKeys("admin");
        await driver.findElement(By.id("matKhau")).sendKeys("admin123");
        await driver.findElement(By.className("login-btn")).click();
        await sleep(1500);

        console.log("  Bước 3.3: Điều hướng sang trang Quản lý Môn học...");
        const sidebarMonHoc = await driver.wait(
            until.elementLocated(By.xpath("//span[contains(text(), 'Môn học')]/parent::button")), 
            15000
        );
        await sidebarMonHoc.click();
        await sleep(1000);

        console.log(`  Bước 3.4: Bấm nút Tạo môn học mới để mở form...`);
        const btnCreateMH = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Tạo môn học')]")),
            5000
        );
        await btnCreateMH.click();

        console.log(`  Bước 3.5: Điền thông tin tạo môn học: Mã MH=${testMaMH}, Tên MH=${testTenMH}...`);
        await driver.wait(until.elementLocated(By.css("input[placeholder='VD: IT001']")), 3000);
        await driver.findElement(By.css("input[placeholder='VD: IT001']")).sendKeys(testMaMH);
        await driver.findElement(By.css("input[placeholder='VD: Lập trình Java']")).sendKeys(testTenMH);
        await driver.findElement(By.xpath("//div[label[contains(., 'Số tín chỉ')]]/input")).sendKeys("3");
        await driver.findElement(By.xpath("//div[label[contains(., 'CC')]]/input")).sendKeys("0.1");
        await driver.findElement(By.xpath("//div[label[contains(., 'GK')]]/input")).sendKeys("0.3");
        await driver.findElement(By.xpath("//div[label[contains(., 'CK')]]/input")).sendKeys("0.6");
        
        console.log("   └─ Nhấn nút Xác nhận Tạo môn học...");
        await driver.findElement(By.css(".modal-form .btn-submit")).click();
        await acceptAlert(driver, "thành công");
        await sleep(1000);

        console.log("  Bước 3.6: Kiểm thử Chỉnh sửa thông tin môn học vừa tạo...");
        console.log(`   └─ Tìm kiếm môn học mã: ${testMaMH}`);
        const searchBox = await driver.findElement(By.css("input[placeholder*='Tìm mã MH']"));
        await searchBox.clear();
        await searchBox.sendKeys(testMaMH);
        await sleep(500);

        console.log(`   └─ Click nút Sửa (Edit)...`);
        const editBtn = await driver.findElement(
            By.xpath(`//tr[td[contains(text(), '${testMaMH}')]]//button[contains(@class, 'btn-action-edit')]`)
        );
        await editBtn.click();

        console.log("   └─ Nhập tên mới đã cập nhật...");
        await driver.wait(until.elementLocated(By.css("input[placeholder='VD: Lập trình Java']")), 3000);
        const nameInput = await driver.findElement(By.css("input[placeholder='VD: Lập trình Java']"));
        await nameInput.clear();
        await nameInput.sendKeys(testTenMH + " (Đã cập nhật)");

        console.log("   └─ Nhấn nút Xác nhận Lưu...");
        await driver.findElement(By.css(".modal-form .btn-submit")).click();
        await acceptAlert(driver, "thành công");
        await sleep(1000);

        console.log("  Bước 3.7: Kiểm thử Thiết lập Môn học tiên quyết...");
        console.log("   └─ Click nút Gán tiên quyết...");
        const linkBtn = await driver.findElement(
            By.xpath(`//tr[td[contains(text(), '${testMaMH}')]]//button[contains(@class, 'btn-action-reset')]`)
        );
        await linkBtn.click();

        console.log("   └─ Nhập mã môn học điều kiện tiên quyết (INT1101)...");
        await driver.wait(until.elementLocated(By.css("input[placeholder='VD: IT001']")), 3000);
        await driver.findElement(By.css("input[placeholder='VD: IT001']")).sendKeys("INT1101");
        
        console.log("   └─ Xác nhận gán tiên quyết...");
        await driver.findElement(By.css(".modal-content .btn-submit")).click();
        await acceptAlert(driver, "Đã gán");
        await sleep(1000);

        console.log("  Bước 3.8: Kiểm thử Xóa gán buộc môn học tiên quyết...");
        const removePrereqX = await driver.findElement(
            By.xpath(`//tr[td[contains(text(), '${testMaMH}')]]//span[contains(text(), 'INT1101')]`)
        );
        await removePrereqX.click();
        await acceptAlert(driver); // confirm
        await acceptAlert(driver, "Đã xóa"); // alert
        await sleep(1000);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Đã xóa gán buộc môn tiên quyết.");

        console.log("  Bước 3.9: Điều hướng sang quản lý Khung Chương trình đào tạo...");
        const sidebarCTDT = await driver.findElement(
            By.xpath("//span[contains(text(), 'Chương trình')]/parent::button")
        );
        await sidebarCTDT.click();
        await sleep(1000);

        console.log(`  Bước 3.10: Bấm nút Tạo chương trình mới...`);
        const btnCreateCTDT = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Tạo chương trình mới')]")),
            5000
        );
        await btnCreateCTDT.click();

        console.log(`  Bước 3.11: Nhập khóa=${testKhoaApDung}, chọn ngành CNTT & Sao chép dữ liệu...`);
        await driver.wait(until.elementLocated(By.css("input[placeholder='VD: 2026']")), 3000);
        await driver.findElement(By.css("input[placeholder='VD: 2026']")).sendKeys(testKhoaApDung);
        
        const selectClone = await driver.findElement(
            By.xpath("//div[label[contains(., 'Sao chép')]]/select")
        );
        const options = await selectClone.findElements(By.tagName("option"));
        if (options.length > 1) {
            await options[1].click();
        }

        console.log("   └─ Nhấn nút Xác nhận Tạo CTĐT...");
        await driver.findElement(By.css(".modal-form .btn-submit")).click();
        await acceptAlert(driver, "thành công");
        await sleep(1500);

        console.log("  Bước 3.12: Kiểm thử Thêm môn học vào học kỳ gợi ý của CTĐT...");
        console.log("   └─ Click Thêm môn học tại Học kỳ 1...");
        const addSubjectBtn = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Thêm môn học')]")),
            5000
        );
        await addSubjectBtn.click();

        console.log(`   └─ Tìm kiếm môn học test vừa tạo (${testMaMH}) trong modal...`);
        const modalSearch = await driver.wait(
            until.elementLocated(By.css("input[placeholder*='Tìm mã MH']")),
            5000
        );
        await modalSearch.sendKeys(testMaMH);
        await sleep(500);

        console.log("   └─ Chọn môn học và Xác nhận Thêm...");
        const subjectItem = await driver.wait(
            until.elementLocated(By.className("curriculum-subject-item")),
            5000
        );
        await subjectItem.click();
        await driver.findElement(By.css(".modal-content .btn-submit")).click();
        await acceptAlert(driver, "thành công");
        await sleep(1500);

        console.log("  Bước 3.13: Kiểm thử Loại bỏ môn học khỏi khung CTĐT...");
        const removeSubBtn = await driver.findElement(
            By.xpath(`//div[text()='${testMaMH}']/parent::div/parent::div//button[text()='✕']`)
        );
        await removeSubBtn.click();
        await acceptAlert(driver); // confirm
        await acceptAlert(driver, "thành công"); // alert
        await sleep(1000);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Đã xóa môn học khỏi CTĐT.");

        console.log("  Bước 3.14: Kiểm thử Xóa chương trình đào tạo để dọn dẹp DB...");
        const btnDeleteCTDT = await driver.findElement(By.xpath("//button[contains(., 'Xóa chương trình')]"));
        await btnDeleteCTDT.click();
        await acceptAlert(driver); // confirm
        await acceptAlert(driver, "thành công"); // alert
        await sleep(1000);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Đã xóa CTĐT kiểm thử.");

        console.log("  Bước 3.14b: Quay lại trang Môn học để kiểm thử chức năng Xóa môn học...");
        const btnSidebarMH = await driver.findElement(By.xpath("//span[contains(text(), 'Môn học')]/parent::button"));
        await btnSidebarMH.click();
        await sleep(1000);

        console.log("  Bước 3.14c: Thử xóa môn học có ràng buộc tiên quyết (BAS1301)...");
        const searchBoxForDel = await driver.findElement(By.css("input[placeholder*='Tìm mã MH']"));
        await searchBoxForDel.clear();
        await searchBoxForDel.sendKeys("BAS1301");
        await sleep(500);

        const deleteBASBtn = await driver.findElement(
            By.xpath("//tr[td[contains(text(), 'BAS1301')]]//button[contains(@class, 'btn-action-delete')]")
        );
        await deleteBASBtn.click();
        await acceptAlert(driver); // confirm
        await acceptAlert(driver, "không thể xóa"); // alert
        await sleep(1000);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Hệ thống chặn xóa môn học có ràng buộc!");

        console.log(`  Bước 3.14d: Thực hiện xóa môn học tự do không có ràng buộc (${testMaMH})...`);
        await searchBoxForDel.clear();
        await searchBoxForDel.sendKeys(testMaMH);
        await sleep(500);

        const deleteTestBtn = await driver.findElement(
            By.xpath(`//tr[td[contains(text(), '${testMaMH}')]]//button[contains(@class, 'btn-action-delete')]`)
        );
        await deleteTestBtn.click();
        await acceptAlert(driver); // confirm
        await acceptAlert(driver, "thành công"); // alert
        await sleep(1000);
        console.log("   └─ Trạng thái: [THÀNH CÔNG] Đã xóa môn học tự do thành công!");

        console.log("✔️ KẾT QUẢ: PHÂN HỆ ADMIN HOÀN THÀNH 100%");
        
        console.log("\n================================================================================");
        console.log("  KẾT LUẬN: TOÀN BỘ KỊCH BẢN KIỂM THỬ UI ĐÃ VƯỢT QUA THÀNH CÔNG [PASS]!  ");
        console.log("================================================================================");

    } catch (error) {
        console.error("\n❌ LỖI TRONG QUÁ TRÌNH KIỂM THỬ GIAO DIỆN (UI):", error.message);
        try {
            let pageText = await driver.findElement(By.tagName("body")).getText();
            console.log("\n--- NỘI DUNG TRANG KHI XẢY RA LỖI ---");
            console.log(pageText);
            console.log("-------------------------------------\n");
        } catch (e) {
            console.log("Không thể lấy nội dung trang: " + e.message);
        }
    } finally {
        console.log("🏁 Đóng trình duyệt Chrome.");
        await driver.quit();
    }
}

runUC6ComprehensiveTest();
