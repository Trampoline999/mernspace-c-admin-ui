import { api } from "./client";
export const AUTH_SERVICE = '/api/auth';

export const login = (credentials) => api.post("/auth/login", credentials)
export const self = () => api.get("/auth/self")
export const logout = () => api.get("/auth/logout")
export const getUsers = (paramsOrQuery) => {
  if (typeof paramsOrQuery === "string") {
    return api.get(paramsOrQuery ? `/users?${paramsOrQuery}` : "/users");
  }
  return api.get("/users", { params: paramsOrQuery });
};

export const getTenants = (paramsOrQuery) => {
  if (typeof paramsOrQuery === "string") {
    return api.get(paramsOrQuery ? `/tenants?${paramsOrQuery}` : "/tenants");
  }
  return api.get("/tenants", { params: paramsOrQuery });
};

export const createUser = (userData) => api.post("/users", userData);
export const updateUser = (userId, userData) => api.patch(`/users/${userId}`, userData);
export const createTenant = (tenantData) => api.post("/tenants", tenantData);
export const updateTenant = (tenantId, tenantData) => api.patch(`/tenants/${tenantId}`, tenantData);
export const deleteTenant = (tenantId) => api.delete(`/tenants/${tenantId}`);
export const deleteUser = (userId) => api.delete(`/users/${userId}`);

