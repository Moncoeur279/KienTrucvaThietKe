import { useState, useEffect, useRef } from "react";

/**
 * Lưu và khôi phục số trang phân trang + vị trí cuộn (scroll) của một trang danh sách.
 * Dữ liệu được lưu trong sessionStorage (tự xóa khi đóng tab).
 *
 * @param {string} storageKey - Khóa duy nhất cho mỗi trang (VD: "adminAccounts").
 * @param {boolean} ready - Cờ báo dữ liệu đã render xong, dùng để khôi phục scroll đúng thời điểm.
 * @returns {{ currentPage: number, setCurrentPage: Function }}
 */
export default function usePagePersist(storageKey, ready) {
    const PAGE_KEY = `${storageKey}:page`;
    const SCROLL_KEY = `${storageKey}:scroll`;

    // Khôi phục số trang đã lưu (nếu có) ngay khi khởi tạo state
    const [currentPage, setCurrentPage] = useState(() => {
        const saved = parseInt(sessionStorage.getItem(PAGE_KEY), 10);
        return Number.isNaN(saved) || saved < 1 ? 1 : saved;
    });

    // Lưu số trang mỗi khi thay đổi
    useEffect(() => {
        sessionStorage.setItem(PAGE_KEY, String(currentPage));
    }, [PAGE_KEY, currentPage]);

    // Lưu vị trí cuộn liên tục khi user cuộn trang
    useEffect(() => {
        const onScroll = () => {
            sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [SCROLL_KEY]);

    // Khôi phục vị trí cuộn 1 lần sau khi dữ liệu đã render (trang có đủ chiều cao để cuộn)
    const restoredRef = useRef(false);
    useEffect(() => {
        if (!ready || restoredRef.current) return;
        restoredRef.current = true;
        const savedScroll = parseInt(sessionStorage.getItem(SCROLL_KEY), 10);
        if (!Number.isNaN(savedScroll) && savedScroll > 0) {
            requestAnimationFrame(() => window.scrollTo(0, savedScroll));
        }
    }, [ready, SCROLL_KEY]);

    return { currentPage, setCurrentPage };
}
