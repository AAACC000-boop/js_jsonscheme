import axios from 'axios';
import type { AxiosInstance } from 'axios';
import type { User, FormTemplate, FormRecord, ApiResponse } from '../types';

const api: AxiosInstance = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    throw error;
  },
);

export const userApi = {
  login: (username: string): Promise<ApiResponse<User>> =>
    api.post('/users/login', { username }),
};

export const formTemplateApi = {
  create: (data: any): Promise<ApiResponse<FormTemplate>> =>
    api.post('/form-templates', data),
  findAll: (): Promise<ApiResponse<FormTemplate[]>> =>
    api.get('/form-templates'),
  findOne: (id: number): Promise<ApiResponse<FormTemplate>> =>
    api.get(`/form-templates/${id}`),
  update: (id: number, data: any): Promise<ApiResponse<FormTemplate>> =>
    api.patch(`/form-templates/${id}`, data),
  remove: (id: number): Promise<ApiResponse<void>> =>
    api.delete(`/form-templates/${id}`),
};

export const formRecordApi = {
  create: (data: any): Promise<ApiResponse<FormRecord>> =>
    api.post('/form-records', data),
  findAll: (templateId?: number): Promise<ApiResponse<FormRecord[]>> =>
    api.get('/form-records', { params: templateId ? { templateId } : {} }),
  findOne: (id: number): Promise<ApiResponse<FormRecord>> =>
    api.get(`/form-records/${id}`),
  update: (id: number, data: any): Promise<ApiResponse<FormRecord>> =>
    api.patch(`/form-records/${id}`, data),
  remove: (id: number): Promise<ApiResponse<void>> =>
    api.delete(`/form-records/${id}`),
};
