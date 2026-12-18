import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { IProduct } from "./Product";

export interface IQuotationItem extends Document {
  quotationId: Types.ObjectId;
  productId: Types.ObjectId;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  gstPercent: number;
  lineAmount: number;
  product?: IProduct;
}

const quotationItemSchema = new Schema<IQuotationItem>(
  {
    quotationId: {
      type: Schema.Types.ObjectId,
      ref: "Quotation",
      required: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
    },
    discountPercent: {
      type: Number,
      default: 0,
    },
    gstPercent: {
      type: Number,
      default: 18,
    },
    lineAmount: {
      type: Number,
      required: true,
    },
  },
  {
    collection: "quotation_items",
  }
);

quotationItemSchema.index({ quotationId: 1, productId: 1 }, { unique: true });

quotationItemSchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

applySchemaOptions(quotationItemSchema);

export const QuotationItem = mongoose.model<IQuotationItem>(
  "QuotationItem",
  quotationItemSchema
);

