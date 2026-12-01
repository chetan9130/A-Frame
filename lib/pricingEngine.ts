import { supabase, supabaseAdmin, isSupabaseConfigured } from "./supabase";

export interface PricingRule {
  id: string;
  code: string;
  category: string; // 'BASE_MODEL', 'SQFT_RATE', 'UPGRADE', 'FEE', 'DISCOUNT'
  label: string;
  name?: string;
  base_rate: number;
  multiplier: number;
  min_sqft?: number;
  max_sqft?: number;
  description?: string;
  is_active: boolean;
  display_order?: number;
  metadata?: any;
}

export interface PricingEngineInput {
  category?: string;
  modelType?: string;
  modelSlug?: string;
  modelName?: string;
  sqft: number;
  bedrooms?: number;
  bathrooms?: number;
  foundationType?: string;
  roofStyle?: string;
  selectedAddons?: string[];
  stateCode?: string;
  selectedUpgrades?: Array<
    string | { id?: string; code?: string; name?: string; label?: string; price?: number } | any
  >;
  finishLevel?: "KIT_SHELL" | "STANDARD" | "PREMIUM_TURNKEY" | string;
  deliveryRegion?: string;
  zip?: string;
  customRequirements?: string;
}

export interface QuoteLineItem {
  id: string;
  label: string;
  category: "BASE_MODEL" | "SQFT_RATE" | "FINISH_LEVEL" | "UPGRADE" | "FEE" | "DISCOUNT";
  amount: number;
  description?: string;
}

export interface DeterministicQuotationResult {
  pricingRuleVersion: string;
  modelType: string;
  modelName: string;
  sqft: number;
  basePrice: number;
  sqftRateAmount: number;
  upgradesTotal: number;
  feesTotal: number;
  discountsTotal: number;
  estimatedTotal: number;
  lineItems: QuoteLineItem[];
  inclusions: string[];
  exclusions: string[];
  disclaimer: string;
}

export const DEFAULT_BOMBSHELTER_PRICING_RULES: PricingRule[] = [
  {
    id: "rule-base-bunker",
    code: "BASE_BUNKER_SQFT",
    category: "SQFT_RATE",
    label: "Underground Steel Corrugated Hull Base Rate",
    base_rate: 125,
    multiplier: 1.0,
    min_sqft: 100,
    max_sqft: 5000,
    description:
      "Cold-formed corrugated structural steel cylinder with exterior marine epoxy waterproofing",
    is_active: true,
  },
  {
    id: "rule-blast-door",
    code: "BLAST_DOOR_DUAL",
    category: "UPGRADE",
    label: "Dual Airtight Blast Doors & Airlock Chamber",
    base_rate: 14500,
    multiplier: 0,
    description: "Overpressure rated to 3.5 Bar with mechanical compression latches",
    is_active: true,
  },
  {
    id: "rule-nbc-filtration",
    code: "NBC_SWISS_VAULT",
    category: "UPGRADE",
    label: "Swiss NBC Military Air Filtration System",
    base_rate: 9800,
    multiplier: 0,
    description:
      "HEPA + Activated Carbon + Blast Valve with battery back-up & manual hand crank",
    is_active: true,
  },
  {
    id: "rule-escape-tunnel",
    code: "ESCAPE_TUNNEL_SECONDARY",
    category: "UPGRADE",
    label: "Concealed 30ft Emergency Escape Hatch & Tunnel",
    base_rate: 12500,
    multiplier: 0,
    description:
      "Counter-balanced hidden exit hatch with gas springs and tamper-proof locking",
    is_active: true,
  },
  {
    id: "rule-excavation",
    code: "DEEP_EXCAVATION_EST",
    category: "FEE",
    label: "Subterranean Excavation & Crane Placement",
    base_rate: 18000,
    multiplier: 0,
    description: "Average heavy rigging, backfill compaction, and crane placement",
    is_active: true,
  },
];

export async function getBombShelterPricingRules(onlyActive = false): Promise<PricingRule[]> {
  if (isSupabaseConfigured()) {
    try {
      let query = (supabaseAdmin || supabase)
        .from("pricing_rules")
        .select("*")
        .order("display_order", { ascending: true });
      if (onlyActive) {
        query = query.eq("is_active", true);
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((r: any) => ({
          ...r,
          id: String(r.id),
          code: r.code || r.id,
          category: r.category || "UPGRADE",
          label: r.label || r.name || r.code || "Pricing Rule",
          base_rate: Number(r.base_rate || 0),
          multiplier: Number(r.multiplier ?? 1),
          is_active: r.is_active !== false,
        }));
      }
    } catch (e) {
      console.warn("Supabase pricing_rules fetch warning, using defaults:", e);
    }
  }
  return onlyActive
    ? DEFAULT_BOMBSHELTER_PRICING_RULES.filter((r) => r.is_active)
    : DEFAULT_BOMBSHELTER_PRICING_RULES;
}

// Flat-rate rules (multiplier 0) charge exactly base_rate; otherwise add multiplier ($/sqft) * sqft.
function ruleAmount(rule: PricingRule, sqft: number): number {
  const base = Number(rule.base_rate);
  const mult = Number(rule.multiplier);
  return (Number.isFinite(base) ? base : 0) + (Number.isFinite(mult) ? mult : 0) * sqft;
}

