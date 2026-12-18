import { Response } from "express";
import { ClientSession, Types } from "mongoose";
import { Customer, Enquiry, EnquiryItem, Product } from "../models";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { CreateEnquiryInput } from "../validators/enquiry.validator";
import { runInTransaction } from "../utils/transaction";

const generateEnquiryNumber = async (
  session: ClientSession
): Promise<string> => {
  const year = new Date().getFullYear();

  const lastEnquiry = await Enquiry.findOne({
    enquiryNumber: new RegExp(`^ENQ-${year}-`),
  })
    .sort({ enquiryNumber: -1 })
    .session(session);

  const nextNumber = lastEnquiry
    ? Number(lastEnquiry.enquiryNumber.split("-")[2]) + 1
    : 1;

  return `ENQ-${year}-${String(nextNumber).padStart(5, "0")}`;
};

export const createEnquiry = async (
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

    const data = req.body as CreateEnquiryInput;

    if (data.requiredDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Required date cannot be in the past",
      });
    }

    const productIds = data.items.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate products are not allowed in an enquiry",
      });
    }

    const products = await Product.find({
      _id: { $in: productIds.map((id) => new Types.ObjectId(id)) },
      isActive: true,
    }).select("_id");

    if (products.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products are invalid or inactive",
      });
    }

    const enquiry = await runInTransaction(async (session) => {
      const [customer] = await Customer.create(
        [
          {
            companyName: data.companyName,
            contactPerson: data.contactPerson,
            mobile: data.mobile,
            email: data.email.toLowerCase(),
            city: data.city,
          },
        ],
        { session }
      );

      const enquiryNumber = await generateEnquiryNumber(session);

      const [createdEnquiry] = await Enquiry.create(
        [
          {
            enquiryNumber,
            customerId: customer._id,
            createdById: new Types.ObjectId(req.user!.userId),
            enquiryDate: data.enquiryDate ?? new Date(),
            requiredDate: data.requiredDate,
            notes: data.notes,
            status: "NEW",
          },
        ],
        { session }
      );

      await EnquiryItem.insertMany(
        data.items.map((item) => ({
          enquiryId: createdEnquiry._id,
          productId: new Types.ObjectId(item.productId),
          quantity: item.quantity,
        })),
        { session }
      );

      return Enquiry.findById(createdEnquiry._id)
        .session(session)
        .populate("customer")
        .populate({
          path: "items",
          populate: {
            path: "product",
          },
        });
    });

    return res.status(201).json({
      success: true,
      message: "Enquiry created successfully",
      data: enquiry,
    });
  } catch (error) {
    console.error("Create enquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create enquiry",
    });
  }
};

export const getEnquiries = async (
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

    const enquiries = await Enquiry.find()
      .populate("customer")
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
        path: "quotation",
        select: "quotationNumber status grandTotal enquiryId",
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: enquiries,
    });
  } catch (error) {
    console.error("Get enquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch enquiries",
    });
  }
};
