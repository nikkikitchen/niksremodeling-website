// Public, route-specific search metadata. No pricing, checkout or site UI logic.
const origin = 'https://niksremodeling.com';
const brand = 'Nik’s Remodeling';
const local = 'East Alabama and West Georgia';
const entry = (title, description, url) => ({ title: title + ' | ' + brand, description, url: origin + url });

const pages = {
  'index.html': entry('Home Remodeling in East Alabama & West Georgia', 'Kitchen and bathroom remodeling, decks, flooring, painting, housekeeping and home repairs in East Alabama and West Georgia. Call 678-231-4377 for an estimate.', '/'),
  'about-niks.html': entry('About Our Local Remodeling Business', 'Meet Nik’s Remodeling, a local home improvement business serving East Alabama and West Georgia. Learn about our work, experience and how to request an estimate.', '/about-niks'),
  'contact.html': entry('Request a Home Remodeling Estimate', 'Contact Nik’s Remodeling to discuss repairs, upgrades or remodeling in East Alabama and West Georgia. Reach us at 678-231-4377 or visit our contact page.', '/contact'),
  'project.html': entry('Home Remodeling Projects & Packages', 'Explore remodeling projects by room, compare project options and plan a home improvement estimate in East Alabama and West Georgia.', '/project'),
  'installation.html': entry('Handyman & Installation Services', 'Find installation and labor services for home repairs, painting, drywall, flooring, cabinets, doors, fixtures and more in East Alabama and West Georgia.', '/installation'),
  'cleaning.html': entry('House Cleaning & Recurring Housekeeping', 'Compare housekeeping, heavier cleaning and recurring visit options from Nik’s Remodeling in East Alabama and West Georgia. Plan a cleaning estimate.', '/cleaning'),
  'security.html': entry('Home Security Improvements & Door Hardware', 'Explore door and window reinforcement, locks, hardware and security lighting improvements. Request a home security improvement estimate in East Alabama and West Georgia.', '/security'),
  'shopping.html': entry('Shop Home Improvement Products & Supplies', 'Explore home improvement products and materials by category, from appliances and cabinets to tools and supplies. Plan projects with Nik’s Remodeling.', '/shopping'),
  'materials.html': entry('Building Materials & Remodeling Supplies', 'Browse remodeling materials by category, including lumber, flooring, tile, drywall, paint and trim. Find materials for your next home improvement project.', '/materials'),
  'supplies.html': entry('Project Supplies & Consumables', 'Explore supplies for painting, drywall, flooring, tiling and other remodeling projects. Plan supplies alongside your home improvement materials.', '/supplies'),
  'bathroom.html': entry('Bathroom Fixtures & Remodeling Supplies', 'Explore bathroom fixtures and supplies for showers, toilets, vanities and more. Plan your bathroom upgrade and installation with Nik’s Remodeling.', '/bathroom'),
  'appliances.html': entry('Appliances & Installation Planning', 'Explore kitchen and laundry appliances and related installation options. Plan appliance upgrades for your home with Nik’s Remodeling.', '/appliances'),
  'cabinets.html': entry('Cabinets & Cabinet Project Planning', 'Explore cabinet options for kitchens, bathrooms and other rooms. Compare materials and installation considerations for your remodeling project.', '/cabinets'),
  'furniture.html': entry('Furniture & Home Accessories', 'Browse furniture and home accessories for living rooms, bedrooms, dining rooms and other spaces. Explore options for your home improvement project.', '/furniture'),
  'products.html': entry('Tools & Power Accessories', 'Explore tools and accessories for home improvement projects. Find equipment categories and plan the supplies needed for your remodeling work.', '/products'),
  'other.html': entry('Other Home Improvement Products', 'Explore additional home improvement products and accessories for remodeling, repairs and room upgrades with Nik’s Remodeling.', '/other'),
  'calculators.html': entry('Remodeling Project Calculators', 'Plan quantities and estimates for flooring, painting and other home improvement materials using our remodeling project calculators.', '/calculators'),
  'material-lumber.html': entry('Lumber & Framing Material Planning', 'Explore lumber dimensions and quantities for deck, framing and carpentry projects. Plan your wood and building-material needs.', '/material-lumber'),
  'material-wood.html': entry('Wood Materials for Home Improvement', 'Explore wood materials for remodeling and carpentry projects. Compare options and plan the quantities for your project.', '/material-wood'),
  'material-drywall.html': entry('Drywall Materials & Project Planning', 'Find drywall materials and related supplies for repairs, wall finishing and remodeling projects. Estimate your material needs.', '/material-drywall'),
  'material-flooring.html': entry('Flooring Materials & Project Planning', 'Explore flooring options and materials for your home, including the supplies and quantities needed for a flooring installation or repair.', '/material-flooring'),
  'material-tile-stone.html': entry('Tile & Stone Materials for Remodeling', 'Explore tile and stone materials for bathrooms, floors, backsplashes and accent walls. Plan materials and supplies for a tile project.', '/material-tile-stone'),
  'material-trim-molding.html': entry('Trim & Molding Materials', 'Explore baseboards, molding and trim for home improvements. Plan material quantities for custom finishing and carpentry projects.', '/material-trim-molding'),
  'material-paint-finishes.html': entry('Paint & Finish Materials', 'Explore paint and finishing materials for interior and exterior improvement projects. Plan the quantities and supplies for your painting project.', '/material-paint-finishes'),
  'material-insulation.html': entry('Insulation Materials & Project Planning', 'Explore insulation materials and plan the quantities needed for attic, wall and other home improvement projects.', '/material-insulation'),
  'material-roofing.html': entry('Roofing Material Planning', 'Explore roofing material categories and plan building supplies for your project. This is a material planning page, not a roofing installation offer.', '/material-roofing'),
  'material-siding-exterior.html': entry('Siding & Exterior Materials', 'Explore siding and exterior building materials for home improvement and repair planning. Compare options and plan quantities.', '/material-siding-exterior'),
  'material-doors-windows.html': entry('Door & Window Materials', 'Explore door and window materials and hardware for home repair and remodeling. Plan supplies for your project.', '/material-doors-windows'),
  'material-concrete-masonry.html': entry('Concrete & Masonry Materials', 'Explore concrete and masonry material categories for outdoor and home improvement projects. Plan supplies and quantities.', '/material-concrete-masonry'),
  'beyond-the-roof.html': entry('Beyond the Roof | Home & Community', 'Explore Nik’s Remodeling’s Beyond the Roof projects, community information and home improvement ideas in East Alabama and West Georgia.', '/beyond-the-roof'),
  'marketing-comics.html': entry('Remodeling Videos & Bristles Comics', 'Watch Nik’s Remodeling videos and meet Bristles & Crew. Get home improvement ideas and discover local remodeling services.', '/marketing-comics')
};

