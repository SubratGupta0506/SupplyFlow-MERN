import mongoose, { Document, Schema } from "mongoose";
import { applySchemaOptions } from "./schemaOptions";

export type UserRole = "ADMIN" | "SALES_USER";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["ADMIN", "SALES_USER"],
      default: "SALES_USER",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: "users",
    timestamps: true,
  }
);

applySchemaOptions(userSchema);

export const User = mongoose.model<IUser>("User", userSchema);

