const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const envVars = {};
for (const line of env.split('\n')) {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    envVars[match[1]] = value.trim();
  }
}
const { createClient } = require('@supabase/supabase-js');
const s = createClient(envVars.NEXT_PUBLIC_SUPABASE_URL, envVars.SUPABASE_SERVICE_ROLE_KEY || envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY);

// Standard section templates based on page slug
function getDefaultSectionsForPage(page) {
  const slug = page.slug;
  const title = page.title;

  switch (slug) {
    case 'upload-floor-plan':
      return [
        {
          type: 'HERO',
          title: 'Upload Your Custom Floor Plan',
          subtitle: 'Complimentary modular conversion analysis and stamped engineering blueprints.',
          content: 'Submit your architectural CAD, PDF, or hand-drawn sketch for certified blast & modular evaluation.',
          structured_content: {
            page_slug: slug,
            section_key: 'hero',
            section_type: 'HERO',
            cta_text: 'Submit Blueprint Below',
            cta_link: '#upload-form',
            background_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
          },
          display_order: 1,
        },
        {
          type: 'RICH_CONTENT',
          title: 'Blueprint Submission & Conversion Process',
          subtitle: 'From initial sketch to certified stamped construction sets.',
          content: 'Our structural engineering team reviews your CAD DWG, DXF, or vector PDF layouts within 48 business hours.',
          structured_content: {
            page_slug: slug,
            section_key: 'submission_guidelines',
            section_type: 'RICH_CONTENT',
            rawText: 'Supported formats include AutoCAD DWG, DXF, Revit BIM, Vector PDF, and high-resolution JPEG sketches. Minimum resolution of 300 DPI for scans.',
          },
          display_order: 2,
        },
        {
          type: 'TRUST',
          title: 'Engineering & Code Compliance Guarantee',
          subtitle: 'Certified against 2026 IBC, FEMA P-361, and local wind/snow seismic loads.',
          content: 'Every converted plan includes stamped engineering calculations matching your exact county requirements.',
          structured_content: {
            page_slug: slug,
            section_key: 'trust_points',
            section_type: 'TRUST',
            cards: [
              { title: 'Licensed PE Stamping', description: 'Available in all 50 US states for permit expediting.' },
              { title: 'High-Tensile Cold Formed Steel', description: 'Engineered for rapid factory fabrication and on-site assembly.' },
              { title: 'Full Takeoff Schedule', description: 'Detailed bill of materials for foundation, framing, and utility hookups.' }
            ]
          },
          display_order: 3,
        },
        {
          type: 'FAQ',
          title: 'Floor Plan Conversion FAQs',
          subtitle: 'Common questions about submitting your own design.',
          content: 'Got questions before uploading? Here are immediate answers from our team.',
          structured_content: {
            page_slug: slug,
            section_key: 'upload_faqs',
            section_type: 'FAQ',
            faqs: [
              { question: 'What file formats do you accept?', answer: 'We accept CAD (.DWG, .DXF), vector PDFs, Revit BIM files, and high-resolution sketch images.' },
              { question: 'How long does the engineering review take?', answer: 'Initial structural feasibility takes 24-48 business hours. Full stamped drawings take 5-7 business days.' },
              { question: 'Can you manufacture the home from my plans?', answer: 'Yes! We can manufacture the structural steel frame in our facility and deliver it turnkey to your job site.' }
            ]
          },
          display_order: 4,
        },
        {
          type: 'CTA',
          title: 'Need Immediate Architectural Consultation?',
          subtitle: 'Speak directly with our engineering department today.',
          content: 'Call our direct dispatch line at 812-595-4033 or request a confidential compound consultation.',
          structured_content: {
            page_slug: slug,
            section_key: 'cta_banner',
            section_type: 'CTA',
            cta_text: 'Call Engineering (812-595-4033)',
            cta_link: 'tel:812-595-4033',
          },
          display_order: 5,
        }
      ];

    case 'quote':
      return [
        {
          type: 'HERO',
          title: 'Instant Building & Shelter Quote Calculator',
          subtitle: 'Configure your home model, square footage, ballistic rating, and turnkey options.',
          content: 'Calculate transparent factory-direct pricing for underground bunkers and modular steel residences.',
          structured_content: {
            page_slug: slug,
            section_key: 'hero',
            section_type: 'HERO',
            cta_text: 'Calculate Your Quote',
            cta_link: '#calculator',
            background_image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80',
          },
          display_order: 1,
        },
        {
          type: 'TRUST',
          title: 'Transparent Factory-Direct Pricing',
          subtitle: 'No middlemen markups, no hidden dealer franchise fees.',
          content: 'Itemized material takeoffs, certified blast doors, and verified turn-key delivery quotes.',
          structured_content: {
            page_slug: slug,
            section_key: 'pricing_pillars',
            section_type: 'TRUST',
            cards: [
              { title: 'Fixed Delivery Estimates', description: 'Nationwide heavy freight and pilot car logistics quoted upfront.' },
              { title: 'Turnkey Excavation Coordination', description: 'Over 200 vetted earthwork crews ready for site installation.' },
              { title: 'Direct Factory Financing', description: 'Flexible construction loan financing and multi-stage payment milestones.' }
            ]
          },
          display_order: 2,
        },
        {
          type: 'FAQ',
          title: 'Pricing & Quotation FAQs',
          subtitle: 'Understanding turnkey building and shelter costs.',
          content: 'Answers to the most common questions regarding estimates and custom options.',
          structured_content: {
            page_slug: slug,
            section_key: 'quote_faqs',
            section_type: 'FAQ',
            faqs: [
              { question: 'Is site excavation included in the base price?', answer: 'Base prices reflect factory manufactured shell packages. Turnkey excavation and crane placement can be added during configuration.' },
              { question: 'Are quotes locked in against steel price fluctuations?', answer: 'Official written quotations are price-guaranteed for 30 calendar days from issue date.' },
              { question: 'What payment terms are required?', answer: 'We offer phased milestone payments: 30% engineering deposit, 40% manufacturing commencement, and 30% upon freight dispatch.' }
            ]
          },
          display_order: 3,
        },
        {
          type: 'CTA',
          title: 'Speak With A Senior Defense Project Manager',
          subtitle: 'Get an itemized custom build breakdown for your specific parcel.',
          content: 'Call 812-595-4033 or email amishbuiltbuildings@gmail.com.',
          structured_content: {
            page_slug: slug,
            section_key: 'cta_banner',
            section_type: 'CTA',
            cta_text: 'Get Personalized Estimate',
            cta_link: '/contact',
          },
          display_order: 4,
        }
      ];

    case 'videos':
      return [
        {
          type: 'HERO',
          title: 'Video Gallery & Home Tours',
          subtitle: 'Watch factory walkthroughs, crane assembly days, and customer compound tours.',
          content: 'Real video documentation of blast pressure testing, subterranean rigging, and turnkey steel modular fabrication.',
          structured_content: {
            page_slug: slug,
            section_key: 'hero',
            section_type: 'HERO',
            cta_text: 'Browse Video Tours',
            cta_link: '#videos',
            background_image: 'https://images.unsplash.com/photo-1590486803833-1c5dc8ddd4c8?auto=format&fit=crop&w=1600&q=80',
          },
          display_order: 1,
        },
        {
          type: 'VIDEO',
          title: 'Factory Steel Fabrication & Drop Test',
          subtitle: 'Behind the scenes at our American structural steel manufacturing plant.',
          content: 'Witness heavy corrugated steel welding, blast lock door seals, and robotic plasma cutting.',
          structured_content: {
            page_slug: slug,
            section_key: 'featured_video',
            section_type: 'VIDEO',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            videoTitle: 'American Bunker Factory Walkthrough & Drop Rigging',
          },
          display_order: 2,
        },
        {
          type: 'TRUST',
          title: 'Tested, Proven, and Verified in the Field',
          subtitle: 'Over 20 years of military blast and FEMA storm testing footage.',
          content: 'Watch full-scale static load tests and ground shock simulations.',
          structured_content: {
            page_slug: slug,
            section_key: 'video_highlights',
            section_type: 'TRUST',
            cards: [
              { title: 'Subterranean Crane Rigging', description: 'Heavy crane placement into 18-foot deep reinforced excavations.' },
              { title: 'Hermetic Blast Hatch Seals', description: 'Dual silicone O-ring sealing tests under positive air pressure.' },
              { title: 'Turnkey Interior Finishing', description: 'Full cabinetry, bunk beds, and NBC air scrubbing manifold installations.' }
            ]
          },
          display_order: 3,
        },
        {
          type: 'CTA',
          title: 'Schedule A Guided Virtual Compound Tour',
          subtitle: 'Connect live with a project engineer to review 3D models and layout options.',
          content: 'Our advisors are available Monday - Saturday for confidential compound walkthroughs.',
          structured_content: {
            page_slug: slug,
            section_key: 'cta_banner',
            section_type: 'CTA',
            cta_text: 'Schedule Video Consultation',
            cta_link: '/contact',
          },
          display_order: 4,
        }
      ];

    case 'floor-plans':
      return [
        {
          type: 'HERO',
          title: 'Builder-Grade Floor Plans & Engineering Kits',
          subtitle: 'Engineered architectural CAD blueprints and stamped PDF construction packages.',
          content: 'Download instant vector CAD DWG files, dimensioned floor layouts, and structural takeoff schedules.',
          structured_content: {
            page_slug: slug,
            section_key: 'hero',
            section_type: 'HERO',
            cta_text: 'Explore Blueprint Kits',
            cta_link: '#catalog',
            background_image: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1600&q=80',
          },
          display_order: 1,
        },
        {
          type: 'TRUST',
          title: 'Complete Architectural Deliverables Included',
          subtitle: 'Everything your local building department and general contractor require.',
          content: 'Full dimensioned plans, foundation details, framing schedules, and MEP schematics.',
          structured_content: {
            page_slug: slug,
            section_key: 'deliverables_grid',
            section_type: 'TRUST',
            cards: [
              { title: 'Vector CAD Layers (.DWG / .DXF)', description: 'Full 1/4" scale architectural layers for immediate contractor editing.' },
              { title: 'Print-Ready 24x36 Arch D PDF', description: 'High-resolution stamped elevation and section sheets.' },
              { title: 'Single-Build License', description: 'Authorized copyright permission for building one complete residential unit.' }
            ]
          },
          display_order: 2,
        },
        {
          type: 'FAQ',
          title: 'Blueprint & CAD Download FAQs',
          subtitle: 'Information about single-build licensing and contractor use.',
          content: 'Common questions regarding digital blueprints and engineering calculations.',
          structured_content: {
            page_slug: slug,
            section_key: 'blueprint_faqs',
            section_type: 'FAQ',
            faqs: [
              { question: 'How quickly do I receive my blueprint files?', answer: 'Instantly! Upon checkout, a download link with the full ZIP package (.DWG and .PDF) is delivered immediately and emailed to you.' },
              { question: 'Can my local contractor modify these plans?', answer: 'Yes, full vector CAD DWG files are included so your local drafter or builder can make localized site adjustments.' },
              { question: 'Can I credit the blueprint cost toward factory turnkey manufacturing?', answer: '100% of your floor plan purchase price is credited toward the manufacturing of your home or shelter.' }
            ]
          },
          display_order: 3,
        },
        {
          type: 'CTA',
          title: 'Have A Custom Sketch or Floor Plan Idea?',
          subtitle: 'Upload your rough sketch and our structural blast engineers will create certified blueprints.',
          content: 'Turn your concept into stamped construction sets in under 7 business days.',
          structured_content: {
            page_slug: slug,
            section_key: 'cta_banner',
            section_type: 'CTA',
            cta_text: 'Upload Custom Sketch',
            cta_link: '/upload-floor-plan',
          },
          display_order: 4,
        }
      ];

    case 'contact':
      return [
        {
          type: 'HERO',
          title: 'Contact BombShelters.com',
          subtitle: 'Direct manufacturer sales, nationwide installation logistics, and engineering consultation.',
          content: 'Connect with our structural defense specialists for compound planning and site assessments.',
          structured_content: {
            page_slug: slug,
            section_key: 'hero',
            section_type: 'HERO',
            cta_text: 'Send Inbound Inquiry',
            cta_link: '#contact-form',
            background_image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=80',
          },
          display_order: 1,
        },
        {
          type: 'TRUST',
          title: 'Direct Communication Channels',
          subtitle: 'Confidential, secure, and responsive customer support.',
          content: 'Available 24 hours a day for emergency inquiries and defense quotes.',
          structured_content: {
            page_slug: slug,
            section_key: 'contact_channels',
            section_type: 'TRUST',
            cards: [
              { title: '24/7 Defense Hotline', description: 'Direct telephone line: 812-595-4033' },
              { title: 'Encrypted Email Inquiries', description: 'amishbuiltbuildings@gmail.com' },
              { title: 'Nationwide Field Logistics', description: 'Over 200 vetted subterranean excavation crews across all 50 states' }
            ]
          },
          display_order: 2,
        },
        {
          type: 'CTA',
          title: 'Request A Confidential Compound Consultation',
          subtitle: 'Speak directly with our senior engineering advisors.',
          content: 'We provide site soil analysis, blueprint customization, and turnkey freight scheduling.',
          structured_content: {
            page_slug: slug,
            section_key: 'cta_banner',
            section_type: 'CTA',
            cta_text: 'Call Now (812-595-4033)',
            cta_link: 'tel:812-595-4033',
          },
          display_order: 3,
        }
      ];

    default:
      // Generic modular sections for model catalogs, legal, and resource pages
      return [
        {
          type: 'HERO',
          title: title,
          subtitle: `Authoritative specifications and modular layouts for ${title}.`,
          content: `Explore certified structural engineering guidelines, dimensions, and specifications for ${title}.`,
          structured_content: {
            page_slug: slug,
            section_key: 'hero',
            section_type: 'HERO',
            cta_text: 'Explore Overview',
            cta_link: '#content',
            background_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
          },
          display_order: 1,
        },
        {
          type: 'RICH_CONTENT',
          title: `${title} Overview & Specifications`,
          subtitle: 'Engineered for durability, security, and rapid installation.',
          content: `Comprehensive specifications, structural steel framing schedules, and certified engineering documentation for ${title}.`,
          structured_content: {
            page_slug: slug,
            section_key: 'main_content',
            section_type: 'RICH_CONTENT',
            rawText: `Certified American manufacturing matching 2026 IBC requirements. Contact our engineering team for custom variations of ${title}.`,
          },
          display_order: 2,
        },
        {
          type: 'CTA',
          title: `Ready to Configure Your ${title}?`,
          subtitle: 'Speak with our engineering advisors for instant factory-direct pricing.',
          content: 'Call 812-595-4033 or request an itemized quotation today.',
          structured_content: {
            page_slug: slug,
            section_key: 'cta_banner',
            section_type: 'CTA',
            cta_text: 'Configure Your Build',
            cta_link: '/quote',
          },
          display_order: 3,
        }
      ];
  }
}

