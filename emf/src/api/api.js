import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// ==========================================
// AUTH API
// ==========================================

export const authApiService = {
    register: (data) => {
        return api.post("/auth/register", data);
    },

    login: (data) => {
        return api.post("/auth/login", data);
    },
};

// ==========================================
// USER / ADMIN API
// ==========================================

export const userApiService = {
    // Get all users
    getAllUsers: () => {
        return api.get("/users");
    },

    // Get pending employees
    getPendingUsers: () => {
        return api.get("/users/pending");
    },

    // Approve employee
    approveUser: (id) => {
        return api.put(`/users/${id}/approve`);
    },

    // Reject employee
    rejectUser: (id) => {
        return api.put(`/users/${id}/reject`);
    },

    // Activate employee
    activateUser: (id) => {
        return api.put(`/users/${id}/activate`);
    },

    // Deactivate employee
    deactivateUser: (id) => {
        return api.put(`/users/${id}/deactivate`);
    },

    // Delete employee
    deleteUser: (id) => {
        return api.delete(`/users/${id}`);
    },

    // Total users
    getTotalUsers: () => {
        return api.get("/users/count");
    },
};

export default api;