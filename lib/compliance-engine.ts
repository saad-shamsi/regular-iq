/**
 * compliance-engine.ts
 * Generates a personalised compliance checklist for a restaurant based on its profile.
 * Uses the 50-state compliance-rules.json as primary source + federal hardcoded rules.
 */

import complianceRules from "@/lib/compliance-rules.json";

export interface BusinessProfile {
  restaurantSubtype: string;
  state: string;
  city?: string;
  employeeCount: string; // "1_5" | "6_20" | "21_50" | "50_plus"
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
  hasCatering: boolean;
  hasOutdoorSeating: boolean;
  hasDriveThrough: boolean;
  hasUnder18Workers: boolean;
  is24Hours: boolean;
  seatingCapacity?: number | null;
}

export interface ComplianceChecklistItem {
  key: string;
  title: string;
  description: string;
  category: string;
  jurisdiction: "federal" | "state" | "local";
  isMandatory: boolean;
  renewalPeriod: string | null;
  guideUrl: string | null;
  guideCost: string | null;
  guideProcess: string | null;
  penaltyInfo: string | null;
}

function getEmployeeCountMin(employeeCount: string): number {
  switch (employeeCount) {
    case "1_5": return 1;
    case "6_20": return 6;
    case "21_50": return 21;
    case "50_plus": return 50;
    default: return 1;
  }
}

function slugify(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/(^_|_$)/g, "");
}

// Federal requirements always applied
const FEDERAL_RULES: ComplianceChecklistItem[] = [
  {
    key: "federal_ein",
    title: "Employer Identification Number (EIN)",
    description: "Federal tax ID required for all businesses with employees. Issued by the IRS at no cost. Required for payroll, banking, and tax filings.",
    category: "tax",
    jurisdiction: "federal",
    isMandatory: true,
    renewalPeriod: null,
    guideUrl: "https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online",
    guideCost: "Free",
    guideProcess: "Apply online at IRS.gov in minutes. You'll receive your EIN immediately. Also available by fax (4 days) or mail (4-5 weeks).",
    penaltyInfo: "Operating without an EIN when required can result in payroll penalties, backup withholding (24% of payments), and inability to open a business bank account.",
  },
  {
    key: "federal_flsa",
    title: "Fair Labor Standards Act (FLSA) Compliance Poster",
    description: "Federal law establishing minimum wage ($7.25/hr federal, may be higher by state), overtime pay (1.5x after 40hrs/week), and child labor standards. Employers must display the official DOL poster.",
    category: "labour",
    jurisdiction: "federal",
    isMandatory: true,
    renewalPeriod: null,
    guideUrl: "https://www.dol.gov/agencies/whd/posters",
    guideCost: "Free",
    guideProcess: "Download and print the official 'Employee Rights Under the Fair Labor Standards Act' poster from DOL.gov. Must be displayed in a conspicuous place.",
    penaltyInfo: "Violation penalties: Up to $1,000 per violation for child labor breaches. Repeated or willful minimum wage violations: up to $10,000 per violation.",
  },
  {
    key: "federal_osha_poster",
    title: "OSHA Job Safety and Health Poster",
    description: "All employers covered by the Occupational Safety and Health Act must display the OSHA 'It's the Law' poster. Required in restaurants with any employees.",
    category: "labour",
    jurisdiction: "federal",
    isMandatory: true,
    renewalPeriod: null,
    guideUrl: "https://www.osha.gov/publications/poster",
    guideCost: "Free",
    guideProcess: "Download free from OSHA.gov or order free printed copies. Must be posted where employees can see it.",
    penaltyInfo: "Civil penalties up to $15,625 per violation for failure to post required notices.",
  },
  {
    key: "federal_fmla_poster",
    title: "FMLA Employer Notice (50+ employees)",
    description: "Family and Medical Leave Act notice required for employers with 50+ employees within 75 miles. Employees must be notified of their FMLA rights.",
    category: "labour",
    jurisdiction: "federal",
    isMandatory: false, // Only mandatory for 50+ employees — set dynamically
    renewalPeriod: null,
    guideUrl: "https://www.dol.gov/agencies/whd/fmla/posters",
    guideCost: "Free",
    guideProcess: "Download the WH-1420 poster from DOL.gov and display in accessible location.",
    penaltyInfo: "Failure to post: civil money penalties up to $204 per violation.",
  },
  {
    key: "federal_fsma",
    title: "FDA Food Safety Modernization Act (FSMA) Compliance",
    description: "FSMA requires preventive controls for human food facilities. Restaurant operators must maintain food safety plans, supplier verification, and sanitation procedures.",
    category: "health_safety",
    jurisdiction: "federal",
    isMandatory: true,
    renewalPeriod: null,
    guideUrl: "https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-preventive-controls-human-food",
    guideCost: "Free to comply internally; FDA inspections are free",
    guideProcess: "Develop and maintain a written food safety plan including hazard analysis, preventive controls, monitoring, and corrective action procedures.",
    penaltyInfo: "FDA can issue Warning Letters, mandatory recalls, facility registration suspension, and civil penalties up to $500,000 per violation under FSMA.",
  },
  {
    key: "federal_ada",
    title: "ADA Accessibility Compliance",
    description: "Americans with Disabilities Act requires restaurants to be accessible to customers and employees with disabilities. Covers entrances, restrooms, parking, and service areas.",
    category: "other",
    jurisdiction: "federal",
    isMandatory: true,
    renewalPeriod: null,
    guideUrl: "https://www.ada.gov/topics/intro-to-ada/",
    guideCost: "Varies by modifications needed; tax credits available for small businesses",
    guideProcess: "Conduct an accessibility audit of your facility. ADA.gov provides free guides specific to restaurants. Small businesses may claim the Disabled Access Credit (up to $5,000/year).",
    penaltyInfo: "Civil lawsuits: First violation up to $75,000; subsequent violations up to $150,000. DOJ complaints can result in mandatory remediation and fines.",
  },
  {
    key: "federal_workers_comp_insurance",
    title: "Workers' Compensation Insurance",
    description: "Legally required in all 50 states for businesses with employees. Covers medical bills and lost wages for employees injured on the job.",
    category: "insurance",
    jurisdiction: "federal",
    isMandatory: true,
    renewalPeriod: "Annual",
    guideUrl: "https://www.dol.gov/general/topic/workcomp",
    guideCost: "Varies by state and payroll size; typically $0.70–$2.50 per $100 of payroll for restaurants",
    guideProcess: "Purchase from a state-approved private insurer or state fund. Some states allow self-insurance. Cost varies by number of employees and claims history.",
    penaltyInfo: "Operating without workers' comp is a criminal offense in most states. Fines range from $500–$10,000+ plus liability for all medical costs of injured workers.",
  },
];

