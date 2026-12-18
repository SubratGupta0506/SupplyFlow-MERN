import { Response } from "express";
import { ClientSession, Types } from "mongoose";
import {
  Dispatch,
  DispatchItem,
  Inventory,
  Quotation,
  SalesOrder,
  SalesOrderItem,
} from "../models";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { runInTransaction } from "../utils/transaction";

const isWriteConflictError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    code?: number;
    hasErrorLabel?: (label: string) => boolean;
  };
  return (
    err.code === 112 ||
    (typeof err.hasErrorLabel === "function" &&
      err.hasErrorLabel("TransientTransactionError"))
  );
};

const generateOrderNumber = async (
  session: ClientSession
): Promise<string> => {
  const year = new Date().getFullYear();

  const lastOrder = await SalesOrder.findOne({
    orderNumber: new RegExp(`^SO-${year}-`),
  })
    .sort({ orderNumber: -1 })
    .session(session);

  const nextNumber = lastOrder
    ? Number(lastOrder.orderNumber.split("-")[2]) + 1
    : 1;

  return `SO-${year}-${String(nextNumber).padStart(5, "0")}`;
};

const generateDispatchNumber = async (
  session: ClientSession
): Promise<string> => {
  const year = new Date().getFullYear();

  const lastDispatch = await Dispatch.findOne({
    dispatchNumber: new RegExp(`^DSP-${year}-`),
  })
    .sort({ dispatchNumber: -1 })
    .session(session);

  const nextNumber = lastDispatch
    ? Number(lastDispatch.dispatchNumber.split("-")[2]) + 1
    : 1;

  return `DSP-${year}-${String(nextNumber).padStart(5, "0")}`;
};

export const convertQuotationToSalesOrder = async (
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

    const quotationId = String(req.params.id || "");

    if (!Types.ObjectId.isValid(quotationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID",
      });
    }

    const salesOrder = await runInTransaction(async (session) => {
      const quotation = await Quotation.findById(quotationId)
        .session(session)
        .populate("customer")
        .populate("enquiry")
        .populate("items")
        .populate("salesOrder");

      if (!quotation) {
        throw new Error("QUOTATION_NOT_FOUND");
      }

      if (quotation.status !== "ACCEPTED") {
        throw new Error("QUOTATION_NOT_ACCEPTED");
      }

      if (quotation.salesOrder) {
        throw new Error("SALES_ORDER_ALREADY_EXISTS");
      }

      const orderNumber = await generateOrderNumber(session);

      const [order] = await SalesOrder.create(
        [
          {
            orderNumber,
            customerId: quotation.customerId,
            quotationId: quotation._id,
            orderDate: new Date(),
            totalAmount: quotation.grandTotal,
            status: "PENDING",
          },
        ],
        { session }
      );

      const quotationItems = quotation.items ?? [];

      await SalesOrderItem.insertMany(
        quotationItems.map((item) => ({
          salesOrderId: order._id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineAmount: item.lineAmount,
        })),
        { session }
      );

      return SalesOrder.findById(order._id)
        .session(session)
        .populate("customer")
        .populate({
          path: "quotation",
          populate: {
            path: "enquiry",
          },
        })
        .populate({
          path: "items",
          populate: {
            path: "product",
          },
        });
    });

    return res.status(201).json({
      success: true,
      message: "Sales Order created successfully",
      data: salesOrder,
    });
  } catch (error) {
    console.error("Convert quotation error:", error);

    const errorMessage = error instanceof Error ? error.message : "";

    if ((error as { code?: number })?.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "A Sales Order already exists for this quotation or order number conflict occurred",
      });
    }

    if (isWriteConflictError(error)) {
      return res.status(409).json({
        success: false,
        message: "Concurrent Sales Order conversion detected. Please retry",
      });
    }

    if (errorMessage === "QUOTATION_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    if (errorMessage === "QUOTATION_NOT_ACCEPTED") {
      return res.status(400).json({
        success: false,
        message:
          "Only an ACCEPTED quotation can be converted into a Sales Order",
      });
    }

    if (errorMessage === "SALES_ORDER_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "A Sales Order already exists for this quotation",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to convert quotation into Sales Order",
    });
  }
};

