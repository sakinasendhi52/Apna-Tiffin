import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import ProviderProfile from "./models/ProviderProfile.js";
import FoodCategory from "./models/FoodCategory.js";
import SubscriptionPlan from "./models/SubscriptionPlan.js";

// --------------------------------------------------
// SAMPLE CUSTOMERS
// --------------------------------------------------

const customers = [
  ["Aarav Patel", "customer01@apnatiffin.com"],
  ["Diya Shah", "customer02@apnatiffin.com"],
  ["Krish Mehta", "customer03@apnatiffin.com"],
  ["Ananya Desai", "customer04@apnatiffin.com"],
  ["Vivaan Joshi", "customer05@apnatiffin.com"],
  ["Isha Trivedi", "customer06@apnatiffin.com"],
  ["Reyansh Modi", "customer07@apnatiffin.com"],
  ["Myra Bhatt", "customer08@apnatiffin.com"],
  ["Aditya Parmar", "customer09@apnatiffin.com"],
  ["Sara Gandhi", "customer10@apnatiffin.com"],
  ["Arjun Patel", "customer11@apnatiffin.com"],
  ["Kavya Shah", "customer12@apnatiffin.com"],
  ["Rohan Mehta", "customer13@apnatiffin.com"],
  ["Nisha Desai", "customer14@apnatiffin.com"],
  ["Dev Joshi", "customer15@apnatiffin.com"],
  ["Mira Trivedi", "customer16@apnatiffin.com"],
  ["Yash Modi", "customer17@apnatiffin.com"],
  ["Riya Bhatt", "customer18@apnatiffin.com"],
  ["Harsh Parmar", "customer19@apnatiffin.com"],
  ["Tara Gandhi", "customer20@apnatiffin.com"],
];

// --------------------------------------------------
// SAMPLE PROVIDERS
// --------------------------------------------------

const providers = [
  {
    name: "Rajesh Patel",
    email: "provider01@apnatiffin.com",
    businessName: "Gujarati Ghar Ka Khana",
    description: "Fresh homemade Gujarati meals prepared with traditional recipes.",
    specialties: ["Gujarati Thali", "Dal Rice", "Thepla"],
    foodType: ["veg", "jain"],
    locality: "Adajan",
    experience: 8,
  },
  {
    name: "Priya Shah",
    email: "provider02@apnatiffin.com",
    businessName: "Punjabi Tadka Kitchen",
    description: "Authentic Punjabi homemade food with delicious curries.",
    specialties: ["Punjabi Food", "Paratha", "Paneer"],
    foodType: ["veg"],
    locality: "Vesu",
    experience: 6,
  },
  {
    name: "Amit Mehta",
    email: "provider03@apnatiffin.com",
    businessName: "South Indian Meals",
    description: "Fresh South Indian breakfast and meal options.",
    specialties: ["Idli", "Dosa", "Uttapam"],
    foodType: ["veg", "vegan"],
    locality: "Varachha",
    experience: 5,
  },
  {
    name: "Neha Desai",
    email: "provider04@apnatiffin.com",
    businessName: "Healthy Bowl Kitchen",
    description: "Healthy homemade meals with balanced nutrition.",
    specialties: ["Healthy Meals", "Salads", "Millet Food"],
    foodType: ["veg", "vegan"],
    locality: "Piplod",
    experience: 4,
  },
  {
    name: "Karan Joshi",
    email: "provider05@apnatiffin.com",
    businessName: "North Indian Rasoi",
    description: "North Indian homemade meals with fresh ingredients.",
    specialties: ["North Indian", "Roti Sabzi", "Dal Makhani"],
    foodType: ["veg", "non_veg"],
    locality: "City Light",
    experience: 7,
  },
  {
    name: "Pooja Trivedi",
    email: "provider06@apnatiffin.com",
    businessName: "Jain Food Corner",
    description: "Pure Jain meals prepared without onion and garlic.",
    specialties: ["Jain Food", "Jain Thali", "Khichdi"],
    foodType: ["jain"],
    locality: "Athwa",
    experience: 9,
  },
  {
    name: "Rahul Modi",
    email: "provider07@apnatiffin.com",
    businessName: "Homestyle Non Veg Kitchen",
    description: "Homemade non-vegetarian meals and traditional dishes.",
    specialties: ["Chicken Curry", "Egg Curry", "Rice"],
    foodType: ["non_veg"],
    locality: "Udhna",
    experience: 5,
  },
  {
    name: "Sneha Bhatt",
    email: "provider08@apnatiffin.com",
    businessName: "Breakfast Express",
    description: "Fresh breakfast and evening snacks delivered daily.",
    specialties: ["Breakfast", "Poha", "Sandwiches"],
    foodType: ["veg"],
    locality: "Pal",
    experience: 3,
  },
  {
    name: "Manish Parmar",
    email: "provider09@apnatiffin.com",
    businessName: "Desi Tiffin House",
    description: "Affordable everyday homemade tiffin service.",
    specialties: ["Daily Tiffin", "Gujarati Food", "Roti Sabzi"],
    foodType: ["veg"],
    locality: "Katargam",
    experience: 10,
  },
  {
    name: "Ritu Gandhi",
    email: "provider10@apnatiffin.com",
    businessName: "Vegan Fresh Kitchen",
    description: "Fresh plant-based homemade meals.",
    specialties: ["Vegan Food", "Salads", "Healthy Meals"],
    foodType: ["vegan"],
    locality: "Dumas Road",
    experience: 4,
  },
];

