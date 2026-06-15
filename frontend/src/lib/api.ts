import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${BASE_URL}/api/v1`,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });

    // Attach JWT token from localStorage
    this.client.interceptors.request.use((config) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    });

    // Auto-refresh on 401
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const { data } = await axios.post(`${BASE_URL}/api/v1/auth/refresh`, {
                refresh_token: refreshToken,
              });
              localStorage.setItem('access_token', data.access_token);
              localStorage.setItem('refresh_token', data.refresh_token);
              originalRequest.headers.Authorization = `Bearer ${data.access_token}`;
              return this.client(originalRequest);
            }
          } catch {
            // Refresh failed — clear auth and redirect
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic request wrapper
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }
}

export const api = new ApiClient();

// Auth endpoints
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ access_token: string; refresh_token: string; expires_in: number }>(
      '/auth/login', { email, password }
    ),
  me: () => api.get<any>('/auth/me'),
  logout: (refresh_token: string) => api.post('/auth/logout', { refresh_token }),
};

// Dashboard endpoints
export const dashboardApi = {
  superAdmin: () => api.get<any>('/dashboard/super-admin'),
  operations: () => api.get<any>('/dashboard/operations'),
  warehouse: (warehouse_id?: number) =>
    api.get<any>('/dashboard/warehouse', { params: { warehouse_id } }),
  customer: () => api.get<any>('/dashboard/customer'),
  regional: (region_id?: number) =>
    api.get<any>('/dashboard/regional', { params: { region_id } }),
};

// Shipment endpoints
export const shipmentsApi = {
  list: (params?: Record<string, any>) =>
    api.get<any>('/shipments', { params }),
  get: (id: number) => api.get<any>(`/shipments/${id}`),
  create: (data: any) => api.post<any>('/shipments', data),
  update: (id: number, data: any) => api.patch<any>(`/shipments/${id}`, data),
  advanceStage: (id: number, data?: any) =>
    api.post<any>(`/shipments/${id}/advance-stage`, data || {}),
  events: (id: number) => api.get<any>(`/shipments/${id}/events`),
};

// Exception endpoints
export const exceptionsApi = {
  list: (params?: Record<string, any>) =>
    api.get<any>('/exceptions', { params }),
  get: (id: number) => api.get<any>(`/exceptions/${id}`),
  create: (data: any) => api.post<any>('/exceptions', data),
  update: (id: number, data: any) => api.patch<any>(`/exceptions/${id}`, data),
};

// Tracking endpoint (public)
export const trackingApi = {
  track: (shipment_number: string) =>
    axios.get<any>(`${BASE_URL}/api/v1/track/${shipment_number}`).then(r => r.data),
};

// Master data
export const masterApi = {
  countries: () => api.get<any[]>('/countries'),
  regions: () => api.get<any[]>('/regions'),
  warehouses: () => api.get<any[]>('/warehouses'),
  customers: () => api.get<any[]>('/customers'),
  vessels: () => api.get<any[]>('/vessels'),
  vehicles: () => api.get<any[]>('/vehicles'),
};
