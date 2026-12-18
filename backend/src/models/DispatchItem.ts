import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { IProduct } from "./Product";

export interface IDispatchItem extends Document {
  dispatchId: Types.ObjectId;
  productId: Types.ObjectId;
  quantity: number;
  product?: IProduct;
}

const dispatchItemSchema = new Schema<IDispatchItem>(
  {
    dispatchId: {
      type: Schema.Types.ObjectId,
      ref: "Dispatch",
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
  },
  {
    collection: "dispatch_items",
  }
);

dispatchItemSchema.index({ dispatchId: 1, productId: 1 }, { unique: true });

dispatchItemSchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

applySchemaOptions(dispatchItemSchema);

export const DispatchItem = mongoose.model<IDispatchItem>(
  "DispatchItem",
  dispatchItemSchema
);