// --------------------------------------------------
// FOOD CATEGORIES
// --------------------------------------------------

const categories = [
  ["Gujarati Food", "gujarati-food", "Traditional homemade Gujarati meals."],
  ["Punjabi Food", "punjabi-food", "Delicious Punjabi dishes and curries."],
  ["South Indian", "south-indian", "Idli, dosa, uttapam and more."],
  ["North Indian", "north-indian", "Traditional North Indian meals."],
  ["Jain Food", "jain-food", "Jain meals without onion and garlic."],
  ["Healthy Meals", "healthy-meals", "Nutritious and balanced homemade food."],
  ["Vegan Food", "vegan-food", "Fresh plant-based meals."],
  ["Non-Veg Food", "non-veg-food", "Homemade non-vegetarian meals."],
  ["Breakfast", "breakfast", "Fresh breakfast options."],
  ["Lunch", "lunch", "Homemade lunch meals."],
  ["Dinner", "dinner", "Fresh homemade dinner options."],
  ["Snacks", "snacks", "Evening snacks and light bites."],
  ["Chinese Food", "chinese-food", "Popular Chinese-style dishes."],
  ["Desserts", "desserts", "Homemade sweets and desserts."],
  ["Daily Tiffin", "daily-tiffin", "Affordable everyday tiffin meals."],
];

// --------------------------------------------------
// SUBSCRIPTION PLAN TEMPLATES
// --------------------------------------------------

const planTemplates = [
  {
    name: "Daily Lunch Plan",
    description: "Fresh homemade lunch delivered every day.",
    planType: "daily",
    mealType: "lunch",
    durationDays: 1,
    price: 100,
    mealsPerWeek: 1,
  },
  {
    name: "Weekly Lunch Plan",
    description: "Seven days of fresh homemade lunch.",
    planType: "weekly",
    mealType: "lunch",
    durationDays: 7,
    price: 650,
    mealsPerWeek: 7,
  },
  {
    name: "Monthly Lunch Plan",
    description: "Affordable monthly homemade lunch subscription.",
    planType: "monthly",
    mealType: "lunch",
    durationDays: 30,
    price: 2500,
    mealsPerWeek: 7,
  },
  {
    name: "Monthly Dinner Plan",
    description: "Fresh homemade dinner for the entire month.",
    planType: "monthly",
    mealType: "dinner",
    durationDays: 30,
    price: 2600,
    mealsPerWeek: 7,
  },
  {
    name: "Monthly Full Meal Plan",
    description: "Lunch and dinner homemade meals for one month.",
    planType: "monthly",
    mealType: "all_meals",
    durationDays: 30,
    price: 4800,
    mealsPerWeek: 14,
  },
  {
    name: "Weekly Breakfast Plan",
    description: "Fresh breakfast delivered throughout the week.",
    planType: "weekly",
    mealType: "breakfast",
    durationDays: 7,
    price: 450,
    mealsPerWeek: 7,
  },
  {
    name: "Monthly Jain Meal Plan",
    description: "Monthly subscription for fresh Jain meals.",
    planType: "monthly",
    mealType: "lunch",
    durationDays: 30,
    price: 2700,
    mealsPerWeek: 7,
    foodType: "jain",
  },
  {
    name: "Monthly Healthy Meal Plan",
    description: "Nutritious homemade meals for a healthy lifestyle.",
    planType: "monthly",
    mealType: "lunch",
    durationDays: 30,
    price: 3000,
    mealsPerWeek: 7,
    foodType: "vegan",
  },
];