function ruleApplies(rule: any, profile: BusinessProfile): boolean {
  const cond = rule.appliesIf;
  if (!cond) return true;

  const empMin = getEmployeeCountMin(profile.employeeCount);

  if (cond.servesAlcohol !== undefined && cond.servesAlcohol !== profile.servesAlcohol) {
    // For alcohol rules: if rule requires servesAlcohol=true but business doesn't serve, skip
    // If rule has servesAlcohol=false, it applies to non-alcohol businesses
    if (cond.servesAlcohol === true && !profile.servesAlcohol) return false;
    // Don't exclude if cond.servesAlcohol=false — these rules apply regardless (false just means "not alcohol-specific")
  }

  if (Array.isArray(cond.restaurantSubtype) && cond.restaurantSubtype.length > 0) {
    if (!cond.restaurantSubtype.includes(profile.restaurantSubtype)) return false;
  }

  if (cond.employeeCountMin && empMin < cond.employeeCountMin) return false;

  if (cond.hasDriveThru === true && !profile.hasDriveThrough) return false;
  if (cond.hasOutdoorSeating === true && !profile.hasOutdoorSeating) return false;

  return true;
}

export function generateComplianceChecklist(profile: BusinessProfile): ComplianceChecklistItem[] {
  const items: ComplianceChecklistItem[] = [];

  // 1. Federal rules
  for (const rule of FEDERAL_RULES) {
    // FMLA only mandatory for 50+ employees
    if (rule.key === "federal_fmla_poster") {
      if (profile.employeeCount !== "50_plus") continue;
    }
    items.push({ ...rule });
  }

  // 2. Alcohol-specific federal rule for businesses serving alcohol
  if (profile.servesAlcohol) {
    items.push({
      key: "federal_alcohol_ttb",
      title: "Federal Basic Permit (TTB) — If Manufacturing",
      description: "Required if your establishment brews, distills, or manufactures alcohol on-premises. Issued by the Alcohol and Tobacco Tax and Trade Bureau (TTB) at no charge.",
      category: "licence",
      jurisdiction: "federal",
      isMandatory: ["Brewpub", "Bar / Tavern"].includes(profile.restaurantSubtype),
      renewalPeriod: null,
      guideUrl: "https://www.ttb.gov/permits",
      guideCost: "Free",
      guideProcess: "Apply online at Permits Online (https://permits.ttb.gov). Processing: 60-90 days. Required only if manufacturing alcohol, not just serving it.",
      penaltyInfo: "Manufacturing without permit: criminal penalties up to $10,000 fine and/or 5 years imprisonment. Civil penalties up to $25,000 per day.",
    });
  }

  // 3. State-specific rules
  const stateData = (complianceRules as any)[profile.state];
  if (stateData?.business_permits) {
    for (const rule of stateData.business_permits) {
      if (ruleApplies(rule, profile)) {
        // For alcohol-specific rules: if rule requires servesAlcohol=true, check
        if (rule.appliesIf?.servesAlcohol === true && !profile.servesAlcohol) continue;

        const key = `state_${slugify(rule.title)}`;
        items.push({
          key,
          title: rule.title,
          description: rule.summary || rule.description || "",
          category: rule.category || "other",
          jurisdiction: "state",
          isMandatory: true,
          renewalPeriod: rule.renewalPeriod || null,
          guideUrl: null,
          guideCost: null,
          guideProcess: null,
          penaltyInfo: null,
        });
      }
    }
  }

  // 4. Delivery-specific
  if (profile.hasDelivery) {
    items.push({
      key: "local_delivery_vehicle_permit",
      title: "Delivery Vehicle Commercial Registration",
      description: "If using company-owned vehicles for delivery, they must be commercially registered. Drivers need valid commercial food delivery permits in many cities.",
      category: "permit",
      jurisdiction: "local",
      isMandatory: false,
      renewalPeriod: "Annual",
      guideUrl: null,
      guideCost: "Varies by city/state; typically $50–$250/vehicle",
      guideProcess: "Contact your local DMV and city business license office for vehicle-specific delivery permits.",
      penaltyInfo: "Operating unregistered delivery vehicles: fines vary by jurisdiction, typically $100–$500 per incident.",
    });
  }

  // 5. Under-18 workers
  if (profile.hasUnder18Workers) {
    items.push({
      key: "federal_minor_labor_permit",
      title: "Child Labor Compliance (FLSA Minor Work Permits)",
      description: "If employing workers under 18, specific rules apply: 14-15 year olds limited to 3hrs/school day, 8hrs non-school day, no hazardous duties. 16-17 year olds have fewer restrictions but no hazardous jobs.",
      category: "labour",
      jurisdiction: "federal",
      isMandatory: true,
      renewalPeriod: null,
      guideUrl: "https://www.dol.gov/agencies/whd/youthrules",
      guideCost: "Free; some states require work permits from school districts ($0–$10)",
      guideProcess: "Review DOL's YouthRules guide. Many states require an 'Age Certificate' or 'Work Permit' from the minor's school. Post the required FLSA minor labor poster.",
      penaltyInfo: "Civil penalties: up to $15,138 per child labor violation. Willful violations involving hazardous work: additional criminal penalties up to $10,000.",
    });
  }

  // 6. Outdoor seating
  if (profile.hasOutdoorSeating) {
    items.push({
      key: "local_outdoor_seating_permit",
      title: "Outdoor Dining / Sidewalk Café Permit",
      description: "Required by most cities to operate tables, chairs, or serving areas on public sidewalks or outdoor spaces. Includes encroachment permits in many jurisdictions.",
      category: "permit",
      jurisdiction: "local",
      isMandatory: true,
      renewalPeriod: "Annual",
      guideUrl: null,
      guideCost: "Varies widely: $50–$2,000/year depending on city. NYC: $1,075 sidewalk café fee. Chicago: $500 base fee.",
      guideProcess: "Apply through your city's planning or business license department. May require ADA compliance review and public right-of-way approval.",
      penaltyInfo: "Unauthorized outdoor seating: removal orders, fines $100–$5,000 per day, potential licence suspension.",
    });
  }

  // 7. Catering
  if (profile.hasCatering) {
    items.push({
      key: "state_catering_licence",
      title: "Catering Licence / Off-Premise Food Permit",
      description: "Required for serving food at locations other than your primary establishment. Many states treat catering as a separate food service category.",
      category: "permit",
      jurisdiction: "state",
      isMandatory: true,
      renewalPeriod: "Annual",
      guideUrl: null,
      guideCost: "$50–$500 depending on state",
      guideProcess: "Apply through your state health department. May require separate inspection of catering vehicles and equipment.",
      penaltyInfo: "Catering without permit: fines $200–$2,000 plus order to cease operations.",
    });
  }

  // Deduplicate by key
  const seen = new Set<string>();
  return items.filter(item => {
    if (seen.has(item.key)) return false;
    seen.add(item.key);
    return true;
  });
}
