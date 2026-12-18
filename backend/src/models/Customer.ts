import mongoose, { Document, Schema } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";

export interface ICustomer extends Document {
  companyName: string;
  contactPerson: string;
  mobile: string;
  email: string;
  city: string;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    contactPerson: {
      type: String,
      required: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    collection: "customers",
    timestamps: true,
  }
);

applySchemaOptions(customerSchema);

export const Customer = mongoose.model<ICustomer>("Customer", customerSchema);

