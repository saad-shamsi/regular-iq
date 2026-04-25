import mongoose from "mongoose";
import * as dotenv from "dotenv";
import path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

// Models
import User from "../lib/models/User";
import Business from "../lib/models/Business";
import Regulation from "../lib/models/Regulation";
import BusinessComplianceItem from "../lib/models/BusinessComplianceItem";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/regulariq";

async function runSeed() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected.");

  console.log("Clearing existing data...");
  await User.deleteMany({});
  await Business.deleteMany({});
  await Regulation.deleteMany({});
  await BusinessComplianceItem.deleteMany({});

  console.log("Seeding regulations...");
  const regulations = await Regulation.insertMany([
    {
      title: "Local Business Operating Licence",
      plainEnglishSummary: "A permit required to legally operate a business within city limits.",
      fullExplanation: "This licence ensures the business meets all local zoning, safety, and operational codes.",
      category: "licence",
      jurisdictionLevel: "local",
      jurisdictionCity: "Los Angeles",
      jurisdictionState: "CA",
      applicableBusinessTypes: ["restaurant", "retail", "other"],
      renewalPeriodDays: 365,
      sourceUrl: "https://example.gov/business-licence",
      isActive: true,
      enrichedByAi: true,
    },
    {
      title: "Fire Safety Inspection Certificate",
      plainEnglishSummary: "Annual inspection by the fire department.",
      fullExplanation: "Verifies fire alarms, extinguishers, and emergency exits meet code.",
      category: "fire",
      jurisdictionLevel: "local",
      jurisdictionCity: "Los Angeles",
      jurisdictionState: "CA",
      applicableBusinessTypes: ["restaurant", "retail", "clinic", "other"],
      renewalPeriodDays: 365,
      sourceUrl: "https://example.gov/fire-safety",
      isActive: true,
      enrichedByAi: true,
    },
    {
      title: "Food Handler Certificate",
      plainEnglishSummary: "Required for all employees handling unpackaged food.",
      fullExplanation: "Ensures staff understand safe food handling and sanitation practices.",
      category: "food_safety",
      jurisdictionLevel: "state",
      jurisdictionState: "CA",
      applicableBusinessTypes: ["restaurant", "food_truck"],
      renewalPeriodDays: 1095, // 3 years
      sourceUrl: "https://example.gov/food-safety",
      isActive: true,
      enrichedByAi: true,
    },
    {
      title: "Workers Compensation Insurance",
      plainEnglishSummary: "Insurance providing wage replacement and medical benefits to employees injured on the job.",
      fullExplanation: "Required by state law for businesses with 1 or more employees.",
      category: "labour",
      jurisdictionLevel: "state",
      jurisdictionState: "CA",
      applicableBusinessTypes: ["restaurant", "retail", "clinic", "construction", "other"],
      renewalPeriodDays: 365,
      sourceUrl: "https://example.gov/workers-comp",
      isActive: true,
      enrichedByAi: true,
    }
  ]);

  console.log("Creating demo user...");
  // Password is 'password123'
  const passwordHash = "$2b$10$wE/.7S8q.0J7/EZyZ2FvB.yWl1Xh25Q5502a2/0P.S9lX/H9.37K2";
  
  const user = await User.create({
    email: "demo@example.com",
    fullName: "Demo User",
    passwordHash: passwordHash,
    role: "owner",
    status: "active",
    emailVerified: new Date(),
  });

  console.log("Creating demo business...");
  const business = await Business.create({
    ownerId: user._id,
    name: "Demo Cafe & Bakery",
    businessType: "restaurant",
    country: "US",
    state: "CA",
    city: "Los Angeles",
    postalCode: "90001",
    employeeCount: "6_20",
    servesAlcohol: false,
    hasDineIn: true,
    plan: "starter",
    complianceScore: 75,
    onboardingCompleted: true,
    onboardingStep: 5,
  });

  console.log("Creating compliance items for demo business...");
  const today = new Date();
  
  const in5Days = new Date(today);
  in5Days.setDate(today.getDate() + 5);
  
  const in40Days = new Date(today);
  in40Days.setDate(today.getDate() + 40);

  const past10Days = new Date(today);
  past10Days.setDate(today.getDate() - 10);

  await BusinessComplianceItem.insertMany([
    {
      businessId: business._id,
      regulationId: regulations[0]._id, // Operating Licence
      status: "active",
      expiryDate: in40Days,
      notes: "Auto-generated seed active item",
    },
    {
      businessId: business._id,
      regulationId: regulations[1]._id, // Fire Safety
      status: "expiring_soon",
      expiryDate: in5Days,
      notes: "Auto-generated seed expiring item",
    },
    {
      businessId: business._id,
      regulationId: regulations[2]._id, // Food Handler
      status: "missing",
      notes: "Auto-generated seed missing item",
    },
    {
      businessId: business._id,
      regulationId: regulations[3]._id, // Workers Comp
      status: "expired",
      expiryDate: past10Days,
      notes: "Auto-generated seed expired item",
    }
  ]);

  console.log("Seed complete! You can log in with demo@example.com / password123");
  await mongoose.disconnect();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
