import dotenv from "dotenv";

dotenv.config();

const { default: connectDB } = await import("../config/db.js");
const { default: FoodItem } = await import("../models/FoodItem.js");

const migrateFoodItemModeration = async () => {
  try {
    await connectDB();

    console.log("Starting food item moderation migration...");

    // Find older food items without moderationStatus
    const oldItems = await FoodItem.find({
      moderationStatus: { $exists: false },
    });

    console.log(`Found ${oldItems.length} old food items.`);

    let migratedCount = 0;

    for (const item of oldItems) {
      // Preserve the old approval decision if it exists
      item.moderationStatus =
        item.isApproved === true ? "approved" : "pending";

      item.moderationReason = "";
      item.reviewedBy = null;
      item.reviewedAt = null;

      await item.save();

      migratedCount++;
    }

    console.log(
      `Successfully migrated ${migratedCount} food items.`
    );

    console.log("Food item migration completed successfully!");

    process.exit(0);
  } catch (error) {
    console.error("Food item migration failed:", error);
    process.exit(1);
  }
};

migrateFoodItemModeration();