import { Response } from "express";
import { Types } from "mongoose";
import { Inventory, Product } from "../models";
import { AuthenticatedRequest } from "../middleware/auth.middleware";

export const getInventory = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const inventory = await Inventory.find()
      .populate("product")
      .sort({ productId: 1 });

    const data = inventory
      .filter((item) => item.product)
      .map((item) => {
        const product = item.product!;
        return {
          id: item.id,
          productId: String(item.productId),
          productCode: product.productCode,
          productName: product.productName,
          category: product.category,
          unit: product.unit,
          physicalQty: item.physicalQty,
          reservedQty: item.reservedQty,
          availableQty: item.physicalQty - item.reservedQty,
        };
      });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get inventory error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
    });
  }
};

export const updateInventory = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const productId = String(req.params.productId || "");

    if (!Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const { physicalQty, reservedQty } = req.body;

    if (
      !Number.isInteger(physicalQty) ||
      physicalQty < 0 ||
      !Number.isInteger(reservedQty) ||
      reservedQty < 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Physical quantity and reserved quantity must be non-negative integers",
      });
    }

    if (reservedQty > physicalQty) {
      return res.status(400).json({
        success: false,
        message: "Reserved quantity cannot exceed physical quantity",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const inventory = await Inventory.findOneAndUpdate(
      { productId: product._id },
      {
        $set: {
          physicalQty,
          reservedQty,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    ).populate("product");

    if (!inventory || !inventory.product) {
      return res.status(500).json({
        success: false,
        message: "Failed to update inventory",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully",
      data: {
        id: inventory.id,
        productId: String(inventory.productId),
        productCode: inventory.product.productCode,
        productName: inventory.product.productName,
        physicalQty: inventory.physicalQty,
        reservedQty: inventory.reservedQty,
        availableQty: inventory.physicalQty - inventory.reservedQty,
      },
    });
  } catch (error) {
    console.error("Update inventory error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update inventory",
    });
  }
};