const projects = {
  'accents': ['Accent Wall Remodeling', 'Explore accent wall ideas, custom trim, faux finishes and stone feature wall options. Compare project possibilities and plan your estimate.'],
  'accessibility': ['Home Accessibility Improvements', 'Plan accessibility improvements such as grab bars, ramps and other home access updates. Compare options for your home.'],
  'attic': ['Attic Remodeling & Improvements', 'Explore attic improvement projects, storage and room updates. Plan the scope and materials for an attic remodel.'],
  'basement': ['Basement Remodeling', 'Explore finished basement ideas and remodeling packages. Plan updates to walls, flooring and living space.'],
  'bathrooms': ['Bathroom Remodeling', 'Explore bathroom remodeling packages, tile showers, vanities, flooring and fixture updates. Plan your next bathroom project.'],
  'bedroom-guest-room': ['Bedroom & Guest Room Remodeling', 'Explore bedroom and guest room updates, painting, flooring, trim and storage. Compare project packages and plan an estimate.'],
  'closets-storage': ['Closet & Storage Remodeling', 'Explore custom closet and storage improvements, shelving and organization options. Plan updates for your home.'],
  'concrete': ['Outdoor & Concrete Project Planning', 'Explore outdoor improvements and concrete project options. Compare scopes and plan an estimate for your property.'],
  'custom': ['Custom Home Improvement Projects', 'Have a home improvement project outside the usual room packages? Explore custom project options and request an individualized estimate.'],
  'dining-room': ['Dining Room Remodeling', 'Explore dining room upgrades, flooring, painting and decorative finishes. Compare packages and plan a project estimate.'],
  'garage': ['Garage Remodeling & Improvements', 'Explore garage projects, storage, finishes and functional improvements. Compare remodeling options and plan an estimate.'],
  'kitchen-pantry': ['Kitchen & Pantry Remodeling', 'Explore kitchen and pantry remodeling packages, cabinetry, countertops, backsplashes and flooring. Plan your kitchen project.'],
  'laundry-utility': ['Laundry & Utility Room Remodeling', 'Explore laundry and utility room remodeling, storage, floors and fixture options. Compare packages and plan a project estimate.'],
  'living-family-room': ['Living & Family Room Remodeling', 'Explore living and family room upgrades, flooring, paint, accent walls and finishing details. Plan your remodel.'],
  'room-additions': ['Room Addition Project Planning', 'Explore room addition ideas and project planning options. Discuss your scope, needs and an estimate before construction.'],
  'themed-rooms': ['Themed Room & Specialty Remodeling', 'Explore themed room ideas and specialty remodeling options. Plan your space, finishes and project scope.']
};

