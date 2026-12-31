import { apiRequest, ApiError, IS_BACKEND_CONFIGURED } from "@/lib/apiClient";
import type { OrderItemPayload } from "@/types/store";

export const IS_ORDERS_API_ENABLED =
  IS_BACKEND_CONFIGURED && import.meta.env.VITE_ENABLE_ORDERS_API === "true";

export interface CheckoutSubmissionPayload {
  customerName: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  shippingMethod: "express" | "courier" | "pickup";
  paymentMethod: "gateway" | "invoice";
  couponCode?: string;
  notes?: string;
  items: OrderItemPayload[];
}

export interface CheckoutSubmissionResponse {
  orderCode: string;
  paymentRedirectUrl?: string | null;
  status: string;
}

export interface InquiryPayload {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}

export const checkoutService = {
  /**
   * Submits an order strictly through the backend Orders API.
   * Never simulates payment success or fabricates order confirmations when the backend lacks an Orders controller.
   */
  async submitOrder(
    payload: CheckoutSubmissionPayload
  ): Promise<CheckoutSubmissionResponse> {
    if (!IS_BACKEND_CONFIGURED) {
      throw new ApiError(
        "Backend API URL (VITE_API_BASE_URL) is not configured. Order and payment processing requires a live AloBisim backend.",
        { isBackendUnconfigured: true }
      );
    }

    if (!IS_ORDERS_API_ENABLED) {
      throw new ApiError(
        "Online order & payment gateway endpoints (/api/v1/Orders, /api/v1/Payments) are not yet implemented in the current AloBisim.Api backend.",
        { status: 501, errorCode: "ORDERS_API_UNAVAILABLE" }
      );
    }

    return apiRequest<CheckoutSubmissionResponse>("/api/v1/Orders", {
      method: "POST",
      auth: true,
      body: JSON.stringify(payload),
    });
  },

  async submitContactInquiry(payload: InquiryPayload): Promise<{ accepted: boolean }> {
    if (!IS_BACKEND_CONFIGURED || !IS_ORDERS_API_ENABLED) {
      throw new ApiError(
        "Inquiry submission endpoint is not yet exposed by AloBisim.Api. Please contact AloBisim directly via phone or email.",
        { status: 501, errorCode: "INQUIRY_API_UNAVAILABLE" }
      );
    }

    return apiRequest<{ accepted: boolean }>("/api/v1/Inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
