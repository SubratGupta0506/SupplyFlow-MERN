import { Response } from "express";
import { ClientSession, Types } from "mongoose";
import {
  Enquiry,
  Product,
  Quotation,
  QuotationItem,
} from "../models";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  CreateQuotationInput,
  UpdateQuotationStatusInput,
} from "../validators/quotation.validator";
import { runInTransaction } from "../utils/transaction";

const generateQuotationNumber = async (
  session: ClientSession
): Promise<string> => {
  const year = new Date().getFullYear();

  const lastQuotation = await Quotation.findOne({
    quotationNumber: new RegExp(`^QUO-${year}-`),
  })
    .sort({ quotationNumber: -1 })
    .session(session);

  const nextNumber = lastQuotation
    ? Number(lastQuotation.quotationNumber.split("-")[2]) + 1
    : 1;

  return `QUO-${year}-${String(nextNumber).padStart(5, "0")}`;
};

const roundMoney = (value: number): number => {
  return Math.round((value + Number.EPSILON) * 100) / 100;
};

export const createQuotation = async (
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

    const data = req.body as CreateQuotationInput;

    if (data.validUntil < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Quotation validity date cannot be in the past",
      });
    }

    const quotation = await runInTransaction(async (session) => {
      const enquiry = await Enquiry.findById(data.enquiryId)
        .session(session)
        .populate("customer")
        .populate("items")
        .populate("quotation");

      if (!enquiry) {
        throw new Error("ENQUIRY_NOT_FOUND");
      }

      if (enquiry.quotation) {
        throw new Error("QUOTATION_ALREADY_EXISTS");
      }

      if (enquiry.status !== "NEW") {
        throw new Error("INVALID_ENQUIRY_STATUS");
      }

      const enquiryItems = enquiry.items ?? [];

      const enquiryProductMap = new Map(
        enquiryItems.map((item) => [String(item.productId), item.quantity])
      );

      const requestedProductIds = data.items.map((item) => item.productId);

      if (new Set(requestedProductIds).size !== requestedProductIds.length) {
        throw new Error("DUPLICATE_PRODUCTS");
      }

      for (const item of data.items) {
        const enquiryQuantity = enquiryProductMap.get(item.productId);

        if (enquiryQuantity === undefined) {
          throw new Error("PRODUCT_NOT_IN_ENQUIRY");
        }

        if (item.quantity !== enquiryQuantity) {
          throw new Error("QUANTITY_MISMATCH");
        }
      }

      if (data.items.length !== enquiryItems.length) {
        throw new Error("ENQUIRY_ITEMS_MISMATCH");
      }

      const products = await Product.find({
        _id: {
          $in: requestedProductIds.map((id) => new Types.ObjectId(id)),
        },
        isActive: true,
      }).session(session);

      if (products.length !== requestedProductIds.length) {
        throw new Error("INVALID_PRODUCTS");
      }

      const productMap = new Map(
        products.map((product) => [product.id, product])
      );

      let subtotal = 0;
      let discountAmount = 0;
      let taxableAmount = 0;
      let gstAmount = 0;

      const quotationItems = data.items.map((item) => {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new Error("INVALID_PRODUCT");
        }

        const unitPrice = Number(product.basePrice);

        const grossAmount = roundMoney(unitPrice * item.quantity);

        const itemDiscount = roundMoney(
          grossAmount * (data.discountPercent / 100)
        );

        const itemTaxable = roundMoney(grossAmount - itemDiscount);

        const itemGst = roundMoney(itemTaxable * (data.gstPercent / 100));

        const lineAmount = roundMoney(itemTaxable + itemGst);

        subtotal += grossAmount;
        discountAmount += itemDiscount;
        taxableAmount += itemTaxable;
        gstAmount += itemGst;

        return {
          productId: new Types.ObjectId(item.productId),
          quantity: item.quantity,
          unitPrice,
          discountPercent: data.discountPercent,
          gstPercent: data.gstPercent,
          lineAmount,
        };
      });

      subtotal = roundMoney(subtotal);
      discountAmount = roundMoney(discountAmount);
      taxableAmount = roundMoney(taxableAmount);
      gstAmount = roundMoney(gstAmount);

      const grandTotal = roundMoney(taxableAmount + gstAmount);

      const updatedEnquiry = await Enquiry.findOneAndUpdate(
        { _id: enquiry._id, status: "NEW" },
        { $set: { status: "QUOTED" } },
        { session, new: true }
      );

      if (!updatedEnquiry) {
        throw new Error("INVALID_ENQUIRY_STATUS");
      }

      const quotationNumber = await generateQuotationNumber(session);

      const [createdQuotation] = await Quotation.create(
        [
          {
            quotationNumber,
            enquiryId: enquiry._id,
            customerId: enquiry.customerId,
            createdById: new Types.ObjectId(req.user!.userId),
            quotationDate: new Date(),
            validUntil: data.validUntil,
            discountPercent: data.discountPercent,
            gstPercent: data.gstPercent,
            subtotal,
            discountAmount,
            taxableAmount,
            gstAmount,
            grandTotal,
            status: "DRAFT",
          },
        ],
        { session }
      );

      await QuotationItem.insertMany(
        quotationItems.map((item) => ({
          ...item,
          quotationId: createdQuotation._id,
        })),
        { session }
      );

      return Quotation.findById(createdQuotation._id)
        .session(session)
        .populate("customer")
        .populate("enquiry")
        .populate({
          path: "items",
          populate: {
            path: "product",
          },
        });
    });

    return res.status(201).json({
      success: true,
      message: "Quotation created successfully",
      data: quotation,
    });
  } catch (error) {
    console.error("Create quotation error:", error);

    if ((error as { code?: number })?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A quotation already exists for this enquiry",
      });
    }

    const errorMessage = error instanceof Error ? error.message : "";

    const errorResponses: Record<
      string,
      { status: number; message: string }
    > = {
      ENQUIRY_NOT_FOUND: {
        status: 404,
        message: "Enquiry not found",
      },
      QUOTATION_ALREADY_EXISTS: {
        status: 409,
        message: "A quotation already exists for this enquiry",
      },
      INVALID_ENQUIRY_STATUS: {
        status: 400,
        message: "Quotation can only be created for a NEW enquiry",
      },
      DUPLICATE_PRODUCTS: {
        status: 400,
        message: "Duplicate products are not allowed",
      },
      PRODUCT_NOT_IN_ENQUIRY: {
        status: 400,
        message: "Quotation contains a product not present in the enquiry",
      },
      QUANTITY_MISMATCH: {
        status: 400,
        message: "Quotation quantity must match enquiry quantity",
      },
      ENQUIRY_ITEMS_MISMATCH: {
        status: 400,
        message: "Quotation must contain all enquiry products",
      },
      INVALID_PRODUCTS: {
        status: 400,
        message: "One or more products are invalid or inactive",
      },
      INVALID_PRODUCT: {
        status: 400,
        message: "Invalid product",
      },
    };

    const response = errorResponses[errorMessage];

    if (response) {
      return res.status(response.status).json({
        success: false,
        message: response.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create quotation",
    });
  }
};