pages['index.html'].ogTitle = 'Nik’s Remodeling | Everything Under The Roof';
pages['index.html'].ogDescription = 'Home remodeling, housekeeping, installation labor and project planning in East Alabama and West Georgia.';
pages['marketing-comics.html'].ogTitle = 'Nik’s Remodeling Videos & Comics | Everything Under The Roof';

export const projectSlugs = Object.freeze(Object.keys(projects));
export const pageMetadata = Object.freeze(pages);
export function projectMetadata(url) {
  const u = new URL(url);
  const slug = u.searchParams.get('project');
  if (!Object.hasOwn(projects, slug)) return null;
  const [title, desc] = projects[slug];
  return entry(title+' in East AL & West GA', desc+' Serving '+local+'.', '/project?project='+encodeURIComponent(slug));
}
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function applyPageMetadata(html, meta) {
  if (!meta) return html;
  return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
    // Rewrite only the document head; leave content, navigation and JS intact.
    const managed = /<meta\b[^>]*(?:name\s*=\s*["']description["']|property\s*=\s*["']og:(?:title|description|url)["'])[^>]*>\s*/gi;
    const canonical = /<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>\s*/gi;
    const title = /<title\b[^>]*>[\s\S]*?<\/title>\s*/gi;
    const tags = [
      '<title>'+escapeHtml(meta.title)+'</title>',
      '<meta name="description" content="'+escapeHtml(meta.description)+'">',
      '<link rel="canonical" href="'+escapeHtml(meta.url)+'">',
      '<meta property="og:title" content="'+escapeHtml(meta.ogTitle || meta.title)+'">',
      '<meta property="og:description" content="'+escapeHtml(meta.ogDescription || meta.description)+'">',
      '<meta property="og:url" content="'+escapeHtml(meta.url)+'">'
    ].join('\n');
    return head.replace(managed,'').replace(canonical,'').replace(title,'').replace(/<\/head>/i, tags+'\n</head>');
  });
}

export function buildSitemap() {
  const urls = [...Object.values(pages).map(page=>page.url), ...projectSlugs.map(slug=>projectMetadata(origin+'/project?project='+slug).url)];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+escapeHtml(url)+'</loc></url>').join('\n')+'\n</urlset>\n';
}