async function run() {
  const { data: pages, error: pErr } = await s.from('pages').select('id, title, slug');
  if (pErr || !pages) {
    console.error('Failed to fetch pages:', pErr);
    return;
  }

  const { data: existingSections, error: sErr } = await s.from('page_sections').select('id, page_id');
  if (sErr) {
    console.error('Failed to fetch page_sections:', sErr);
    return;
  }

  const existingCountByPage = {};
  existingSections.forEach(sec => {
    existingCountByPage[sec.page_id] = (existingCountByPage[sec.page_id] || 0) + 1;
  });

  console.log(`Found ${pages.length} total pages. Checking for pages with 0 sections...`);

  let addedTotal = 0;
  for (const page of pages) {
    const count = existingCountByPage[page.id] || 0;
    if (count === 0) {
      console.log(`Seeding sections for page "${page.title}" (${page.slug})...`);
      const defaultSections = getDefaultSectionsForPage(page);

      for (const def of defaultSections) {
        const row = {
          page_id: page.id,
          type: def.type,
          title: def.title,
          subtitle: def.subtitle,
          content: def.content,
          structured_content: def.structured_content,
          display_order: def.display_order,
          is_visible: true,
        };
        const { error: insErr } = await s.from('page_sections').insert(row);
        if (insErr) {
          console.error(`Error inserting section "${def.title}":`, insErr.message);
        } else {
          addedTotal++;
        }
      }
    } else {
      console.log(`Page "${page.title}" (${page.slug}) already has ${count} sections.`);
    }
  }

  console.log(`Finished! Seeded ${addedTotal} new modular sections across all empty pages.`);
}

run();