export function calculateDeterministicQuote(
  input: PricingEngineInput,
  rules: PricingRule[] = DEFAULT_BOMBSHELTER_PRICING_RULES
): DeterministicQuotationResult {
  const activeRules = (rules.length > 0 ? rules : DEFAULT_BOMBSHELTER_PRICING_RULES).filter(
    (r) => r.is_active !== false
  );
  const sqft = Math.max(1, Number(input.sqft) || 400);

  const sqftRule = activeRules.find((r) => r.category === "SQFT_RATE");
  const baseModelRule = activeRules.find(
    (r) =>
      r.category === "BASE_MODEL" &&
      (r.code === input.modelType || r.label === input.modelType)
  );

  const baseRate = sqftRule ? Number(sqftRule.base_rate) || 125 : 125;
  const baseModelPrice = baseModelRule ? Number(baseModelRule.base_rate) || 0 : 0;

  let finishMultiplier = 1.0;
  if (input.finishLevel === "KIT_SHELL") finishMultiplier = 0.85;
  else if (input.finishLevel === "PREMIUM_TURNKEY") finishMultiplier = 1.25;

  const sqftAmount = Math.round(sqft * baseRate * finishMultiplier);
  const basePrice = baseModelPrice + sqftAmount;

  let upgradesTotal = 0;
  let feesTotal = 0;
  let discountsTotal = 0;

  const lineItems: QuoteLineItem[] = [];
  if (baseModelPrice > 0 && baseModelRule) {
    lineItems.push({
      id: `base-${baseModelRule.id}`,
      label: baseModelRule.label,
      category: "BASE_MODEL",
      amount: baseModelPrice,
      description: baseModelRule.description,
    });
  }

  lineItems.push({
    id: "line-sqft",
    label: `Subterranean Hull Fabrication (${sqft} sq ft @ $${baseRate}/sqft${
      finishMultiplier !== 1 ? ` × ${finishMultiplier}x finish` : ""
    })`,
    category: "SQFT_RATE",
    amount: sqftAmount,
  });

  if (input.selectedUpgrades && Array.isArray(input.selectedUpgrades)) {
    input.selectedUpgrades.forEach((u, i) => {
      if (typeof u === "string") {
        const matchedRule = activeRules.find(
          (r) => r.code === u || r.id === u || r.label === u
        );
        const price = matchedRule ? ruleAmount(matchedRule, sqft) : 5000;
        const label = matchedRule ? matchedRule.label : u;
        upgradesTotal += price;
        lineItems.push({
          id: `upgrade-${i}`,
          label,
          category: "UPGRADE",
          amount: price,
          description: matchedRule?.description,
        });
      } else if (typeof u === "object" && u !== null) {
        const matchedRule = activeRules.find(
          (r) =>
            (u.code !== undefined && r.code === u.code) ||
            (u.id !== undefined && r.id === u.id) ||
            (u.label !== undefined && r.label === u.label)
        );
        // A matching rule always wins: never let client-supplied prices override it.
        const clientPrice = Number(u.price);
        const price = matchedRule
          ? ruleAmount(matchedRule, sqft)
          : Number.isFinite(clientPrice) && clientPrice > 0
            ? clientPrice
            : 5000;
        const label =
          u.label || u.name || matchedRule?.label || `Defense Upgrade #${i + 1}`;
        upgradesTotal += price;
        lineItems.push({
          id: `upgrade-${i}`,
          label,
          category: "UPGRADE",
          amount: price,
        });
      }
    });
  }

  const feeRules = activeRules.filter((r) => r.category === "FEE");
  for (const fee of feeRules) {
    const feeAmt = Math.round(ruleAmount(fee, sqft));
    if (feeAmt > 0) {
      feesTotal += feeAmt;
      lineItems.push({
        id: `fee-${fee.id}`,
        label: fee.label,
        category: "FEE",
        amount: feeAmt,
        description: fee.description,
      });
    }
  }

  const discountRules = activeRules.filter((r) => r.category === "DISCOUNT");
  for (const disc of discountRules) {
    const discAmt = Math.round(ruleAmount(disc, sqft));
    if (discAmt > 0) {
      discountsTotal += discAmt;
      lineItems.push({
        id: `disc-${disc.id}`,
        label: disc.label,
        category: "DISCOUNT",
        amount: -discAmt,
        description: disc.description,
      });
    }
  }

  const estimatedTotal = Math.max(0, basePrice + upgradesTotal + feesTotal - discountsTotal);

  return {
    pricingRuleVersion: "BOMBSHELTER_2026_V2",
    modelType: input.modelType || "Underground Bomb Shelter",
    modelName: input.modelName || input.modelType || "Custom Defense Shelter",
    sqft,
    basePrice,
    sqftRateAmount: sqftAmount,
    upgradesTotal,
    feesTotal,
    discountsTotal,
    estimatedTotal,
    lineItems,
    inclusions: [
      "Heavy-gauge corrugated structural steel hull with cathodic rust inhibitors",
      "Factory hydro-tested airtight seal with exterior rubberized polyurethane coating",
      "Prefabricated reinforced entryway stairwell or vertical ladder shaft",
    ],
    exclusions: [
      "Local excavation permits and environmental zoning clearances",
      "Site utilities connection (water well, septic, high-voltage grid)",
    ],
    disclaimer:
      "Deterministic engineering estimate. Final fabrication specifications subject to site soil and rock survey.",
  };
}
