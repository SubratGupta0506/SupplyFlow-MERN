import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { IProduct } from "./Product";

export interface ISalesOrderItem extends Document {
  salesOrderId: Types.ObjectId;
  productId: Types.ObjectId;
  quantity: number;
  unitPrice: number;
  lineAmount: number;
  product?: IProduct;
}

const salesOrderItemSchema = new Schema<ISalesOrderItem>(
  {
    salesOrderId: {
      type: Schema.Types.ObjectId,
      ref: "SalesOrder",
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
    lineAmount: {
      type: Number,
      required: true,
    },
  },
  {
    collection: "sales_order_items",
  }
);

salesOrderItemSchema.index({ salesOrderId: 1, productId: 1 }, { unique: true });

salesOrderItemSchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

applySchemaOptions(salesOrderItemSchema);

export const SalesOrderItem = mongoose.model<ISalesOrderItem>(
  "SalesOrderItem",
  salesOrderItemSchema
);

