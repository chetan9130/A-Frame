const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const envContent = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8');
const env = {};
for (const line of envContent.split('\n')) {
  const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (m) env[m[1]] = (m[2] || '').trim().replace(/^["']|["']$/g, '');
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function removeDummyData() {
  console.log('--- 1. Removing dummy floor_plans from Supabase ---');
  const { data: allFp } = await supabase.from('floor_plans').select('id, slug, title');
  const dummyFp = (allFp || []).filter(fp => !String(fp.slug || '').startsWith('bombshelter-'));
  console.log(`Found ${dummyFp.length} dummy floor_plans to delete:`, dummyFp.map(x => x.slug));
  for (const fp of dummyFp) {
    const { error } = await supabase.from('floor_plans').delete().eq('id', fp.id);
    if (error) console.error('Error deleting floor_plan:', fp.slug, error.message);
  }

  console.log('--- 2. Removing dummy Bomb Shelters products from Supabase ---');
  const { data: allBsProds } = await supabase
    .from('products')
    .select('id, handle, title, product_type, vendor')
    .or('product_type.ilike.%Bomb%,product_type.ilike.%Shelter%,product_type.ilike.%Bunker%,vendor.eq.BombShelters.com');
  const dummyProds = (allBsProds || []).filter(p => !String(p.handle || '').startsWith('bombshelter-'));
  console.log(`Found ${dummyProds.length} dummy products to delete:`, dummyProds.map(x => x.handle));
  for (const prod of dummyProds) {
    await supabase.from('product_variants').delete().eq('product_id', prod.id);
    await supabase.from('product_media').delete().eq('product_id', prod.id);
    await supabase.from('product_collections').delete().eq('product_id', prod.id);
    const { error } = await supabase.from('products').delete().eq('id', prod.id);
    if (error) console.error('Error deleting product:', prod.handle, error.message);
  }

  console.log('--- 3. Removing dummy test leads, quotations, orders from Supabase ---');
  await supabase.from('leads').delete().in('name', ['Auditor Lead Test', 'Auditor Quoter Test']);
  await supabase.from('quotations').delete().in('customer_name', ['Marcus Aurelius', 'Auditor Quoter Test']);
  await supabase.from('orders').delete().in('customer_name', ['Test Buyer']);

  console.log('--- 4. Cleaning local JSON files in data/ ---');
  const customFpPath = path.join(process.cwd(), 'data', 'custom_floor_plans.json');
  if (fs.existsSync(customFpPath)) {
    const fps = JSON.parse(fs.readFileSync(customFpPath, 'utf8'));
    const cleanFps = fps.filter(x => String(x.slug || x.id || '').startsWith('bombshelter-'));
    fs.writeFileSync(customFpPath, JSON.stringify(cleanFps, null, 2), 'utf8');
    console.log(`data/custom_floor_plans.json: kept ${cleanFps.length} real BombShelter plans (removed ${fps.length - cleanFps.length} dummy items)`);
  }

  const customProdPath = path.join(process.cwd(), 'data', 'custom_products.json');
  if (fs.existsSync(customProdPath)) {
    const prods = JSON.parse(fs.readFileSync(customProdPath, 'utf8'));
    const cleanProds = prods.filter(x => String(x.slug || x.id || '').startsWith('bombshelter-'));
    fs.writeFileSync(customProdPath, JSON.stringify(cleanProds, null, 2), 'utf8');
    console.log(`data/custom_products.json: kept ${cleanProds.length} real BombShelter models (removed ${prods.length - cleanProds.length} dummy items)`);
  }

  for (const f of ['custom_leads.json', 'custom_quotations.json']) {
    const p = path.join(process.cwd(), 'data', f);
    if (fs.existsSync(p)) {
      fs.writeFileSync(p, '[]', 'utf8');
      console.log(`Cleared dummy entries in data/${f}`);
    }
  }

  const reviewsPath = path.join(process.cwd(), 'data', 'custom_reviews.json');
  if (fs.existsSync(reviewsPath)) {
    const revs = JSON.parse(fs.readFileSync(reviewsPath, 'utf8'));
    const cleanRevs = revs.filter(r => !String(r.customer_name || '').includes('E2E Tester'));
    fs.writeFileSync(reviewsPath, JSON.stringify(cleanRevs, null, 2), 'utf8');
  }

  const custPath = path.join(process.cwd(), 'data', 'customers.json');
  if (fs.existsSync(custPath)) {
    const custs = JSON.parse(fs.readFileSync(custPath, 'utf8'));
    const cleanCusts = custs.filter(c => !String(c.email || '').startsWith('e2e.') && c.email !== 'user@bombshelters.com');
    fs.writeFileSync(custPath, JSON.stringify(cleanCusts, null, 2), 'utf8');
  }

  // Verify final counts in Supabase
  const { count: fpCount } = await supabase.from('floor_plans').select('id', { count: 'exact', head: true });
  const { count: bsCount } = await supabase.from('products').select('id', { count: 'exact', head: true }).eq('product_type', 'Bomb Shelters');
  console.log(`Final Supabase floor_plans count: ${fpCount}`);
  console.log(`Final Supabase Bomb Shelters products count: ${bsCount}`);
}

removeDummyData().catch(console.error);