export const getSalesOrders = async (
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

    const salesOrders = await SalesOrder.find()
      .populate("customer")
      .populate({
        path: "quotation",
        populate: {
          path: "enquiry",
          select: "enquiryNumber status",
        },
      })
      .populate({
        path: "items",
        populate: {
          path: "product",
        },
      })
      .populate({
        path: "dispatch",
        select: "dispatchNumber dispatchDate salesOrderId",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: salesOrders,
    });
  } catch (error) {
    console.error("Get sales orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch Sales Orders",
    });
  }
};

export const confirmSalesOrder = async (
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

    const salesOrderId = String(req.params.id || "");

    if (!Types.ObjectId.isValid(salesOrderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Sales Order ID",
      });
    }

    const confirmedOrder = await runInTransaction(async (session) => {
      const salesOrder = await SalesOrder.findById(salesOrderId)
        .session(session)
        .populate("items")
        .populate("customer")
        .populate("quotation");

      if (!salesOrder) {
        throw new Error("SALES_ORDER_NOT_FOUND");
      }

      if (salesOrder.status !== "PENDING") {
        throw new Error("SALES_ORDER_NOT_PENDING");
      }

      const updatedStatusOrder = await SalesOrder.findOneAndUpdate(
        { _id: salesOrder._id, status: "PENDING" },
        {
          $set: {
            status: "CONFIRMED",
            confirmedAt: new Date(),
          },
        },
        { session, new: true }
      );

      if (!updatedStatusOrder) {
        throw new Error("SALES_ORDER_NOT_PENDING");
      }

      const orderItems = salesOrder.items ?? [];

      for (const item of orderItems) {
        const updatedInventory = await Inventory.findOneAndUpdate(
          {
            productId: item.productId,
            $expr: {
              $gte: [
                { $subtract: ["$physicalQty", "$reservedQty"] },
                item.quantity,
              ],
            },
          },
          {
            $inc: { reservedQty: item.quantity },
          },
          { session, new: true }
        );

        if (!updatedInventory) {
          throw new Error(`INSUFFICIENT_STOCK:${String(item.productId)}`);
        }
      }

      return SalesOrder.findById(salesOrder._id)
        .session(session)
        .populate("customer")
        .populate({
          path: "quotation",
          populate: {
            path: "enquiry",
          },
        })
        .populate({
          path: "items",
          populate: {
            path: "product",
          },
        });
    });

    return res.status(200).json({
      success: true,
      message: "Sales Order confirmed and inventory reserved successfully",
      data: confirmedOrder,
    });
  } catch (error) {
    console.error("Confirm Sales Order error:", error);

    const errorMessage = error instanceof Error ? error.message : "";

    if (isWriteConflictError(error)) {
      return res.status(409).json({
        success: false,
        message: "Concurrent inventory operation detected. Please retry",
      });
    }

    if (errorMessage === "SALES_ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Sales Order not found",
      });
    }

    if (errorMessage === "SALES_ORDER_NOT_PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only a PENDING Sales Order can be confirmed",
      });
    }

    if (errorMessage.startsWith("INSUFFICIENT_STOCK:")) {
      const productId = errorMessage.split(":")[1];

      return res.status(409).json({
        success: false,
        message: `Insufficient available inventory for product ID ${productId}`,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to confirm Sales Order",
    });
  }
};

