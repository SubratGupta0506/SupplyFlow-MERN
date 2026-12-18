import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { ICustomer } from "./Customer";
import { IQuotation } from "./Quotation";
import { ISalesOrderItem } from "./SalesOrderItem";

export type SalesOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "DISPATCHED"
  | "CANCELLED";

export interface ISalesOrder extends Document {
  orderNumber: string;
  customerId: Types.ObjectId;
  quotationId: Types.ObjectId;
  orderDate: Date;
  totalAmount: number;
  status: SalesOrderStatus;
  confirmedAt?: Date | null;
  dispatchedAt?: Date | null;
  cancelledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  customer?: ICustomer;
  quotation?: IQuotation;
  items?: ISalesOrderItem[];
  dispatch?: Record<string, unknown> | null;
}

const salesOrderSchema = new Schema<ISalesOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    quotationId: {
      type: Schema.Types.ObjectId,
      ref: "Quotation",
      required: true,
      unique: true,
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "DISPATCHED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
    dispatchedAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "sales_orders",
    timestamps: true,
  }
);

salesOrderSchema.virtual("customer", {
  ref: "Customer",
  localField: "customerId",
  foreignField: "_id",
  justOne: true,
});

salesOrderSchema.virtual("quotation", {
  ref: "Quotation",
  localField: "quotationId",
  foreignField: "_id",
  justOne: true,
});

salesOrderSchema.virtual("items", {
  ref: "SalesOrderItem",
  localField: "_id",
  foreignField: "salesOrderId",
});

salesOrderSchema.virtual("dispatch", {
  ref: "Dispatch",
  localField: "_id",
  foreignField: "salesOrderId",
  justOne: true,
});

applySchemaOptions(salesOrderSchema);

export const SalesOrder = mongoose.model<ISalesOrder>(
  "SalesOrder",
  salesOrderSchema
);

