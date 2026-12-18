import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { ICustomer } from "./Customer";
import { IUser } from "./User";
import { IEnquiryItem } from "./EnquiryItem";

export type EnquiryStatus = "NEW" | "QUOTED" | "WON" | "LOST";

export interface IEnquiry extends Document {
  enquiryNumber: string;
  customerId: Types.ObjectId;
  createdById: Types.ObjectId;
  enquiryDate: Date;
  requiredDate: Date;
  notes?: string;
  status: EnquiryStatus;
  createdAt: Date;
  updatedAt: Date;
  customer?: ICustomer;
  createdBy?: IUser;
  items?: IEnquiryItem[];
  quotation?: Record<string, unknown> | null;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    enquiryNumber: {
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
    createdById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    enquiryDate: {
      type: Date,
      default: Date.now,
    },
    requiredDate: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["NEW", "QUOTED", "WON", "LOST"],
      default: "NEW",
      index: true,
    },
  },
  {
    collection: "enquiries",
    timestamps: true,
  }
);

enquirySchema.virtual("customer", {
  ref: "Customer",
  localField: "customerId",
  foreignField: "_id",
  justOne: true,
});

enquirySchema.virtual("createdBy", {
  ref: "User",
  localField: "createdById",
  foreignField: "_id",
  justOne: true,
});

enquirySchema.virtual("items", {
  ref: "EnquiryItem",
  localField: "_id",
  foreignField: "enquiryId",
});

enquirySchema.virtual("quotation", {
  ref: "Quotation",
  localField: "_id",
  foreignField: "enquiryId",
  justOne: true,
});

applySchemaOptions(enquirySchema);

export const Enquiry = mongoose.model<IEnquiry>("Enquiry", enquirySchema);