export const dispatchSalesOrder = async (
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

    const salesOrderId = String(req.params.id || "");

    if (!Types.ObjectId.isValid(salesOrderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Sales Order ID",
      });
    }

    const { vehicleNumber, driverName, items } = req.body;

    if (
      typeof vehicleNumber !== "string" ||
      !vehicleNumber.trim() ||
      typeof driverName !== "string" ||
      !driverName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Vehicle number and driver name are required",
      });
    }

    const dispatch = await runInTransaction(async (session) => {
      const salesOrder = await SalesOrder.findById(salesOrderId)
        .session(session)
        .populate("items")
        .populate("dispatch");

      if (!salesOrder) {
        throw new Error("SALES_ORDER_NOT_FOUND");
      }

      if (salesOrder.status === "CANCELLED") {
        throw new Error("SALES_ORDER_CANCELLED");
      }

      if (salesOrder.status !== "CONFIRMED") {
        throw new Error("SALES_ORDER_NOT_CONFIRMED");
      }

      if (salesOrder.dispatch) {
        throw new Error("DISPATCH_ALREADY_EXISTS");
      }

      if (!Array.isArray(items) || items.length === 0) {
        throw new Error("INVALID_DISPATCH_ITEMS");
      }

      const orderItems = salesOrder.items ?? [];

      const orderItemMap = new Map(
        orderItems.map((item) => [String(item.productId), item])
      );

      const dispatchProductIds = new Set<string>();

      for (const item of items) {
        if (
          typeof item.productId !== "string" ||
          !Types.ObjectId.isValid(item.productId) ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          throw new Error("INVALID_DISPATCH_ITEMS");
        }

        if (dispatchProductIds.has(item.productId)) {
          throw new Error("DUPLICATE_DISPATCH_PRODUCT");
        }

        dispatchProductIds.add(item.productId);

        const orderItem = orderItemMap.get(item.productId);

        if (!orderItem) {
          throw new Error("PRODUCT_NOT_IN_ORDER");
        }

        if (item.quantity !== orderItem.quantity) {
          throw new Error(`INVALID_DISPATCH_QUANTITY:${item.productId}`);
        }
      }

      if (items.length !== orderItems.length) {
        throw new Error("ALL_ORDER_ITEMS_REQUIRED");
      }

      const updatedOrder = await SalesOrder.findOneAndUpdate(
        { _id: salesOrder._id, status: "CONFIRMED" },
        {
          $set: {
            status: "DISPATCHED",
            dispatchedAt: new Date(),
          },
        },
        { session, new: true }
      );

      if (!updatedOrder) {
        throw new Error("SALES_ORDER_NOT_CONFIRMED");
      }

      for (const item of items) {
        const updatedInventory = await Inventory.findOneAndUpdate(
          {
            productId: new Types.ObjectId(item.productId),
            reservedQty: { $gte: item.quantity },
            physicalQty: { $gte: item.quantity },
          },
          {
            $inc: {
              physicalQty: -item.quantity,
              reservedQty: -item.quantity,
            },
          },
          { session, new: true }
        );

        if (!updatedInventory) {
          throw new Error(`INSUFFICIENT_RESERVED_STOCK:${item.productId}`);
        }
      }

      const dispatchNumber = await generateDispatchNumber(session);

      const [createdDispatch] = await Dispatch.create(
        [
          {
            dispatchNumber,
            salesOrderId: salesOrder._id,
            dispatchDate: new Date(),
            vehicleNumber: vehicleNumber.trim(),
            driverName: driverName.trim(),
          },
        ],
        { session }
      );

      await DispatchItem.insertMany(
        items.map((item: { productId: string; quantity: number }) => ({
          dispatchId: createdDispatch._id,
          productId: new Types.ObjectId(item.productId),
          quantity: item.quantity,
        })),
        { session }
      );

      return Dispatch.findById(createdDispatch._id)
        .session(session)
        .populate({
          path: "salesOrder",
          populate: [
            { path: "customer" },
            {
              path: "quotation",
              populate: { path: "enquiry" },
            },
          ],
        })
        .populate({
          path: "items",
          populate: {
            path: "product",
          },
        });
    });

    return res.status(201).json({
      success: true,
      message: "Sales Order dispatched successfully",
      data: dispatch,
    });
  } catch (error) {
    console.error("Dispatch Sales Order error:", error);

    const errorMessage = error instanceof Error ? error.message : "";

    if ((error as { code?: number })?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A dispatch already exists for this Sales Order",
      });
    }

    if (isWriteConflictError(error)) {
      return res.status(409).json({
        success: false,
        message: "Concurrent inventory operation detected. Please retry",
      });
    }

    if (errorMessage === "SALES_ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Sales Order not found",
      });
    }

    if (errorMessage === "SALES_ORDER_CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "Cancelled Sales Order cannot be dispatched",
      });
    }

    if (errorMessage === "SALES_ORDER_NOT_CONFIRMED") {
      return res.status(400).json({
        success: false,
        message: "Only a CONFIRMED Sales Order can be dispatched",
      });
    }

    if (errorMessage === "DISPATCH_ALREADY_EXISTS") {
      return res.status(409).json({
        success: false,
        message: "A dispatch already exists for this Sales Order",
      });
    }

    if (
      errorMessage === "INVALID_DISPATCH_ITEMS" ||
      errorMessage === "DUPLICATE_DISPATCH_PRODUCT" ||
      errorMessage === "PRODUCT_NOT_IN_ORDER" ||
      errorMessage === "ALL_ORDER_ITEMS_REQUIRED"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispatch items",
      });
    }

    if (errorMessage.startsWith("INVALID_DISPATCH_QUANTITY:")) {
      const productId = errorMessage.split(":")[1];

      return res.status(400).json({
        success: false,
        message: `Dispatch quantity must match Sales Order quantity for product ID ${productId}`,
      });
    }

    if (errorMessage.startsWith("INSUFFICIENT_RESERVED_STOCK:")) {
      const productId = errorMessage.split(":")[1];

      return res.status(409).json({
        success: false,
        message: `Insufficient reserved inventory for product ID ${productId}`,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to dispatch Sales Order",
    });
  }
};

