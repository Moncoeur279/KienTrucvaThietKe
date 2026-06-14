/**
 * API Client — Wrapper cho fetch() tự động gắn JWT token
 * 
 * Sử dụng:
 *   import apiClient from "../services/apiClient";
 *   const data = await apiClient.get("/api/student/SV001/scores");
 *   const result = await apiClient.post("/api/auth/login", { tenTaiKhoan, matKhau });
 */

const API_BASE_URL = "http://localhost:3030";

/**
 * Lấy token từ localStorage
 */
const getToken = () => localStorage.getItem("token");

/**
 * Xóa session và redirect về login
 */
const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    window.location.href = "/login";
};

/**
 * Gửi request với auto-attach token
 */
const request = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getToken();

    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
    };

    // Tự động gắn Authorization header nếu có token
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });

        // Nếu 401 Unauthorized → logout và redirect về login
        if (response.status === 401) {
            // Không redirect nếu đang ở trang login
            if (!window.location.pathname.includes("/login")) {
                handleUnauthorized();
            }
            const data = await response.json().catch(() => ({}));
            const err = new Error(data.message || "Phiên đăng nhập đã hết hạn.");
            err.status = 401;
            throw err;
        }

        // Nếu 403 Forbidden
        if (response.status === 403) {
            const data = await response.json().catch(() => ({}));
            const err = new Error(data.message || "Bạn không có quyền truy cập.");
            err.status = 403;
            throw err;
        }

        return response;
    } catch (error) {
        // Nếu là lỗi network (không phải HTTP error)
        if (!error.status) {
            const err = new Error("Không thể kết nối tới server.");
            err.status = 0;
            throw err;
        }
        throw error;
    }
};

const apiClient = {
    /**
     * GET request
     */
    get: (endpoint) => request(endpoint, { method: "GET" }),

    /**
     * POST request với body JSON
     */
    post: (endpoint, body) =>
        request(endpoint, {
            method: "POST",
            body: JSON.stringify(body),
        }),

    /**
     * PUT request với body JSON
     */
    put: (endpoint, body) =>
        request(endpoint, {
            method: "PUT",
            body: body !== undefined ? JSON.stringify(body) : undefined,
        }),

    /**
     * DELETE request với body JSON optional
     */
    delete: (endpoint, body) =>
        request(endpoint, {
            method: "DELETE",
            body: body !== undefined ? JSON.stringify(body) : undefined,
        }),
};

export default apiClient;
