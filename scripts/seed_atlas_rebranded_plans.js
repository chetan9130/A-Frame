const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Read .env.local
const envContent = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8');
const env = {};
for (const line of envContent.split('\n')) {
  const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (m) env[m[1]] = (m[2] || '').trim().replace(/^["']|["']$/g, '');
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const scratchDir = 'C:/Users/cheta/.gemini/antigravity/brain/fe72f1bc-d6d0-45c9-b481-475ee844d438/scratch';
const processedPlans = JSON.parse(fs.readFileSync(path.join(scratchDir, 'processed_54_plans.json'), 'utf8'));

// Exact architectural specifications extracted from each of the 54 plans
const EXACT_SPECS = {
  1:  { sqft: 5200, cap: '24-40 People', beds: 8, baths: 4, dims: "85' x 68' Multi-Module", cost: 2850000, blueprintPrice: 1295, subtitle: 'Flagship Multi-Wing Subterranean Command Compound' },
  2:  { sqft: 2652, cap: '16-45 People', beds: 6, baths: 3, dims: "112'-4\" x 56'-6\"", cost: 1450000, blueprintPrice: 995,  subtitle: 'Dual-Corridor Dormitory, Billiard Lounge & Private Master Suite Bunker' },
  3:  { sqft: 4060, cap: '20-30 People', beds: 6, baths: 4, dims: "118' x 52' Executive", cost: 2200000, blueprintPrice: 1195, subtitle: 'Luxury Showroom, Cinema Bar, Private Suite & Multi-Bunk Shelter' },
  4:  { sqft: 1350, cap: '8-16 People',  beds: 4, baths: 2, dims: "65'-0\" x 53'-0\"", cost: 750000,  blueprintPrice: 695,  subtitle: 'L-Wing 4-Bedroom Hardened Family Shelter with Decon & Generator Bay' },
  5:  { sqft: 2250, cap: '135 People',   beds: 6, baths: 4, dims: "75' x 54' High-Capacity", cost: 1150000, blueprintPrice: 895, subtitle: 'High-Density 135-Person Civil Defense & Community Mass Shelter' },
  6:  { sqft: 950,  cap: '8-12 People',  beds: 2, baths: 2, dims: "50' x 32' Modular", cost: 450000,  blueprintPrice: 595,  subtitle: 'Twin-Module Subterranean Family Bunker with NBC Airlock' },
  7:  { sqft: 1310, cap: '60 People',    beds: 4, baths: 3, dims: "58' x 38' Multi-Pod", cost: 750000,  blueprintPrice: 695,  subtitle: '60-Person High-Capacity Dormitory & Emergency Operations Shelter' },
  8:  { sqft: 435,  cap: '4-8 People',   beds: 1, baths: 1, dims: "12' x 40' + Airlock", cost: 250000,  blueprintPrice: 495,  subtitle: 'Compact 435 Sq. Ft. Homestead Survival Bunker with Escape Hatch' },
  9:  { sqft: 1350, cap: '8-20 People',  beds: 3, baths: 2, dims: "62' x 44' Modular", cost: 700000,  blueprintPrice: 695,  subtitle: '1,350 Sq. Ft. Multi-Family Subterranean Compound' },
  10: { sqft: 1350, cap: '8-20 People',  beds: 4, baths: 2, dims: "64' x 42' Modular", cost: 700000,  blueprintPrice: 695,  subtitle: '1,350 Sq. Ft. Quad-Suite Underground Bunker with Dual Egress' },
  11: { sqft: 3250, cap: '16-24 People', beds: 6, baths: 4, dims: "92' x 58' Estate", cost: 1650000, blueprintPrice: 995,  subtitle: '3,250 Sq. Ft. Estate Survival Complex with Hydroponics & Comms Center' },
  12: { sqft: 2350, cap: '10-14 People', beds: 4, baths: 3, dims: "78' x 48' Estate", cost: 1200000, blueprintPrice: 895,  subtitle: '2,350 Sq. Ft. Executive Hardened Residence & Vault' },
  13: { sqft: 128,  cap: '1-3 People',   beds: 1, baths: 1, dims: "8' x 16' Compact", cost: 75000,   blueprintPrice: 295,  subtitle: '128 Sq. Ft. Rapid-Deployment Personal Fallout Capsule' },
  14: { sqft: 180,  cap: '2 People',     beds: 1, baths: 1, dims: "10' x 18' Pod", cost: 105000,  blueprintPrice: 295,  subtitle: '180 Sq. Ft. Couple Survival Pod with Integrated NBC Filtration' },
  15: { sqft: 161,  cap: '2 People',     beds: 1, baths: 1, dims: "8' x 20' Pod", cost: 75000,   blueprintPrice: 295,  subtitle: '161 Sq. Ft. Hardened Steel Backyard Safe Bunker' },
  16: { sqft: 193,  cap: '2-5 People',   beds: 1, baths: 1, dims: "10' x 20' Shelter", cost: 85000,   blueprintPrice: 345,  subtitle: '193 Sq. Ft. Family Starter Subterranean Storm & Fallout Shelter' },
  17: { sqft: 192,  cap: '2-6 People',   beds: 1, baths: 1, dims: "10' x 20' Deluxe", cost: 135000,  blueprintPrice: 345,  subtitle: '192 Sq. Ft. Deluxe Hardened Vault with Decon Entry' },
  18: { sqft: 245,  cap: '4 People',     beds: 1, baths: 1, dims: "10' x 25' Shelter", cost: 130000,  blueprintPrice: 395,  subtitle: '245 Sq. Ft. 4-Person Subterranean Steel Bunker' },
  19: { sqft: 295,  cap: '4 People',     beds: 1, baths: 1, dims: "10' x 30' Shelter", cost: 175000,  blueprintPrice: 395,  subtitle: '295 Sq. Ft. Extended Single-Module Underground Shelter' },
  20: { sqft: 243,  cap: '4 People',     beds: 1, baths: 1, dims: "10' x 25' Tactical", cost: 150000,  blueprintPrice: 395,  subtitle: '243 Sq. Ft. Tactical Underground Living Module' },
  21: { sqft: 345,  cap: '2-5 People',   beds: 1, baths: 1, dims: "10' x 35' Shelter", cost: 200000,  blueprintPrice: 445,  subtitle: '345 Sq. Ft. Private Master Suite Subterranean Shelter' },
  22: { sqft: 363,  cap: '4-8 People',   beds: 2, baths: 1, dims: "12' x 30' Shelter", cost: 200000,  blueprintPrice: 445,  subtitle: '363 Sq. Ft. Wide-Body 4-8 Person Family Bunker' },
  23: { sqft: 483,  cap: '6-18 People',  beds: 2, baths: 1, dims: "12' x 40' High-Density", cost: 225000, blueprintPrice: 495, subtitle: '483 Sq. Ft. High-Density Bunk & Galley Underground Shelter' },
  24: { sqft: 483,  cap: '4-12 People',  beds: 2, baths: 1, dims: "12' x 40' Residential", cost: 225000, blueprintPrice: 495, subtitle: '483 Sq. Ft. Residential Layout Subterranean Bunker' },
  25: { sqft: 595,  cap: '4-8 People',   beds: 2, baths: 1, dims: "12' x 50' Shelter", cost: 275000,  blueprintPrice: 545,  subtitle: '595 Sq. Ft. 50-Foot Extended Subterranean Residence' },
  26: { sqft: 515,  cap: '5-11 People',  beds: 2, baths: 1, dims: "12' x 43' Shelter", cost: 225000,  blueprintPrice: 495,  subtitle: '515 Sq. Ft. Multi-Bunk Hardened Underground Shelter' },
  27: { sqft: 615,  cap: '8-19 People',  beds: 3, baths: 2, dims: "14' x 44' Crew Bunker", cost: 275000, blueprintPrice: 545, subtitle: '615 Sq. Ft. High-Capacity Crew & Family Survival Bunker' },
  28: { sqft: 615,  cap: '4-8 People',   beds: 2, baths: 1, dims: "14' x 44' Comfort", cost: 250000,  blueprintPrice: 545,  subtitle: '615 Sq. Ft. Wide-Span Luxury Family Shelter' },
  29: { sqft: 853,  cap: '4-8 People',   beds: 2, baths: 2, dims: "14' x 60' + Airlock", cost: 375000, blueprintPrice: 595, subtitle: '853 Sq. Ft. Extended Executive Subterranean Home' },
  30: { sqft: 515,  cap: '4-8 People',   beds: 2, baths: 1, dims: "12' x 43' Comfort", cost: 250000,  blueprintPrice: 495,  subtitle: '515 Sq. Ft. Balanced Family Living & Storage Bunker' },
  31: { sqft: 653,  cap: '4-8 People',   beds: 2, baths: 1, dims: "14' x 47' Shelter", cost: 325000,  blueprintPrice: 545,  subtitle: '653 Sq. Ft. Hardened Steel Subterranean Retreat' },
  32: { sqft: 595,  cap: '4-8 People',   beds: 2, baths: 1, dims: "12' x 50' Executive", cost: 300000, blueprintPrice: 545, subtitle: '595 Sq. Ft. Turnkey Off-Grid Underground Shelter' },
  33: { sqft: 753,  cap: '4-8 People',   beds: 2, baths: 2, dims: "14' x 54' Shelter", cost: 375000,  blueprintPrice: 595,  subtitle: '753 Sq. Ft. Dual-Bath Subterranean Family Compound' },
  34: { sqft: 640,  cap: '3-10 People',  beds: 2, baths: 1, dims: "14' x 46' Modular", cost: 375000,  blueprintPrice: 545,  subtitle: '640 Sq. Ft. Modular Steel Bunker with Utility Wing' },
  35: { sqft: 853,  cap: '4-10 People',  beds: 3, baths: 2, dims: "14' x 60' Deluxe", cost: 475000,  blueprintPrice: 595,  subtitle: '853 Sq. Ft. 3-Bedroom Hardened Underground Residence' },
  36: { sqft: 633,  cap: '4-8 People',   beds: 2, baths: 1, dims: "14' x 45' Shelter", cost: 325000,  blueprintPrice: 545,  subtitle: '633 Sq. Ft. Subterranean Defense & Living Module' },
  37: { sqft: 633,  cap: '4-8 People',   beds: 2, baths: 1, dims: "14' x 45' Alt Layout", cost: 325000, blueprintPrice: 545, subtitle: '633 Sq. Ft. Open-Galley Underground Family Shelter' },
  38: { sqft: 733,  cap: '4-8 People',   beds: 2, baths: 2, dims: "14' x 52' Shelter", cost: 400000,  blueprintPrice: 595,  subtitle: '733 Sq. Ft. Fortified Steel Bunker with Generator Room' },
  39: { sqft: 653,  cap: '4-8 People',   beds: 2, baths: 2, dims: "14' x 47' Deluxe", cost: 400000,  blueprintPrice: 545,  subtitle: '653 Sq. Ft. Dual-Suite Hardened Subterranean Bunker' },
  40: { sqft: 1053, cap: '4-8 People',   beds: 3, baths: 2, dims: "48' x 36' L-Config", cost: 575000, blueprintPrice: 645,  subtitle: '1,053 Sq. Ft. Multi-Module L-Configuration Survival Shelter' },
  41: { sqft: 1253, cap: '6-14 People',  beds: 3, baths: 2, dims: "54' x 38' Compound", cost: 650000, blueprintPrice: 695,  subtitle: '1,253 Sq. Ft. Extended Family Underground Compound' },
  42: { sqft: 1353, cap: '6-14 People',  beds: 4, baths: 2, dims: "58' x 40' Compound", cost: 700000, blueprintPrice: 695,  subtitle: '1,353 Sq. Ft. 4-Bedroom Hardened Steel Complex' },
  43: { sqft: 1353, cap: '8-20 People',  beds: 4, baths: 3, dims: "58' x 40' High-Cap", cost: 700000, blueprintPrice: 695,  subtitle: '1,353 Sq. Ft. High-Capacity Multi-Suite Bunker' },
  44: { sqft: 753,  cap: '4-8 People',   beds: 2, baths: 2, dims: "14' x 54' Tactical", cost: 400000, blueprintPrice: 595,  subtitle: '753 Sq. Ft. Tactical Subterranean Residence with Escape Tunnel' },
  45: { sqft: 975,  cap: '4-10 People',  beds: 2, baths: 1, dims: "62'-11\" x 53'-0\"", cost: 500000, blueprintPrice: 645,  subtitle: '975 Sq. Ft. T-Wing Shelter with Sunken Living Room & 8x20 Generator Pod' },
  46: { sqft: 2150, cap: '16-45 People', beds: 5, baths: 3, dims: "96' x 42' Multi-Pod", cost: 1200000, blueprintPrice: 895, subtitle: '2,150 Sq. Ft. Multi-Pod Subterranean Complex with Master & Guest Wings' },
  47: { sqft: 1245, cap: '8-16 People',  beds: 3, baths: 2, dims: "88' x 28' Linear Wing", cost: 660000, blueprintPrice: 695, subtitle: '1,245 Sq. Ft. Dual-Wing Linear Bunker with Central Blast Entry' },
  48: { sqft: 1680, cap: '20-40 People', beds: 4, baths: 2, dims: "110' x 16' Auditorium", cost: 890000, blueprintPrice: 795, subtitle: '1,680 Sq. Ft. Long-Span Briefing Theater & Command Bunker' },
  49: { sqft: 2379, cap: '30-40 People', beds: 6, baths: 3, dims: "221 m² Monolithic Concrete", cost: 1850000, blueprintPrice: 1295, subtitle: 'Concrete 01 — Big Billionaire Series Monolithic Blast Bunker (Sheet A104)' },
  50: { sqft: 7707, cap: '30-45 People', beds: 10, baths: 6, dims: "716 m² Monolithic Concrete", cost: 4950000, blueprintPrice: 1995, subtitle: 'Concrete 02 — Big Billionaire Series Mega-Estate Subterranean Vault (Sheet A201)' },
  51: { sqft: 3907, cap: '30-40 People', beds: 8, baths: 4, dims: "363 m² Monolithic Concrete", cost: 2750000, blueprintPrice: 1495, subtitle: 'Concrete 03 — Big Billionaire Series Reinforced Concrete Compound (Sheet A101)' },
  52: { sqft: 3961, cap: '30-40 People', beds: 8, baths: 4, dims: "368 m² Monolithic Concrete", cost: 2800000, blueprintPrice: 1495, subtitle: 'Concrete 04 — Big Billionaire Series Multi-Zone Hardened Citadel (Sheet A107)' },
  53: { sqft: 11151, cap: '132 People',  beds: 16, baths: 10, dims: "1,036 m² Monolithic Concrete", cost: 6850000, blueprintPrice: 2495, subtitle: 'Concrete 05 — Big Billionaire Series 132-Person Underground Fortress (Sheet A201)' },
  54: { sqft: 3175, cap: '10-15 People', beds: 5, baths: 4, dims: "295 m² Monolithic Concrete", cost: 2350000, blueprintPrice: 1395, subtitle: 'Concrete 06 — Big Billionaire Series Private Executive Concrete Bunker (Sheet A201)' },
};

async function runSeed() {
  console.log('Preparing 54 BombShelter Plans & Products...');
  const floorPlanRecords = [];
  const localFloorPlans = [];
  const localProducts = [];

  for (const p of processedPlans) {
    const idx = p.index;
    const spec = EXACT_SPECS[idx];
    const isConcrete = idx >= 49;
    const numStr = isConcrete ? String(idx - 48).padStart(2, '0') : String(idx).padStart(2, '0');
    const slug = isConcrete ? `bombshelter-concrete-plan-${numStr}` : `bombshelter-plan-${numStr}`;
    const title = isConcrete
      ? `BombShelter Concrete Bunker ${numStr} — Big Billionaire Series`
      : `BombShelter Modular Bunker — Plan ${numStr}`;

    const surcharge = Math.round(spec.cost * 0.10);
    const finalTotal = spec.cost + surcharge;

    const description = isConcrete
      ? `${title} (${spec.sqft.toLocaleString('en-US')} sq. ft. / ${spec.dims}) is a monolithic reinforced concrete subterranean citadel engineered for ${spec.cap}. Includes dedicated technical filtration bays, decontamination airlocks, blast-resistant PT-2 doors, emergency escape tunnel, service quarters, and luxury living zones.`
      : `${title} (${spec.sqft.toLocaleString('en-US')} sq. ft. / ${spec.dims}) is an engineered subterranean steel survival shelter rated for ${spec.cap}. Features a 30-foot inclined blast entranceway, decontamination mudroom, NBC positive-pressure air filtration room, dedicated generator & battery pod, private sleeping quarters, full galley kitchen, and emergency escape tunnel. Base Bunker Cost: $${spec.cost.toLocaleString('en-US')} (+10% surcharge $${surcharge.toLocaleString('en-US')} = $${finalTotal.toLocaleString('en-US')} Final Bunker Total + freight & install).`;

    const featuresList = [
      isConcrete ? 'Monolithic High-PSI Reinforced Concrete Citadel' : 'Hardened Plate & Corrugated Structural Steel Hull',
      `Rated Occupancy: ${spec.cap} (${spec.sqft.toLocaleString('en-US')} Sq. Ft.)`,
      'Swiss NBC Positive-Pressure Air Filtration + Manual Failover',
      'Gas-Tight Decontamination Airlock & Blast Doors',
      'Dedicated Generator, LiFePO4 Battery & Fuel Bay',
      'Secondary Concealed Emergency Escape Tunnel & Hatch',
    ];

    const specsObj = {
      'Total Floor Area': `${spec.sqft.toLocaleString('en-US')} sq. ft.`,
      'Occupancy Capacity': spec.cap,
      'Footprint Dimensions': spec.dims,
      'Bedrooms / Quarters': `${spec.beds} Sleeping Zones`,
      'Bathrooms / Decon': `${spec.baths} Full Baths + Decon`,
      'Base Bunker Cost': `$${spec.cost.toLocaleString('en-US')}`,
      '10% Surcharge Cost': `$${surcharge.toLocaleString('en-US')}`,
      'Final Bunker Total': `$${finalTotal.toLocaleString('en-US')} (+ Freight & Install)`,
      'Blast Overpressure': isConcrete ? '50+ PSI Monolithic Concrete Rated' : '15 - 25 PSI FEMA P-361 / NBC Rated',
      'Blueprint Formats': 'Stamped PDF + AutoCAD (DWG)',
    };

    const includedItems = [
      'Complete Dimensioned Architectural Floor Plan (PDF & DWG)',
      '3D Isometric Exterior & Cutaway Interior Schematics',
      'Excavation, Concrete Slab & Burial Depth Engineering',
      'NBC Air Filtration, Escape Tunnel & Generator Rough-In Layouts',
      'Bill of Materials & Turnkey Manufacturing Schedule',
    ];

    floorPlanRecords.push({
      title,
      slug,
      tagline: spec.subtitle,
      description,
      price: spec.blueprintPrice,
      sale_price: Math.round(spec.blueprintPrice * 0.85),
      preview_image: p.thumbPath,
      gallery: p.galleryPaths,
      file_path: p.floorplanPath,
      file_format: 'PDF + CAD (DWG)',
      category: 'Bomb Shelters',
      bedrooms: spec.beds,
      bathrooms: spec.baths,
      square_feet: spec.sqft,
      dimensions: spec.dims,
      stories: 1,
      included_items: includedItems,
      features: featuresList,
      specs: specsObj,
      status: 'PUBLISHED',
      is_featured: idx <= 6 || isConcrete,
      display_order: idx,
      seo_title: `${title} (${spec.sqft.toLocaleString('en-US')} Sq Ft) | BombShelters.com`,
      meta_description: description.slice(0, 155),
    });

    localFloorPlans.push({
      id: slug,
      slug,
      title,
      name: title,
      tagline: spec.subtitle,
      description,
      desc: description,
      category: 'Bomb Shelters',
      sqft: spec.sqft,
      squareFeet: spec.sqft,
      square_feet: spec.sqft,
      bedrooms: spec.beds,
      bathrooms: spec.baths,
      stories: 1,
      dimensions: spec.dims,
      occupancy: spec.cap,
      rooms: `${spec.beds} Sleeping Quarters, ${spec.baths} Baths, Decon Airlock, NBC Room, Generator Bay, Escape Tunnel`,
      imageUrl: p.thumbPath,
      previewImage: p.thumbPath,
      preview_image: p.thumbPath,
      gallery: p.galleryPaths,
      price: spec.blueprintPrice,
      salePrice: Math.round(spec.blueprintPrice * 0.85),
      sale_price: Math.round(spec.blueprintPrice * 0.85),
      filePath: p.floorplanPath,
      file_path: p.floorplanPath,
      blastRating: isConcrete ? '50+ PSI Monolithic Concrete' : '15-25 PSI NBC Hardened Steel',
      fileFormat: 'PDF + CAD (DWG)',
      file_format: 'PDF + CAD (DWG)',
      isFeatured: idx <= 6 || isConcrete,
      is_featured: idx <= 6 || isConcrete,
      status: 'PUBLISHED',
      displayOrder: idx,
      features: featuresList,
      specs: specsObj,
      includedItems,
      included_items: includedItems,
    });

    localProducts.push({
      id: slug,
      slug,
      name: title,
      title,
      price: `$${spec.cost.toLocaleString('en-US')}`,
      rawPrice: spec.cost,
      startingPrice: spec.cost,
      badge: {
        text: isConcrete ? 'CONCRETE BUNKER' : 'MODULAR BUNKER',
        color: isConcrete ? 'gold' : 'red',
      },
      capacity: `${spec.sqft.toLocaleString('en-US')} Sq Ft • ${spec.cap}`,
      specs: `${spec.beds} Bed / ${spec.baths} Bath • ${spec.dims}`,
      features: featuresList,
      imageUrl: p.thumbPath,
      primaryImage: p.thumbPath,
      primaryImageUrl: p.thumbPath,
      floorPlanImage: p.floorplanPath,
      gallery: p.galleryPaths,
      category: 'Bomb Shelters',
      description: `<p>${description}</p>`,
      sqft: spec.sqft,
      bedrooms: spec.beds,
      bathrooms: spec.baths,
      stories: 1,
      dimensions: spec.dims,
    });
  }

  // 1. Upsert all 54 into Supabase floor_plans
  console.log('Upserting 54 plans into Supabase floor_plans...');
  let fpSuccess = 0;
  for (const fp of floorPlanRecords) {
    const { data: existing } = await supabase
      .from('floor_plans')
      .select('id')
      .eq('slug', fp.slug)
      .maybeSingle();

    if (existing?.id) {
      const { error } = await supabase.from('floor_plans').update(fp).eq('id', existing.id);
      if (error) console.error('Update fp error:', fp.slug, error.message);
      else fpSuccess++;
    } else {
      const { error } = await supabase.from('floor_plans').insert(fp);
      if (error) console.error('Insert fp error:', fp.slug, error.message);
      else fpSuccess++;
    }
  }
  console.log(`Floor plans upserted in Supabase: ${fpSuccess}/${floorPlanRecords.length}`);

  // 2. Upsert all 54 into Supabase products, product_variants, and product_media
  console.log('Upserting 54 bunker models into Supabase products...');
  let prodSuccess = 0;
  for (let i = 0; i < processedPlans.length; i++) {
    const p = processedPlans[i];
    const fp = floorPlanRecords[i];
    const spec = EXACT_SPECS[p.index];
    const isConcrete = p.index >= 49;
    const surcharge = Math.round(spec.cost * 0.10);
    const finalTotal = spec.cost + surcharge;

    const specsArray = [
      { label: 'Structural Shell', value: isConcrete ? 'Monolithic High-PSI Reinforced Concrete' : 'A36 Hardened Plate & Corrugated Steel' },
      { label: 'Occupancy Capacity', value: spec.cap },
      { label: 'Total Floor Area', value: `${spec.sqft.toLocaleString('en-US')} Sq. Ft.` },
      { label: 'Dimensions', value: spec.dims },
      { label: 'Base Cost', value: `$${spec.cost.toLocaleString('en-US')}` },
      { label: '10% Surcharge Cost', value: `$${surcharge.toLocaleString('en-US')}` },
      { label: 'Final Bunker Total', value: `$${finalTotal.toLocaleString('en-US')} (+ Freight & Install)` },
      { label: 'Blast Overpressure', value: isConcrete ? '50+ PSI Blast Certified' : '15 - 25 PSI Blast Certified (FEMA 361)' },
      { label: 'Filtration System', value: 'Positive Pressure Swiss NBC Air Matrix' },
      { label: 'Floor Plan Image', value: p.floorplanPath },
      { label: 'Series', value: isConcrete ? 'Big Billionaire Concrete Series' : 'Modular Steel Bunker Series' },
      { label: 'Display Order', value: String(p.index) },
    ];

    const prodPayload = {
      handle: fp.slug,
      title: fp.title,
      description_html: `<p><strong>${fp.title}</strong> — ${fp.description}</p>`,
      vendor: 'BombShelters.com',
      product_type: 'Bomb Shelters',
      status: 'active',
      seo_title: fp.seo_title,
      seo_description: fp.meta_description,
      sqft: spec.sqft,
      bedrooms: spec.beds,
      bathrooms: spec.baths,
      stories: 1,
      dimensions: spec.dims,
      starting_price: spec.cost,
      tags: [`tagline:${spec.subtitle}`, isConcrete ? 'Concrete Bunker' : 'Modular Steel Bunker', `capacity:${spec.cap}`],
      features: fp.features,
      specs: specsArray,
      primary_image_url: p.thumbPath,
      is_featured: fp.is_featured,
    };

    const { data: existingProd } = await supabase
      .from('products')
      .select('id')
      .eq('handle', fp.slug)
      .maybeSingle();

    let productId = existingProd?.id;
    if (productId) {
      const { error } = await supabase.from('products').update(prodPayload).eq('id', productId);
      if (error) console.error('Update product error:', fp.slug, error.message);
    } else {
      const { data: inserted, error } = await supabase.from('products').insert(prodPayload).select('id').single();
      if (error) {
        console.error('Insert product error:', fp.slug, error.message);
        continue;
      }
      productId = inserted.id;
    }

    if (productId) {
      prodSuccess++;
      // Replace variants & media cleanly
      await supabase.from('product_variants').delete().eq('product_id', productId);
      await supabase.from('product_media').delete().eq('product_id', productId);

      const skuPrefix = fp.slug.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-8);
      await supabase.from('product_variants').insert([
        {
          product_id: productId,
          title: 'Base Bunker Package (Factory Fabricated)',
          sku: `${skuPrefix}-BASE`,
          price: spec.cost,
          position: 1,
        },
        {
          product_id: productId,
          title: 'Final Bunker Total (Incl. 10% Engineering & Surcharge)',
          sku: `${skuPrefix}-FINAL`,
          price: finalTotal,
          position: 2,
        },
        {
          product_id: productId,
          title: 'Turnkey Off-Grid NBC + Solar + Redundant Power Package',
          sku: `${skuPrefix}-TURNKEY`,
          price: Math.round(finalTotal * 1.15),
          position: 3,
        },
      ]);

      const mediaRows = p.galleryPaths.map((url, mIdx) => ({
        product_id: productId,
        source_url: url,
        alt_text: mIdx === 0 ? `${fp.title} Isometric View` : `${fp.title} Architectural Floor Plan ${mIdx}`,
        position: mIdx + 1,
        media_type: 'image',
      }));
      await supabase.from('product_media').insert(mediaRows);
    }
  }
  console.log(`Products upserted in Supabase: ${prodSuccess}/${processedPlans.length}`);

  // 3. Also update local JSON fallback files (data/custom_floor_plans.json and data/custom_products.json)
  const customFpPath = path.join(process.cwd(), 'data', 'custom_floor_plans.json');
  fs.writeFileSync(customFpPath, JSON.stringify(localFloorPlans, null, 2), 'utf8');

  const customProdPath = path.join(process.cwd(), 'data', 'custom_products.json');
  fs.writeFileSync(customProdPath, JSON.stringify(localProducts, null, 2), 'utf8');
  console.log('Updated data/custom_floor_plans.json and data/custom_products.json with 54 real plans');
}

runSeed().catch(console.error);
