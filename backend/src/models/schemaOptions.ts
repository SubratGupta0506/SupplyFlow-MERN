import { Schema } from "mongoose";

function transformDoc(_doc: unknown, ret: Record<string, unknown>) {
  if (ret._id !== undefined) {
    ret.id = String(ret._id);
    delete ret._id;
  }
  delete ret.__v;
  return ret;
}

export const applySchemaOptions = (schema: Schema): void => {
  schema.set("toJSON", {
    virtuals: true,
    transform: transformDoc,
  });

  schema.set("toObject", {
    virtuals: true,
    transform: transformDoc,
  });
};

