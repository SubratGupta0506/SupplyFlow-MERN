import dotenv from "dotenv";
import request from "supertest";
import app from "../src/app";
import { connectDB, disconnectDB } from "../src/config/db";
import {
  Customer,
  Dispatch,
  DispatchItem,
  Enquiry,
  EnquiryItem,
  Inventory,
  Product,
  Quotation,
  QuotationItem,
  SalesOrder,
  SalesOrderItem,
} from "../src/models";

dotenv.config();

describe("SupplyFlow ERP - Mandatory Workflow Tests", () => {
  let adminToken: string;
  let testProductId: string;

  const enquiryIds: string[] = [];
  const quotationIds: string[] = [];
  const salesOrderIds: string[] = [];
  const customerIds: string[] = [];

  beforeAll(async () => {
    await connectDB();

    const product = await Product.findOne({ productCode: "IND-PUMP-001" });
    expect(product).not.toBeNull();
    testProductId = product!.id;

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "admin@supplyflow.com",
        password: "Admin@123",
      });

    expect(response.status).toBe(200);
    adminToken = response.body.data.token;
  });

  async function createTestEnquiry(quantity: number) {
    const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const response = await request(app)
      .post("/api/enquiries")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        companyName: `Automated Test Company ${unique}`,
        contactPerson: "Test User",
        mobile: `9${unique.slice(-9)}`,
        email: `test-${unique}@example.com`,
        city: "Bengaluru",
        requiredDate: "2026-12-31",
        notes: "Automated integration test",
        items: [
          {
            productId: testProductId,
            quantity,
          },
        ],
      });

    expect(response.status).toBe(201);

    const enquiry = response.body.data;

    enquiryIds.push(enquiry.id);
    customerIds.push(enquiry.customer.id);

    return enquiry;
  }

  async function createTestQuotation(enquiryId: string, quantity: number) {
    const response = await request(app)
      .post("/api/quotations")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        enquiryId,
        validUntil: "2026-12-31",
        discountPercent: 5,
        gstPercent: 18,
        items: [
          {
            productId: testProductId,
            quantity,
          },
        ],
      });

    expect(response.status).toBe(201);

    const quotation = response.body.data;

    quotationIds.push(quotation.id);

    return quotation;
  }

  test("quotation total is calculated correctly by the backend", async () => {
    const enquiry = await createTestEnquiry(2);

    const quotation = await createTestQuotation(enquiry.id, 2);

    expect(quotation.subtotal).toBe(37000);
    expect(quotation.discountAmount).toBe(1850);
    expect(quotation.taxableAmount).toBe(35150);
    expect(quotation.gstAmount).toBe(6327);
    expect(quotation.grandTotal).toBe(41477);
  });

  test("draft and rejected quotations cannot create Sales Orders", async () => {
    const enquiry = await createTestEnquiry(1);

    const quotation = await createTestQuotation(enquiry.id, 1);

    const draftResponse = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(draftResponse.status).toBe(400);

    const sentResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "SENT",
      });

    expect(sentResponse.status).toBe(200);

    const rejectedResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "REJECTED",
      });

    expect(rejectedResponse.status).toBe(200);

    const rejectedConvertResponse = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(rejectedConvertResponse.status).toBe(400);
  });

  test("same quotation cannot generate duplicate Sales Orders", async () => {
    const enquiry = await createTestEnquiry(1);

    const quotation = await createTestQuotation(enquiry.id, 1);

    const sentResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "SENT",
      });

    expect(sentResponse.status).toBe(200);

    const acceptedResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "ACCEPTED",
      });

    expect(acceptedResponse.status).toBe(200);

    const firstConvert = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(firstConvert.status).toBe(201);

    const salesOrder = firstConvert.body.data;

    salesOrderIds.push(salesOrder.id);

    const secondConvert = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(secondConvert.status).toBe(409);
  });

  test("cannot reserve more than available inventory", async () => {
    const inventoryBefore = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryBefore).not.toBeNull();

    const availableBefore =
      inventoryBefore!.physicalQty - inventoryBefore!.reservedQty;

    const excessiveQuantity = availableBefore + 1;

    const enquiry = await createTestEnquiry(excessiveQuantity);

    const quotation = await createTestQuotation(
      enquiry.id,
      excessiveQuantity
    );

    const sentResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "SENT",
      });

    expect(sentResponse.status).toBe(200);

    const acceptedResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "ACCEPTED",
      });

    expect(acceptedResponse.status).toBe(200);

    const convertResponse = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(convertResponse.status).toBe(201);

    const salesOrder = convertResponse.body.data;

    salesOrderIds.push(salesOrder.id);

    const confirmResponse = await request(app)
      .post(`/api/sales-orders/${salesOrder.id}/confirm`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(confirmResponse.status).toBe(409);

    const inventoryAfter = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryAfter).not.toBeNull();

    expect(inventoryAfter!.physicalQty).toBe(inventoryBefore!.physicalQty);

    expect(inventoryAfter!.reservedQty).toBe(inventoryBefore!.reservedQty);
  });

  test("Sales User cannot perform Admin-only operation", async () => {
    const salesLogin = await request(app)
      .post("/api/auth/login")
      .send({
        email: "sales@supplyflow.com",
        password: "Sales@123",
      });

    expect(salesLogin.status).toBe(200);

    const salesToken = salesLogin.body.data.token;

    const response = await request(app)
      .post("/api/sales-orders/1/confirm")
      .set("Authorization", `Bearer ${salesToken}`);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  test("confirmed Sales Order cancellation releases reserved inventory", async () => {
    const inventoryBefore = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryBefore).not.toBeNull();

    const enquiry = await createTestEnquiry(2);

    const quotation = await createTestQuotation(enquiry.id, 2);

    const sentResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "SENT",
      });

    expect(sentResponse.status).toBe(200);

    const acceptedResponse = await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        status: "ACCEPTED",
      });

    expect(acceptedResponse.status).toBe(200);

    const convertResponse = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(convertResponse.status).toBe(201);

    const salesOrder = convertResponse.body.data;

    salesOrderIds.push(salesOrder.id);

    const confirmResponse = await request(app)
      .post(`/api/sales-orders/${salesOrder.id}/confirm`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(confirmResponse.status).toBe(200);

    const inventoryAfterConfirm = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryAfterConfirm).not.toBeNull();

    expect(inventoryAfterConfirm!.reservedQty).toBe(
      inventoryBefore!.reservedQty + 2
    );

    const cancelResponse = await request(app)
      .post(`/api/sales-orders/${salesOrder.id}/cancel`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(cancelResponse.status).toBe(200);
    expect(cancelResponse.body.success).toBe(true);
    expect(cancelResponse.body.data.status).toBe("CANCELLED");

    const inventoryAfterCancel = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryAfterCancel).not.toBeNull();

    expect(inventoryAfterCancel!.physicalQty).toBe(
      inventoryBefore!.physicalQty
    );

    expect(inventoryAfterCancel!.reservedQty).toBe(
      inventoryBefore!.reservedQty
    );
  });

  test("confirmed Sales Order dispatch deducts physical and reserved inventory", async () => {
    const inventoryBefore = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryBefore).not.toBeNull();

    const enquiry = await createTestEnquiry(2);
    const quotation = await createTestQuotation(enquiry.id, 2);

    await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "SENT" })
      .expect(200);

    await request(app)
      .patch(`/api/quotations/${quotation.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "ACCEPTED" })
      .expect(200);

    const convertResponse = await request(app)
      .post(`/api/quotations/${quotation.id}/convert`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(convertResponse.status).toBe(201);
    const salesOrder = convertResponse.body.data;
    salesOrderIds.push(salesOrder.id);

    await request(app)
      .post(`/api/sales-orders/${salesOrder.id}/confirm`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    const dispatchResponse = await request(app)
      .post(`/api/sales-orders/${salesOrder.id}/dispatch`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        vehicleNumber: "KA01AB1234",
        driverName: "Ramesh Kumar",
        items: [
          {
            productId: testProductId,
            quantity: 2,
          },
        ],
      });

    expect(dispatchResponse.status).toBe(201);
    expect(dispatchResponse.body.success).toBe(true);
    expect(dispatchResponse.body.data.dispatchNumber).toMatch(/^DSP-/);

    const inventoryAfterDispatch = await Inventory.findOne({
      productId: testProductId,
    });

    expect(inventoryAfterDispatch).not.toBeNull();
    expect(inventoryAfterDispatch!.physicalQty).toBe(
      inventoryBefore!.physicalQty - 2
    );
    expect(inventoryAfterDispatch!.reservedQty).toBe(
      inventoryBefore!.reservedQty
    );

    // Restore physicalQty so seeded inventory remains consistent across runs
    await Inventory.updateOne(
      { productId: testProductId },
      { $inc: { physicalQty: 2 } }
    );
  });

  afterAll(async () => {
    for (const salesOrderId of salesOrderIds) {
      const dispatches = await Dispatch.find({ salesOrderId }).select("_id");

      for (const dispatch of dispatches) {
        await DispatchItem.deleteMany({ dispatchId: dispatch._id });
        await Dispatch.deleteOne({ _id: dispatch._id });
      }

      await SalesOrderItem.deleteMany({ salesOrderId });
      await SalesOrder.deleteOne({ _id: salesOrderId });
    }

    for (const quotationId of quotationIds) {
      await QuotationItem.deleteMany({ quotationId });
      await Quotation.deleteOne({ _id: quotationId });
    }

    for (const enquiryId of enquiryIds) {
      await EnquiryItem.deleteMany({ enquiryId });
      await Enquiry.deleteOne({ _id: enquiryId });
    }

    for (const customerId of customerIds) {
      await Customer.deleteOne({ _id: customerId });
    }

    await disconnectDB();
  });
});
