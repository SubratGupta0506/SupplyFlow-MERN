import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { ISalesOrder } from "./SalesOrder";
import { IDispatchItem } from "./DispatchItem";

export interface IDispatch extends Document {
  dispatchNumber: string;
  salesOrderId: Types.ObjectId;
  dispatchDate: Date;
  vehicleNumber: string;
  driverName: string;
  createdAt: Date;
  salesOrder?: ISalesOrder;
  items?: IDispatchItem[];
}

const dispatchSchema = new Schema<IDispatch>(
  {
    dispatchNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    salesOrderId: {
      type: Schema.Types.ObjectId,
      ref: "SalesOrder",
      required: true,
      unique: true,
    },
    dispatchDate: {
      type: Date,
      default: Date.now,
    },
    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
    },
    driverName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    collection: "dispatches",
    timestamps: { createdAt: true, updatedAt: false },
  }
);

dispatchSchema.virtual("salesOrder", {
  ref: "SalesOrder",
  localField: "salesOrderId",
  foreignField: "_id",
  justOne: true,
});

dispatchSchema.virtual("items", {
  ref: "DispatchItem",
  localField: "_id",
  foreignField: "dispatchId",
});

applySchemaOptions(dispatchSchema);

export const Dispatch = mongoose.model<IDispatch>("Dispatch", dispatchSchema);