export const getQuotations = async (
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

    const quotations = await Quotation.find()
      .populate("customer")
      .populate({
        path: "enquiry",
        select: "enquiryNumber enquiryDate requiredDate status",
      })
      .populate({
        path: "createdBy",
        select: "name email role",
      })
      .populate({
        path: "items",
        populate: {
          path: "product",
        },
      })
      .populate({
        path: "salesOrder",
        select: "orderNumber status quotationId",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: quotations,
    });
  } catch (error) {
    console.error("Get quotations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch quotations",
    });
  }
};

export const updateQuotationStatus = async (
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

    const data = req.body as UpdateQuotationStatusInput;
    const requestedStatus = data.status;

    const validTransitions: Record<string, string[]> = {
      DRAFT: ["SENT"],
      SENT: ["ACCEPTED", "REJECTED"],
      ACCEPTED: [],
      REJECTED: [],
    };

    const updatedQuotation = await runInTransaction(async (session) => {
      const quotation = await Quotation.findById(quotationId)
        .session(session)
        .populate("salesOrder");

      if (!quotation) {
        throw new Error("QUOTATION_NOT_FOUND");
      }

      const currentStatus = quotation.status;

      if (!validTransitions[currentStatus].includes(requestedStatus)) {
        throw new Error(
          `INVALID_TRANSITION:${currentStatus}:${requestedStatus}`
        );
      }

      if (requestedStatus === "REJECTED" && quotation.salesOrder) {
        throw new Error("QUOTATION_HAS_SALES_ORDER");
      }

      const updated = await Quotation.findOneAndUpdate(
        { _id: quotation._id, status: currentStatus },
        { $set: { status: requestedStatus } },
        { session, new: true }
      );

      if (!updated) {
        throw new Error(
          `INVALID_TRANSITION:${currentStatus}:${requestedStatus}`
        );
      }

      if (requestedStatus === "ACCEPTED") {
        await Enquiry.findByIdAndUpdate(
          quotation.enquiryId,
          { $set: { status: "WON" } },
          { session }
        );
      }

      if (requestedStatus === "REJECTED") {
        await Enquiry.findByIdAndUpdate(
          quotation.enquiryId,
          { $set: { status: "LOST" } },
          { session }
        );
      }

      return updated;
    });

    return res.status(200).json({
      success: true,
      message: `Quotation ${requestedStatus.toLowerCase()} successfully`,
      data: updatedQuotation,
    });
  } catch (error) {
    console.error("Update quotation status error:", error);

    const errorMessage = error instanceof Error ? error.message : "";

    if (errorMessage === "QUOTATION_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    if (errorMessage.startsWith("INVALID_TRANSITION:")) {
      const [, currentStatus, requestedStatus] = errorMessage.split(":");
      return res.status(400).json({
        success: false,
        message: `Invalid quotation status transition from ${currentStatus} to ${requestedStatus}`,
      });
    }

    if (errorMessage === "QUOTATION_HAS_SALES_ORDER") {
      return res.status(400).json({
        success: false,
        message: "Quotation with a sales order cannot be rejected",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update quotation status",
    });
  }
};
