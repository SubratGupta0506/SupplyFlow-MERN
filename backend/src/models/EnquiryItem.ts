import mongoose, { Document, Schema, Types } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";
import { IProduct } from "./Product";

export interface IEnquiryItem extends Document {
  enquiryId: Types.ObjectId;
  productId: Types.ObjectId;
  quantity: number;
  product?: IProduct;
}

const enquiryItemSchema = new Schema<IEnquiryItem>(
  {
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "Enquiry",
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
    collection: "enquiry_items",
  }
);

enquiryItemSchema.index({ enquiryId: 1, productId: 1 }, { unique: true });

enquiryItemSchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

applySchemaOptions(enquiryItemSchema);

export const EnquiryItem = mongoose.model<IEnquiryItem>(
  "EnquiryItem",
  enquiryItemSchema
);

