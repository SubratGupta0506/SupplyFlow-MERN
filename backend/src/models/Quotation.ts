import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { ICustomer } from "./Customer";
import { IEnquiry } from "./Enquiry";
import { IUser } from "./User";
import { IQuotationItem } from "./QuotationItem";

export type QuotationStatus = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED";

export interface IQuotation extends Document {
  quotationNumber: string;
  enquiryId: Types.ObjectId;
  customerId: Types.ObjectId;
  createdById: Types.ObjectId;
  quotationDate: Date;
  validUntil: Date;
  discountPercent: number;
  gstPercent: number;
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  gstAmount: number;
  grandTotal: number;
  status: QuotationStatus;
  createdAt: Date;
  updatedAt: Date;
  enquiry?: IEnquiry;
  customer?: ICustomer;
  createdBy?: IUser;
  items?: IQuotationItem[];
  salesOrder?: Record<string, unknown> | null;
}

const quotationSchema = new Schema<IQuotation>(
  {
    quotationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
      unique: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    createdById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    quotationDate: {
      type: Date,
      default: Date.now,
    },
    validUntil: {
      type: Date,
      required: true,
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    gstPercent: {
      type: Number,
      default: 18,
      min: 0,
      max: 100,
    },
    subtotal: {
      type: Number,
      required: true,
    },
    discountAmount: {
      type: Number,
      required: true,
    },
    taxableAmount: {
      type: Number,
      required: true,
    },
    gstAmount: {
      type: Number,
      required: true,
    },
    grandTotal: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["DRAFT", "SENT", "ACCEPTED", "REJECTED"],
      default: "DRAFT",
      index: true,
    },
  },
  {
    collection: "quotations",
    timestamps: true,
  }
);

quotationSchema.virtual("enquiry", {
  ref: "Enquiry",
  localField: "enquiryId",
  foreignField: "_id",
  justOne: true,
});

quotationSchema.virtual("customer", {
  ref: "Customer",
  localField: "customerId",
  foreignField: "_id",
  justOne: true,
});

quotationSchema.virtual("createdBy", {
  ref: "User",
  localField: "createdById",
  foreignField: "_id",
  justOne: true,
});

quotationSchema.virtual("items", {
  ref: "QuotationItem",
  localField: "_id",
  foreignField: "quotationId",
});

quotationSchema.virtual("salesOrder", {
  ref: "SalesOrder",
  localField: "_id",
  foreignField: "quotationId",
  justOne: true,
});

applySchemaOptions(quotationSchema);

export const Quotation = mongoose.model<IQuotation>(
  "Quotation",
  quotationSchema
);

