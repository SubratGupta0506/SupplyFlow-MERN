import mongoose, { Document, Schema } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";

export interface IProduct extends Document {
  productCode: string;
  productName: string;
  category: string;
  unit: string;
  basePrice: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    productCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: "products",
    timestamps: true,
  }
);

applySchemaOptions(productSchema);

export const Product = mongoose.model<IProduct>("Product", productSchema);

