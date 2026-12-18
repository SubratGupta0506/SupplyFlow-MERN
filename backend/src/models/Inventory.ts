import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { IProduct } from "./Product";

export interface IInventory extends Document {
  productId: Types.ObjectId;
  physicalQty: number;
  reservedQty: number;
  createdAt: Date;
  updatedAt: Date;
  product?: IProduct;
}

const inventorySchema = new Schema<IInventory>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
    },
    physicalQty: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    reservedQty: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    collection: "inventory",
    timestamps: true,
  }
);

inventorySchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

applySchemaOptions(inventorySchema);

export const Inventory = mongoose.model<IInventory>("Inventory", inventorySchema);