// --------------------------------------------------
// SEED DATABASE
// --------------------------------------------------

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log("\nStarting APNA-TIFFIN sample data insertion...\n");

    // Find existing admin
    const admin = await User.findOne({ role: "admin" });

    if (!admin) {
      throw new Error(
        "No admin account found. Create an admin account before running this script."
      );
    }

    // 1. Create customers
    let customerCount = 0;

    for (let i = 0; i < customers.length; i++) {
      const [name, email] = customers[i];

      const existing = await User.findOne({ email });

      if (!existing) {
        await User.create({
          name,
          email,
          password: "Apna@12345",
          role: "customer",
          isEmailVerified: true,
          accountStatus: "active",
        });

        customerCount++;
      }
    }

    console.log(`Customers added: ${customerCount}`);

    // 2. Create providers and profiles
    let providerCount = 0;
    const createdProviders = [];

    for (let i = 0; i < providers.length; i++) {
      const provider = providers[i];

      let user = await User.findOne({ email: provider.email });

      if (!user) {
        user = await User.create({
          name: provider.name,
          email: provider.email,
          password: "Apna@12345",
          role: "provider",
          isEmailVerified: true,
          accountStatus: "active",
          businessName: provider.businessName,
          businessDescription: provider.description,
          foodSpecialties: provider.specialties,
          deliveryAvailable: true,
          pickupAvailable: true,
        });

        providerCount++;
      }

      if (user.role !== "provider") {
        console.warn(`Skipping ${provider.email}: account is not a provider.`);
        continue;
      }

      let profile = await ProviderProfile.findOne({
        user: user._id,
      });

      if (!profile) {
        profile = await ProviderProfile.create({
          user: user._id,
          businessName: provider.businessName,
          description: provider.description,
          experience: provider.experience,
          foodSpecialties: provider.specialties,
          foodType: provider.foodType,
          address: {
            street: `${provider.locality} Main Road`,
            locality: provider.locality,
            city: "Surat",
            state: "Gujarat",
            pincode: "395007",
          },
          serviceRadius: 5,
          deliveryAvailable: true,
          pickupAvailable: true,
          verificationStatus: "approved",
          isAcceptingOrders: true,
          isAvailable: true,
        });
      }

      createdProviders.push({
        profile,
        foodType: provider.foodType,
      });
    }

    console.log(`Providers added: ${providerCount}`);
    console.log(`Provider profiles available: ${createdProviders.length}`);

    // 3. Create food categories
    let categoryCount = 0;

    for (const [name, slug, description] of categories) {
      const existing = await FoodCategory.findOne({
        $or: [{ name }, { slug }],
      });

      if (!existing) {
        await FoodCategory.create({
          name,
          slug,
          description,
          isActive: true,
          createdBy: admin._id,
        });

        categoryCount++;
      }
    }

    console.log(`Food categories added: ${categoryCount}`);

    // 4. Create subscription plans
    let planCount = 0;

    for (const providerData of createdProviders) {
      for (const template of planTemplates) {
        const foodType =
          template.foodType ||
          providerData.foodType[0] ||
          "veg";

        const existing = await SubscriptionPlan.findOne({
          providerProfile: providerData.profile._id,
          name: template.name,
        });

        if (!existing) {
          await SubscriptionPlan.create({
            providerProfile: providerData.profile._id,
            name: template.name,
            description: template.description,
            planType: template.planType,
            mealType: template.mealType,
            foodType,
            mealsPerWeek: template.mealsPerWeek,
            durationDays: template.durationDays,
            price: template.price,
            availableDays: [
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
              "saturday",
              "sunday",
            ],
            deliveryAvailable: true,
            pickupAvailable: true,
            maxSubscribers: 50,
            isActive: true,
          });

          planCount++;
        }
      }
    }

    console.log(`Subscription plans added: ${planCount}`);

    console.log("\n==================================");
    console.log("APNA-TIFFIN SEEDING COMPLETED!");
    console.log("==================================");
    console.log(`Customers added: ${customerCount}`);
    console.log(`Providers added: ${providerCount}`);
    console.log(`Categories added: ${categoryCount}`);
    console.log(`Subscription plans added: ${planCount}`);
    console.log("==================================\n");

  } catch (error) {
    console.error("\nSeeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedDatabase();