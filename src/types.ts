export type UserRole = 'admin' | 'production' | 'manager';

export interface User {
  id: number;
  email: string;
  role: UserRole;
}

export interface Lead {
  id: number;
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  source: string;
  status: 'New' | 'Contacted' | 'Follow Up' | 'Quotation' | 'Won' | 'Lost';
  value: number;
  notes: string;
  date: string;
  followUp: string;
  assignee: string;
}

export interface Dealer {
  id: number;
  name: string;
  contact: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  zone: string;
  gstin: string;
  status: 'Active' | 'Inactive';
  creditLimit: number;
  balance: number;
  joinDate: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
  hsnCode: string;
  description: string;
  hp?: string;
  stage?: string;
}

export interface Quotation {
  id: number;
  quote_no: string;
  qno?: string;
  customer: string;
  dealer: string;
  dealer_id?: number;
  product: string;
  qty: number;
  rate: number;
  discount: number;
  tax: number;
  amount: number;
  total: number;
  status: 'Pending' | 'Sent' | 'Approved' | 'Rejected';
  date: string;
  validTill: string;
  terms: string;
  notes: string;
}

export interface Order {
  id: number;
  ono: string;
  dealer: string;
  dealer_id?: number;
  customer: string;
  product: string;
  qty: number;
  amount: number;
  status: 'Pending' | 'Production' | 'Dispatch' | 'Delivered';
  orderDate: string;
  deliveryDate: string;
  priority: 'High' | 'Medium' | 'Low';
  notes: string;
}

export interface Payment {
  id: number;
  pno: string;
  payment_no?: string;
  dealer: string;
  dealer_id?: number;
  orderId: string;
  amount: number;
  mode: string;
  ref: string;
  status: 'Pending' | 'Received' | 'Overdue';
  date: string;
  due_date?: string;
  notes: string;
}

export interface Dispatch {
  id: number;
  dno: string;
  orderId: string;
  order_id?: number;
  dealer: string;
  product: string;
  qty: number;
  vehicle: string;
  driver: string;
  phone: string;
  dispatchDate: string;
  dispatch_date?: string;
  etaDate: string;
  status: 'In Transit' | 'Delivered' | 'Cancelled';
  notes: string;
  transport_name?: string;
  lr_no?: string;
}

export interface Expense {
  id: number;
  category: string;
  description: string;
  amount: number;
  date: string;
  expense_date?: string;
  payMode: string;
  ref: string;
  status: 'Paid' | 'Pending';
  title?: string;
  remarks?: string;
}

export interface Task {
  id: number;
  title: string;
  desc: string;
  dueDate: string;
  due_date?: string;
  assignee: string;
  assigned_to?: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Done';
  relatedTo?: string;
  relatedId?: number;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  date: string;
  tag: string;
  description?: string;
}
