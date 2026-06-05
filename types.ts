export type RequestType = "return" | "exchange";

export type RequestStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Completed"
  | "In Progress";

export type PickupStatus =
  | "Pending"
  | "Scheduled"
  | "Picked Up"
  | "Failed"
  | "Completed";

export type RefundStatus = "Pending" | "Initiated" | "Completed";

export const SIZES = [28, 30, 32, 34, 36, 38, 40, 42];

export interface ReturnRequest {
  id: string;
  requestId: string;
  customerName: string;
  orderId: string;
  mobile: string;
  email: string;
  productName: string;
  size: number | string;
  colour: string;
  reason: string;
  comments: string;
  imageDataUrl?: string;
  status: RequestStatus;
  notes: string;
  createdAt: string;
}

export interface ExchangeRequest {
  id: string;
  requestId: string;
  customerName: string;
  orderId: string;
  mobile: string;
  email: string;
  productName: string;
  currentSize: number;
  requestedSize: number;
  currentColour: string;
  requestedColour: string;
  reason: string;
  comments: string;
  imageDataUrl?: string;
  status: RequestStatus;
  notes: string;
  createdAt: string;
}

export interface Pickup {
  id: string;
  requestId: string;
  customerName: string;
  mobile: string;
  address: string;
  pickupDate: string;
  courier: string;
  trackingId: string;
  status: PickupStatus;
  notes: string;
  createdAt: string;
}

export interface Refund {
  id: string;
  requestId: string;
  customerName: string;
  orderId: string;
  amount: number;
  deduction: number;
  finalAmount: number;
  method: string;
  transactionId: string;
  status: RefundStatus;
  notes: string;
  createdAt: string;
}

export interface AppSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  defaultDeduction: number;
  returnWindowDays: number;
  autoApprove: boolean;
  notifyEmail: boolean;
  notifySms: boolean;
  brandColor: string;
  companyName: string;
  companyLogo: string;
}
