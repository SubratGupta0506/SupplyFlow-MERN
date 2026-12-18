import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { connectDB, disconnectDB } from "./config/db";
import { Inventory, Product, User } from "./models";

dotenv.config();

async function main() {
  console.log("Seeding SupplyFlow ERP database...");

  await connectDB();

  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const salesPassword = await bcrypt.hash("Sales@123", 10);

  await User.findOneAndUpdate(
    { email: "admin@supplyflow.com" },
    {
      $set: {
        name: "System Administrator",
        passwordHash: adminPassword,
        role: "ADMIN",
        isActive: true,
      },
      $setOnInsert: {
        email: "admin@supplyflow.com",
      },
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: "sales@supplyflow.com" },
    {
      $set: {
        name: "Sales Executive",
        passwordHash: salesPassword,
        role: "SALES_USER",
        isActive: true,
      },
      $setOnInsert: {
        email: "sales@supplyflow.com",
      },
    },
    { upsert: true, new: true }
  );

  const products = [
    {
      productCode: "IND-PUMP-001",
      productName: "Industrial Water Pump",
      category: "Pumps",
      unit: "Piece",
      basePrice: 18500,
      physicalQty: 100,
    },
    {
      productCode: "IND-MOTOR-001",
      productName: "Three Phase Industrial Motor",
      category: "Motors",
      unit: "Piece",
      basePrice: 32000,
      physicalQty: 75,
    },
    {
      productCode: "IND-VALVE-001",
      productName: "Industrial Control Valve",
      category: "Valves",
      unit: "Piece",
      basePrice: 8500,
      physicalQty: 150,
    },
    {
      productCode: "IND-BEAR-001",
      productName: "Heavy Duty Ball Bearing",
      category: "Bearings",
      unit: "Piece",
      basePrice: 2400,
      physicalQty: 500,
    },
    {
      productCode: "IND-COMP-001",
      productName: "Industrial Air Compressor",
      category: "Compressors",
      unit: "Piece",
      basePrice: 67500,
      physicalQty: 40,
    },
    {
      productCode: "IND-GEAR-001",
      productName: "Industrial Gearbox",
      category: "Gearboxes",
      unit: "Piece",
      basePrice: 42500,
      physicalQty: 60,
    },
    {
      productCode: "IND-FLTR-001",
      productName: "Industrial Hydraulic Filter",
      category: "Filtration",
      unit: "Piece",
      basePrice: 5600,
      physicalQty: 200,
    },
    {
      productCode: "IND-PANEL-001",
      productName: "Industrial Control Panel",
      category: "Electrical",
      unit: "Piece",
      basePrice: 28500,
      physicalQty: 50,
    },
  ];

  for (const item of products) {
    const product = await Product.findOneAndUpdate(
      { productCode: item.productCode },
      {
        $set: {
          productName: item.productName,
          category: item.category,
          unit: item.unit,
          basePrice: item.basePrice,
          isActive: true,
        },
        $setOnInsert: {
          productCode: item.productCode,
        },
      },
      { upsert: true, new: true }
    );

    await Inventory.findOneAndUpdate(
      { productId: product._id },
      {
        $set: {
          physicalQty: item.physicalQty,
        },
        $setOnInsert: {
          productId: product._id,
          reservedQty: 0,
        },
      },
      { upsert: true, new: true }
    );
  }

  console.log("Seed completed successfully.");
  console.log("Admin: admin@supplyflow.com / Admin@123");
  console.log("Sales: sales@supplyflow.com / Sales@123");
  console.log(`${products.length} products created/updated.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDB();
  });

