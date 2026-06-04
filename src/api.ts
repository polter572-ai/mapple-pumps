const API_BASE = '/api';

export function getAuthHeader() {
  const token = localStorage.getItem('pump_crm_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export async function request(endpoint: string, options: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 401) {
    // Clear credentials on authentication failure
    localStorage.removeItem('pump_crm_token');
    localStorage.removeItem('pump_crm_user');
    window.dispatchEvent(new Event('auth-change'));
  }

  if (!response.ok) {
    const errText = await response.text();
    let errMsg = `Request failed: ${response.status}`;
    try {
      const parsed = JSON.parse(errText);
      errMsg = parsed.message || errMsg;
    } catch {
      errMsg = errText || errMsg;
    }
    throw new Error(errMsg);
  }

  return response.json();
}

export const api = {
  async login(credentials: any) {
    const res = await request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    if (res.token) {
      localStorage.setItem('pump_crm_token', res.token);
      localStorage.setItem('pump_crm_user', JSON.stringify(res.user));
      window.dispatchEvent(new Event('auth-change'));
    }
    return res;
  },

  logout() {
    localStorage.removeItem('pump_crm_token');
    localStorage.removeItem('pump_crm_user');
    window.dispatchEvent(new Event('auth-change'));
  },

  getCurrentUser() {
    try {
      const u = localStorage.getItem('pump_crm_user');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  },

  getDashboard() {
    return request('/dashboard');
  },

  // Leads
  getLeads() {
    return request('/leads');
  },
  createLead(data: any) {
    return request('/leads', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateLead(id: number, data: any) {
    return request(`/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteLead(id: number) {
    return request(`/leads/${id}`, {
      method: 'DELETE'
    });
  },

  // Dealers
  getDealers() {
    return request('/dealers');
  },
  createDealer(data: any) {
    return request('/dealers', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateDealer(id: number, data: any) {
    return request(`/dealers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteDealer(id: number) {
    return request(`/dealers/${id}`, {
      method: 'DELETE'
    });
  },

  // Products
  getProducts() {
    return request('/products');
  },
  createProduct(data: any) {
    return request('/products', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateProduct(id: number, data: any) {
    return request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteProduct(id: number) {
    return request(`/products/${id}`, {
      method: 'DELETE'
    });
  },

  // Quotations
  getQuotations() {
    return request('/quotations');
  },
  createQuotation(data: any) {
    return request('/quotations', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateQuotation(id: number, data: any) {
    return request(`/quotations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteQuotation(id: number) {
    return request(`/quotations/${id}`, {
      method: 'DELETE'
    });
  },

  // Orders
  getOrders() {
    return request('/orders');
  },
  createOrder(data: any) {
    return request('/orders', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateOrder(id: number, data: any) {
    return request(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteOrder(id: number) {
    return request(`/orders/${id}`, {
      method: 'DELETE'
    });
  },

  // Payments
  getPayments() {
    return request('/payments');
  },
  createPayment(data: any) {
    return request('/payments', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updatePayment(id: number, data: any) {
    return request(`/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deletePayment(id: number) {
    return request(`/payments/${id}`, {
      method: 'DELETE'
    });
  },

  // Dispatch
  getDispatch() {
    return request('/dispatch');
  },
  createDispatch(data: any) {
    return request('/dispatch', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateDispatch(id: number, data: any) {
    return request(`/dispatch/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteDispatch(id: number) {
    return request(`/dispatch/${id}`, {
      method: 'DELETE'
    });
  },

  // Expenses
  getExpenses() {
    return request('/expenses');
  },
  createExpense(data: any) {
    return request('/expenses', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateExpense(id: number, data: any) {
    return request(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteExpense(id: number) {
    return request(`/expenses/${id}`, {
      method: 'DELETE'
    });
  },

  // Tasks
  getTasks() {
    return request('/tasks');
  },
  createTask(data: any) {
    return request('/tasks', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateTask(id: number, data: any) {
    return request(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteTask(id: number) {
    return request(`/tasks/${id}`, {
      method: 'DELETE'
    });
  },

  // Notes
  getNotes() {
    return request('/notes');
  },
  createNote(data: any) {
    return request('/notes', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateNote(id: number, data: any) {
    return request(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteNote(id: number) {
    return request(`/notes/${id}`, {
      method: 'DELETE'
    });
  },

  // Stock movements
  getStockMovements() {
    return request('/stock-movement');
  },
  stockIn(data: { product_id: number; qty: number; remarks?: string }) {
    return request('/stock-in', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  stockOut(data: { product_id: number; qty: number; remarks?: string }) {
    return request('/stock-out', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  health() {
    return request('/health');
  },

  // Company Settings
  getSettings() {
    return request('/settings');
  },
  updateSettings(data: any) {
    return request('/settings', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // User Management Admin Tab
  getUsers() {
    return request('/users');
  },
  createUser(data: any) {
    return request('/users', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateUser(id: number, data: any) {
    return request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteUser(id: number) {
    return request(`/users/${id}`, {
      method: 'DELETE'
    });
  },

  // Production and Manufacturing
  getProductionBatches() {
    return request('/production-batches');
  },
  createProductionBatch(data: any) {
    return request('/production-batches', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  updateProductionBatch(id: number, data: any) {
    return request(`/production-batches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  deleteProductionBatch(id: number) {
    return request(`/production-batches/${id}`, {
      method: 'DELETE'
    });
  },

  // Raw Materials
  getRawMaterials() {
    return request('/raw-materials');
  },
  createRawMaterial(data: any) {
    return request('/raw-materials', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  getRawMaterialLogs() {
    return request('/raw-material-logs');
  },
  createRawMaterialLog(data: any) {
    return request('/raw-material-logs', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // Reports
  getReportsSummary() {
    return request('/reports/summary');
  },
  getLowStockReport() {
    return request('/reports/low-stock');
  },
  getPendingPaymentsReport() {
    return request('/reports/pending-payments');
  },
  bulkImport(tableName: string, records: any[]) {
    return request('/bulk-import', {
      method: 'POST',
      body: JSON.stringify({ tableName, records })
    });
  }
};
