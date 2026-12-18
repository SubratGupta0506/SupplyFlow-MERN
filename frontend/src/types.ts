export type UserRole = "ADMIN" | "SALES_USER";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Product {
  id: string;
  productCode: string;
  productName: string;
  category: string;
  unit: string;
  basePrice: string | number;
}

export interface Inventory {
  id: string;
  productId: string;
  physicalQty: number;
  reservedQty: number;
  availableQty: number;
  product: Product;
}

export interface Customer {
  id: string;
  companyName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  city: string;
}

export interface EnquiryItem {
  id?: string;
  productId: string;
  quantity: number;
  product?: Product;
}

export interface Enquiry {
  id: string;
  enquiryNumber: string;
  customerId: string;
  enquiryDate: string;
  requiredDate: string;
  notes?: string;
  status: "NEW" | "QUOTED" | "WON" | "LOST";
  customer: Customer;
  items: EnquiryItem[];
}

export interface QuotationItem {
  id?: string;
  productId: string;
  quantity: number;
  unitPrice: string | number;
  discountPercent: string | number;
  gstPercent: string | number;
  lineAmount: string | number;
  product?: Product;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  enquiryId: string;
  customerId: string;
  quotationDate: string;
  validUntil: string;
  discountPercent: string | number;
  gstPercent: string | number;
  subtotal: string | number;
  discountAmount: string | number;
  taxableAmount: string | number;
  gstAmount: string | number;
  grandTotal: string | number;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED";
  customer: Customer;
  enquiry: Enquiry;
  items: QuotationItem[];
  salesOrder?: SalesOrder | null;
}

export interface SalesOrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: string | number;
  lineAmount: string | number;
  product: Product;
}

export interface Dispatch {
  id: string;
  dispatchNumber: string;
  dispatchDate: string;
  vehicleNumber: string;
  driverName: string;
  items: {
    id: string;
    productId: string;
    quantity: number;
    product: Product;
  }[];
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  quotationId: string;
  orderDate: string;
  totalAmount: string | number;
  status: "PENDING" | "CONFIRMED" | "DISPATCHED" | "CANCELLED";
  customer: Customer;
  quotation: Quotation;
  items: SalesOrderItem[];
  dispatch?: Dispatch | null;
}