export const cancelSalesOrder = async (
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

    const salesOrderId = String(req.params.id || "");

    if (!Types.ObjectId.isValid(salesOrderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Sales Order ID",
      });
    }

    const result = await runInTransaction(async (session) => {
      const existingOrder = await SalesOrder.findById(salesOrderId).session(
        session
      );

      if (!existingOrder) {
        throw new Error("SALES_ORDER_NOT_FOUND");
      }

      if (existingOrder.status !== "CONFIRMED") {
        throw new Error("ONLY_CONFIRMED_ORDER_CAN_BE_CANCELLED");
      }

      const cancelledOrder = await SalesOrder.findOneAndUpdate(
        { _id: existingOrder._id, status: "CONFIRMED" },
        {
          $set: {
            status: "CANCELLED",
            cancelledAt: new Date(),
          },
        },
        { session, new: true }
      );

      if (!cancelledOrder) {
        throw new Error("ONLY_CONFIRMED_ORDER_CAN_BE_CANCELLED");
      }

      const orderItems = await SalesOrderItem.find({
        salesOrderId: existingOrder._id,
      }).session(session);

      for (const item of orderItems) {
        const updated = await Inventory.findOneAndUpdate(
          {
            productId: item.productId,
            reservedQty: { $gte: item.quantity },
          },
          {
            $inc: { reservedQty: -item.quantity },
          },
          { session, new: true }
        );

        if (!updated) {
          throw new Error(
            `INVALID_RESERVED_QUANTITY:${String(item.productId)}`
          );
        }
      }

      return SalesOrder.findById(existingOrder._id)
        .session(session)
        .populate("customer")
        .populate({
          path: "quotation",
          populate: {
            path: "enquiry",
          },
        })
        .populate({
          path: "items",
          populate: {
            path: "product",
          },
        });
    });

    return res.status(200).json({
      success: true,
      message: "Sales Order cancelled successfully",
      data: result,
    });
  } catch (error) {
    console.error("Cancel Sales Order error:", error);

    const errorMessage = error instanceof Error ? error.message : "";

    if (isWriteConflictError(error)) {
      return res.status(409).json({
        success: false,
        message: "Concurrent inventory operation detected. Please retry",
      });
    }

    if (errorMessage === "SALES_ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Sales Order not found",
      });
    }

    if (errorMessage === "ONLY_CONFIRMED_ORDER_CAN_BE_CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "Only a CONFIRMED Sales Order can be cancelled",
      });
    }

    if (errorMessage.startsWith("INVALID_RESERVED_QUANTITY:")) {
      const productId = errorMessage.split(":")[1];

      return res.status(409).json({
        success: false,
        message: `Invalid reserved inventory for product ID ${productId}`,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to cancel Sales Order",
    });
  }
};
