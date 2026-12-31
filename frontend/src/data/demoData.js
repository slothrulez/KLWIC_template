/**
 * VyapaarMitra AI — DEMO DATA ONLY
 *
 * IMPORTANT: All numbers, names, products, forecasts, and transactions below
 * are fictional placeholder DEMO DATA created strictly for UI preview and
 * learning purposes. They are NOT real business records.
 */

export const BUSINESS_CATEGORIES = [
  'Grocery',
  'Bakery',
  'Textile',
  'Restaurant',
  'Manufacturing',
];

/**
 * Formats a number as Indian Rupees (e.g., ₹4,82,500).
 */
export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Compact currency formatter for chart axes (e.g., ₹1.2L, ₹45K).
 */
export function formatShortINR(value) {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value}`;
}

export const DEMO_BUSINESS_DATA = {
  Grocery: {
    storeName: 'Shree Ganesh Kirana & Mart (Demo)',
    location: 'Pune, Maharashtra',
    period: 'Last 30 Days',
    kpis: {
      revenue: { value: 482500, delta: '+12.4%', trend: 'up', note: 'vs last month' },
      expenses: { value: 341200, delta: '+4.8%', trend: 'down', note: 'stock & utility costs' },
      netProfit: { value: 141300, delta: '+18.2%', trend: 'up', note: '29.3% net margin' },
      orders: { value: 1428, delta: '+9.6%', trend: 'up', note: 'avg order ₹338' },
    },
    monthlyTrend: [
      { month: 'Jul', revenue: 392000, sales: 1180, expenses: 288000 },
      { month: 'Aug', revenue: 410500, sales: 1225, expenses: 299000 },
      { month: 'Sep', revenue: 428000, sales: 1290, expenses: 311000 },
      { month: 'Oct', revenue: 465000, sales: 1380, expenses: 332000 },
      { month: 'Nov', revenue: 449000, sales: 1340, expenses: 325000 },
      { month: 'Dec', revenue: 482500, sales: 1428, expenses: 341200 },
    ],
    productPerformance: [
      { name: 'Basmati Rice', revenue: 94000, units: 680 },
      { name: 'Cooking Oil', revenue: 81500, units: 520 },
      { name: 'Toor Dal', revenue: 64200, units: 470 },
      { name: 'Dairy & Milk', revenue: 58400, units: 1240 },
      { name: 'Atta (10kg)', revenue: 51800, units: 390 },
      { name: 'Spices Pack', revenue: 36900, units: 410 },
    ],
    channels: [
      { name: 'Walk-in Store', value: 58 },
      { name: 'WhatsApp Orders', value: 24 },
      { name: 'Local Delivery App', value: 18 },
    ],
    inventoryAlerts: [
      { id: 'GR-101', name: 'Sunflower Oil (1L)', sku: 'OIL-1L', stock: 8, reorderLevel: 40, unit: 'bottles', status: 'critical' },
      { id: 'GR-102', name: 'Aashirvaad Atta (10kg)', sku: 'ATT-10', stock: 14, reorderLevel: 35, unit: 'bags', status: 'low' },
      { id: 'GR-103', name: 'Organic Jaggery (1kg)', sku: 'JAG-01', stock: 6, reorderLevel: 25, unit: 'packs', status: 'critical' },
      { id: 'GR-104', name: 'Assam Tea Gold (500g)', sku: 'TEA-50', stock: 19, reorderLevel: 30, unit: 'boxes', status: 'low' },
      { id: 'GR-105', name: 'Basmati Rice (5kg)', sku: 'RIC-05', stock: 54, reorderLevel: 30, unit: 'bags', status: 'healthy' },
      { id: 'GR-106', name: 'Toor Dal Premium (1kg)', sku: 'DAL-01', stock: 48, reorderLevel: 25, unit: 'packs', status: 'healthy' },
    ],
    transactions: [
      { id: 'TXN-4821', customer: 'Aarav Kulkarni', item: 'Monthly Grocery Bundle', channel: 'WhatsApp', date: '29 Dec 2026', amount: 3450, status: 'completed' },
      { id: 'TXN-4820', customer: 'Meera Joshi', item: 'Basmati Rice & Dal', channel: 'Walk-in', date: '29 Dec 2026', amount: 1280, status: 'completed' },
      { id: 'TXN-4819', customer: 'Rohan Deshmukh', item: 'Cooking Oil Carton', channel: 'Delivery', date: '28 Dec 2026', amount: 2150, status: 'pending' },
      { id: 'TXN-4818', customer: 'Sunita Patil', item: 'Dairy & Bakery Essentials', channel: 'Walk-in', date: '28 Dec 2026', amount: 740, status: 'completed' },
      { id: 'TXN-4817', customer: 'Kiran Shah', item: 'Dry Fruits Gift Pack', channel: 'WhatsApp', date: '27 Dec 2026', amount: 1890, status: 'refunded' },
      { id: 'TXN-4816', customer: 'Neha Verma', item: 'Spices & Atta Pack', channel: 'Delivery', date: '27 Dec 2026', amount: 1120, status: 'completed' },
    ],
    customers: [
      { id: 'C-01', name: 'Aarav Kulkarni', segment: 'VIP', orders: 26, spend: 42800, lastVisit: 'Today' },
      { id: 'C-02', name: 'Meera Joshi', segment: 'Regular', orders: 18, spend: 24500, lastVisit: 'Today' },
      { id: 'C-03', name: 'Rohan Deshmukh', segment: 'VIP', orders: 22, spend: 38900, lastVisit: 'Yesterday' },
      { id: 'C-04', name: 'Sunita Patil', segment: 'Regular', orders: 11, spend: 13400, lastVisit: '2 days ago' },
      { id: 'C-05', name: 'Vikram Nair', segment: 'At-Risk', orders: 5, spend: 6800, lastVisit: '24 days ago' },
      { id: 'C-06', name: 'Priya Iyer', segment: 'New', orders: 2, spend: 2950, lastVisit: '3 days ago' },
    ],
    customerSegments: [
      { segment: 'VIP', count: 86 },
      { segment: 'Regular', count: 312 },
      { segment: 'New', count: 94 },
      { segment: 'At-Risk', count: 48 },
    ],
    forecast: [
      { period: 'Oct', actual: 465000, forecast: 458000 },
      { period: 'Nov', actual: 449000, forecast: 452000 },
      { period: 'Dec', actual: 482500, forecast: 476000 },
      { period: 'Jan', actual: null, forecast: 504000 },
      { period: 'Feb', actual: null, forecast: 521000 },
      { period: 'Mar', actual: null, forecast: 548000 },
    ],
    aiInsight: {
      headline: 'Restock edible oil early to protect ₹38,000 in weekly demand.',
      summary:
        'Demo analysis indicates weekend basket sizes rose 14% driven by cooking staples and WhatsApp bundle orders. Sunflower Oil (1L) and Organic Jaggery are close to stockout.',
      actions: [
        'Place supplier order for 50 bottles of Sunflower Oil (1L) within 48 hours.',
        'Promote a "New Year Staples Combo" on WhatsApp to lift average order value by 8–10%.',
        'Send a reminder offer to 48 at-risk repeat households who have not ordered in 3+ weeks.',
      ],
    },
    expenseBreakdown: [
      { name: 'Inventory Purchase', value: 254000 },
      { name: 'Staff Wages', value: 42000 },
      { name: 'Rent & Utilities', value: 29200 },
      { name: 'Delivery & Packaging', value: 16000 },
    ],
    notifications: [
      { id: 1, type: 'critical', title: 'Low Stock: Sunflower Oil (1L)', detail: 'Only 8 bottles remaining (demo alert).' },
      { id: 2, type: 'warning', title: 'Reorder Reminder: Atta (10kg)', detail: '14 bags left against 35-bag threshold.' },
      { id: 3, type: 'info', title: 'Daily Demo Summary Ready', detail: 'Revenue up 12.4% compared to last month.' },
    ],
  },

  Bakery: {
    storeName: 'OvenCraft Artisan Bakery (Demo)',
    location: 'Bengaluru, Karnataka',
    period: 'Last 30 Days',
    kpis: {
      revenue: { value: 318400, delta: '+15.8%', trend: 'up', note: 'vs last month' },
      expenses: { value: 196800, delta: '+6.1%', trend: 'down', note: 'dairy, flour & staff' },
      netProfit: { value: 121600, delta: '+21.4%', trend: 'up', note: '38.2% net margin' },
      orders: { value: 984, delta: '+11.2%', trend: 'up', note: 'avg order ₹324' },
    },
    monthlyTrend: [
      { month: 'Jul', revenue: 242000, sales: 780, expenses: 161000 },
      { month: 'Aug', revenue: 258000, sales: 820, expenses: 168000 },
      { month: 'Sep', revenue: 274000, sales: 865, expenses: 175000 },
      { month: 'Oct', revenue: 296000, sales: 912, expenses: 184000 },
      { month: 'Nov', revenue: 302000, sales: 940, expenses: 188000 },
      { month: 'Dec', revenue: 318400, sales: 984, expenses: 196800 },
    ],
    productPerformance: [
      { name: 'Custom Cakes', revenue: 96500, units: 145 },
      { name: 'Sourdough Bread', revenue: 58200, units: 390 },
      { name: 'Croissants', revenue: 49400, units: 470 },
      { name: 'Brownie Boxes', revenue: 42800, units: 310 },
      { name: 'Artisan Cookies', revenue: 39100, units: 420 },
      { name: 'Veg Puffs', revenue: 32400, units: 810 },
    ],
    channels: [
      { name: 'Store Counter', value: 51 },
      { name: 'Swiggy / Zomato', value: 29 },
      { name: 'Pre-orders / Events', value: 20 },
    ],
    inventoryAlerts: [
      { id: 'BK-201', name: 'Unsalted Butter (500g)', sku: 'BTR-50', stock: 7, reorderLevel: 28, unit: 'blocks', status: 'critical' },
      { id: 'BK-202', name: 'Dark Couverture Choc', sku: 'CHC-01', stock: 4, reorderLevel: 18, unit: 'kg', status: 'critical' },
      { id: 'BK-203', name: 'All-Purpose Flour', sku: 'FLR-25', stock: 12, reorderLevel: 25, unit: 'sacks', status: 'low' },
      { id: 'BK-204', name: 'Cake Boxes (1kg)', sku: 'BOX-1K', stock: 22, reorderLevel: 50, unit: 'pcs', status: 'low' },
      { id: 'BK-205', name: 'Fresh Cream (1L)', sku: 'CRM-1L', stock: 34, reorderLevel: 20, unit: 'packs', status: 'healthy' },
      { id: 'BK-206', name: 'Vanilla Extract', sku: 'VAN-01', stock: 18, reorderLevel: 10, unit: 'bottles', status: 'healthy' },
    ],
    transactions: [
      { id: 'TXN-5104', customer: 'Ananya Rao', item: '2kg Chocolate Truffle Cake', channel: 'Pre-order', date: '29 Dec 2026', amount: 2650, status: 'completed' },
      { id: 'TXN-5103', customer: 'Devansh Mehta', item: 'Assorted Croissant Box', channel: 'Swiggy', date: '29 Dec 2026', amount: 890, status: 'completed' },
      { id: 'TXN-5102', customer: 'Kavya Sharma', item: 'Corporate Cookie Hampers', channel: 'Pre-order', date: '28 Dec 2026', amount: 6400, status: 'pending' },
      { id: 'TXN-5101', customer: 'Siddharth Menon', item: 'Sourdough & Rye Loaves', channel: 'Counter', date: '28 Dec 2026', amount: 540, status: 'completed' },
      { id: 'TXN-5100', customer: 'Ritu Kapoor', item: 'Red Velvet Cupcakes (12)', channel: 'Zomato', date: '27 Dec 2026', amount: 780, status: 'completed' },
      { id: 'TXN-5099', customer: 'Arjun Shetty', item: 'Blueberry Cheesecake', channel: 'Counter', date: '27 Dec 2026', amount: 1450, status: 'refunded' },
    ],
    customers: [
      { id: 'BC-01', name: 'Ananya Rao', segment: 'VIP', orders: 16, spend: 28400, lastVisit: 'Today' },
      { id: 'BC-02', name: 'Kavya Sharma', segment: 'VIP', orders: 9, spend: 31200, lastVisit: 'Yesterday' },
      { id: 'BC-03', name: 'Devansh Mehta', segment: 'Regular', orders: 14, spend: 12900, lastVisit: 'Today' },
      { id: 'BC-04', name: 'Ritu Kapoor', segment: 'Regular', orders: 8, spend: 7600, lastVisit: '2 days ago' },
      { id: 'BC-05', name: 'Manish Gupta', segment: 'At-Risk', orders: 4, spend: 5200, lastVisit: '28 days ago' },
      { id: 'BC-06', name: 'Tanya Bose', segment: 'New', orders: 2, spend: 1850, lastVisit: '1 day ago' },
    ],
    customerSegments: [
      { segment: 'VIP', count: 54 },
      { segment: 'Regular', count: 220 },
      { segment: 'New', count: 118 },
      { segment: 'At-Risk', count: 32 },
    ],
    forecast: [
      { period: 'Oct', actual: 296000, forecast: 290000 },
      { period: 'Nov', actual: 302000, forecast: 299000 },
      { period: 'Dec', actual: 318400, forecast: 315000 },
      { period: 'Jan', actual: null, forecast: 329000 },
      { period: 'Feb', actual: null, forecast: 356000 },
      { period: 'Mar', actual: null, forecast: 368000 },
    ],
    aiInsight: {
      headline: 'Pre-order custom cakes contribute 30% of revenue with highest margin.',
      summary:
        'Demo data shows Friday–Sunday evenings generate 46% of total bakery orders. Dark chocolate and butter stock are critically low ahead of upcoming weekend pre-orders.',
      actions: [
        'Immediately reorder 20kg Dark Couverture Chocolate and 25 blocks of Unsalted Butter.',
        'Reduce late-evening Veg Puff batch size by 12% on Tuesdays to lower wastage.',
        'Launch early-bird Valentine’s cake pre-order slots for February upside.',
      ],
    },
    expenseBreakdown: [
      { name: 'Ingredients & Dairy', value: 112000 },
      { name: 'Bakers & Staff', value: 48000 },
      { name: 'Rent & Oven Power', value: 24800 },
      { name: 'Packaging Boxes', value: 12000 },
    ],
    notifications: [
      { id: 1, type: 'critical', title: 'Critical: Dark Chocolate Stock', detail: 'Only 4 kg left ahead of weekend orders.' },
      { id: 2, type: 'critical', title: 'Critical: Unsalted Butter', detail: '7 blocks remaining (threshold: 28).' },
      { id: 3, type: 'info', title: 'Event Pre-order spike', detail: 'Pre-orders grew 22% month-on-month (demo).' },
    ],
  },

  Textile: {
    storeName: 'Loom & Thread Fabrics (Demo)',
    location: 'Surat, Gujarat',
    period: 'Last 30 Days',
    kpis: {
      revenue: { value: 945000, delta: '+8.9%', trend: 'up', note: 'vs last month' },
      expenses: { value: 662000, delta: '+3.2%', trend: 'down', note: 'fabric & dye lots' },
      netProfit: { value: 283000, delta: '+16.5%', trend: 'up', note: '29.9% net margin' },
      orders: { value: 412, delta: '+6.4%', trend: 'up', note: 'avg order ₹2,294' },
    },
    monthlyTrend: [
      { month: 'Jul', revenue: 785000, sales: 342, expenses: 565000 },
      { month: 'Aug', revenue: 812000, sales: 358, expenses: 582000 },
      { month: 'Sep', revenue: 874000, sales: 381, expenses: 618000 },
      { month: 'Oct', revenue: 998000, sales: 446, expenses: 695000 },
      { month: 'Nov', revenue: 912000, sales: 398, expenses: 641000 },
      { month: 'Dec', revenue: 945000, sales: 412, expenses: 662000 },
    ],
    productPerformance: [
      { name: 'Cotton Sarees', revenue: 268000, units: 195 },
      { name: 'Silk Dress Sets', revenue: 214000, units: 96 },
      { name: 'Kurta Fabrics', revenue: 162000, units: 280 },
      { name: 'Linen Shirting', revenue: 128000, units: 165 },
      { name: 'Dupattas', revenue: 96000, units: 310 },
      { name: 'Bed Linens', revenue: 77000, units: 88 },
    ],
    channels: [
      { name: 'Wholesale B2B', value: 54 },
      { name: 'Retail Showroom', value: 31 },
      { name: 'Online Catalog', value: 15 },
    ],
    inventoryAlerts: [
      { id: 'TX-301', name: 'Handloom Cotton Roll (White)', sku: 'CTN-WH', stock: 5, reorderLevel: 20, unit: 'rolls', status: 'critical' },
      { id: 'TX-302', name: 'Banarasi Border Trim', sku: 'TRM-BN', stock: 18, reorderLevel: 50, unit: 'meters', status: 'low' },
      { id: 'TX-303', name: 'Indigo Dye Silk Sets', sku: 'SLK-IN', stock: 9, reorderLevel: 22, unit: 'sets', status: 'low' },
      { id: 'TX-304', name: 'Zari Thread Spools', sku: 'ZAR-01', stock: 6, reorderLevel: 30, unit: 'spools', status: 'critical' },
      { id: 'TX-305', name: 'Linen Shirting (Beige)', sku: 'LIN-BG', stock: 42, reorderLevel: 20, unit: 'rolls', status: 'healthy' },
      { id: 'TX-306', name: 'Printed Cotton Dupattas', sku: 'DUP-PR', stock: 118, reorderLevel: 40, unit: 'pcs', status: 'healthy' },
    ],
    transactions: [
      { id: 'TXN-6201', customer: 'Nakshatra Boutique', item: 'Cotton Sarees (Bulk 20)', channel: 'Wholesale', date: '29 Dec 2026', amount: 38400, status: 'completed' },
      { id: 'TXN-6200', customer: 'Sneha Desai', item: 'Silk Dress Material Set', channel: 'Showroom', date: '28 Dec 2026', amount: 4950, status: 'completed' },
      { id: 'TXN-6199', customer: 'Kala Mandir Trends', item: 'Festive Kurta Rolls', channel: 'Wholesale', date: '28 Dec 2026', amount: 26800, status: 'pending' },
      { id: 'TXN-6198', customer: 'Harish Parekh', item: 'Linen Shirting (12m)', channel: 'Online', date: '27 Dec 2026', amount: 5600, status: 'completed' },
      { id: 'TXN-6197', customer: 'Pooja Trivedi', item: 'Embroidered Dupattas', channel: 'Showroom', date: '27 Dec 2026', amount: 3200, status: 'completed' },
      { id: 'TXN-6196', customer: 'Savera Garments', item: 'Sample Fabric Lot', channel: 'Wholesale', date: '26 Dec 2026', amount: 9400, status: 'refunded' },
    ],
    customers: [
      { id: 'TC-01', name: 'Nakshatra Boutique', segment: 'VIP', orders: 14, spend: 312000, lastVisit: 'Today' },
      { id: 'TC-02', name: 'Kala Mandir Trends', segment: 'VIP', orders: 11, spend: 248000, lastVisit: 'Yesterday' },
      { id: 'TC-03', name: 'Sneha Desai', segment: 'Regular', orders: 6, spend: 28400, lastVisit: 'Yesterday' },
      { id: 'TC-04', name: 'Harish Parekh', segment: 'Regular', orders: 5, spend: 22900, lastVisit: '2 days ago' },
      { id: 'TC-05', name: 'Classic Weaves Co.', segment: 'At-Risk', orders: 3, spend: 41000, lastVisit: '36 days ago' },
      { id: 'TC-06', name: 'Nidhi Creations', segment: 'New', orders: 1, spend: 14500, lastVisit: '4 days ago' },
    ],
    customerSegments: [
      { segment: 'VIP', count: 28 },
      { segment: 'Regular', count: 94 },
      { segment: 'New', count: 36 },
      { segment: 'At-Risk', count: 19 },
    ],
    forecast: [
      { period: 'Oct', actual: 998000, forecast: 970000 },
      { period: 'Nov', actual: 912000, forecast: 925000 },
      { period: 'Dec', actual: 945000, forecast: 938000 },
      { period: 'Jan', actual: null, forecast: 985000 },
      { period: 'Feb', actual: null, forecast: 1020000 },
      { period: 'Mar', actual: null, forecast: 1085000 },
    ],
    aiInsight: {
      headline: 'Wedding season demand lifts Silk & Zari orders by 19% (demo estimate).',
      summary:
        'Wholesale B2B boutiques drive over half of total revenue. Two critical inputs—Handloom Cotton Rolls and Zari Thread Spools—need replenishment before January bulk orders.',
      actions: [
        'Follow up on ₹26,800 pending invoice from Kala Mandir Trends.',
        'Lock in supplier pricing for Handloom Cotton Rolls before Q1 demand peaks.',
        'Offer tiered discounts on slow-moving Bed Linen sets to free working capital.',
      ],
    },
    expenseBreakdown: [
      { name: 'Mill & Fabric Lots', value: 472000 },
      { name: 'Dyeing & Finishing', value: 92000 },
      { name: 'Staff & Tailoring', value: 58000 },
      { name: 'Showroom & Freight', value: 40000 },
    ],
    notifications: [
      { id: 1, type: 'critical', title: 'Low Stock: Handloom Cotton Roll', detail: '5 rolls remaining vs 20-roll reorder point.' },
      { id: 2, type: 'warning', title: 'Pending B2B Invoice', detail: 'Kala Mandir Trends invoice ₹26,800 pending.' },
      { id: 3, type: 'info', title: 'Cotton Sarees Top Seller', detail: 'Generated ₹2.68L demo revenue this month.' },
    ],
  },

  Restaurant: {
    storeName: 'SpiceRoute Bistro & Kitchen (Demo)',
    location: 'Jaipur, Rajasthan',
    period: 'Last 30 Days',
    kpis: {
      revenue: { value: 612800, delta: '+14.1%', trend: 'up', note: 'vs last month' },
      expenses: { value: 428600, delta: '+7.5%', trend: 'down', note: 'food cost & payroll' },
      netProfit: { value: 184200, delta: '+19.8%', trend: 'up', note: '30.1% net margin' },
      orders: { value: 1684, delta: '+13.4%', trend: 'up', note: 'avg ticket ₹364' },
    },
    monthlyTrend: [
      { month: 'Jul', revenue: 498000, sales: 1380, expenses: 358000 },
      { month: 'Aug', revenue: 521000, sales: 1445, expenses: 372000 },
      { month: 'Sep', revenue: 546000, sales: 1510, expenses: 386000 },
      { month: 'Oct', revenue: 589000, sales: 1612, expenses: 414000 },
      { month: 'Nov', revenue: 594000, sales: 1630, expenses: 418000 },
      { month: 'Dec', revenue: 612800, sales: 1684, expenses: 428600 },
    ],
    productPerformance: [
      { name: 'Thali Combos', revenue: 148000, units: 520 },
      { name: 'Paneer Specials', revenue: 112500, units: 390 },
      { name: 'Biryani Bowls', revenue: 104200, units: 415 },
      { name: 'Tandoori Starters', revenue: 91600, units: 360 },
      { name: 'Beverages', revenue: 82500, units: 760 },
      { name: 'Desserts', revenue: 74000, units: 430 },
    ],
    channels: [
      { name: 'Dine-in', value: 49 },
      { name: 'Online Delivery', value: 36 },
      { name: 'Takeaway', value: 15 },
    ],
    inventoryAlerts: [
      { id: 'RS-401', name: 'Fresh Paneer Blocks', sku: 'PNR-KG', stock: 4, reorderLevel: 16, unit: 'kg', status: 'critical' },
      { id: 'RS-402', name: 'Commercial LPG Cylinders', sku: 'LPG-19', stock: 1, reorderLevel: 3, unit: 'cylinders', status: 'critical' },
      { id: 'RS-403', name: 'Takeaway Foil Containers', sku: 'CNT-50', stock: 90, reorderLevel: 250, unit: 'pcs', status: 'low' },
      { id: 'RS-404', name: 'Ghee (Pure Cow)', sku: 'GHE-5L', stock: 2, reorderLevel: 6, unit: 'tins', status: 'low' },
      { id: 'RS-405', name: 'Aged Biryani Rice', sku: 'BRY-25', stock: 48, reorderLevel: 20, unit: 'kg', status: 'healthy' },
      { id: 'RS-406', name: 'Cold Beverage Cans', sku: 'BEV-CN', stock: 180, reorderLevel: 80, unit: 'cans', status: 'healthy' },
    ],
    transactions: [
      { id: 'TXN-7312', customer: 'Table #06 (Family)', item: 'Royal Veg Thali (4) + Drinks', channel: 'Dine-in', date: '29 Dec 2026', amount: 2240, status: 'completed' },
      { id: 'TXN-7311', customer: 'Kabir Malhotra', item: 'Hyderabadi Biryani Bowl (2)', channel: 'Delivery', date: '29 Dec 2026', amount: 790, status: 'completed' },
      { id: 'TXN-7310', customer: 'Rhea Sengupta', item: 'Paneer Tikka & Naan Combo', channel: 'Takeaway', date: '28 Dec 2026', amount: 680, status: 'completed' },
      { id: 'TXN-7309', customer: 'Table #11 (Corporate)', item: 'Lunch Buffet (8 Guests)', channel: 'Dine-in', date: '28 Dec 2026', amount: 4600, status: 'pending' },
      { id: 'TXN-7308', customer: 'Aditya Jain', item: 'Family Starter Platter', channel: 'Delivery', date: '27 Dec 2026', amount: 1180, status: 'refunded' },
      { id: 'TXN-7307', customer: 'Simran Kaur', item: 'Dal Makhani & Roti Set', channel: 'Delivery', date: '27 Dec 2026', amount: 620, status: 'completed' },
    ],
    customers: [
      { id: 'RC-01', name: 'Table #11 Corporate', segment: 'VIP', orders: 12, spend: 51400, lastVisit: 'Yesterday' },
      { id: 'RC-02', name: 'Kabir Malhotra', segment: 'VIP', orders: 19, spend: 18600, lastVisit: 'Today' },
      { id: 'RC-03', name: 'Rhea Sengupta', segment: 'Regular', orders: 10, spend: 9400, lastVisit: 'Yesterday' },
      { id: 'RC-04', name: 'Simran Kaur', segment: 'Regular', orders: 8, spend: 6900, lastVisit: '2 days ago' },
      { id: 'RC-05', name: 'Deepak Sharma', segment: 'At-Risk', orders: 4, spend: 3900, lastVisit: '29 days ago' },
      { id: 'RC-06', name: 'Isha Tiwari', segment: 'New', orders: 2, spend: 1520, lastVisit: 'Today' },
    ],
    customerSegments: [
      { segment: 'VIP', count: 74 },
      { segment: 'Regular', count: 295 },
      { segment: 'New', count: 142 },
      { segment: 'At-Risk', count: 61 },
    ],
    forecast: [
      { period: 'Oct', actual: 589000, forecast: 575000 },
      { period: 'Nov', actual: 594000, forecast: 590000 },
      { period: 'Dec', actual: 612800, forecast: 608000 },
      { period: 'Jan', actual: null, forecast: 628000 },
      { period: 'Feb', actual: null, forecast: 641000 },
      { period: 'Mar', actual: null, forecast: 669000 },
    ],
    aiInsight: {
      headline: 'Online delivery commissions erode 5.4% margin — shift repeats to direct.',
      summary:
        'Demo metrics show peak dinner traffic from 7:30 PM–9:30 PM accounts for 52% of daily sales. LPG cylinders and Fresh Paneer require urgent replenishment today.',
      actions: [
        'Refill 2 backup commercial LPG cylinders before evening service.',
        'Include a 10% direct-order QR flyer inside every takeaway bag to improve net margin.',
        'Bundle slow-moving dessert items with Thali Combos during weekday lunches.',
      ],
    },
    expenseBreakdown: [
      { name: 'Food & Raw Material', value: 224000 },
      { name: 'Kitchen & Service Staff', value: 112000 },
      { name: 'Rent & LPG / Power', value: 58600 },
      { name: 'Aggregator Commissions', value: 34000 },
    ],
    notifications: [
      { id: 1, type: 'critical', title: 'Urgent: LPG Cylinder Reserve', detail: 'Only 1 spare cylinder in kitchen store.' },
      { id: 2, type: 'critical', title: 'Low Stock: Fresh Paneer', detail: '4 kg left against 16 kg requirement.' },
      { id: 3, type: 'warning', title: 'Delivery Packaging Low', detail: '90 foil containers remaining.' },
    ],
  },

  Manufacturing: {
    storeName: 'BharatPrecision Components (Demo)',
    location: 'Coimbatore, Tamil Nadu',
    period: 'Last 30 Days',
    kpis: {
      revenue: { value: 1840000, delta: '+10.3%', trend: 'up', note: 'vs last month' },
      expenses: { value: 1326000, delta: '+5.2%', trend: 'down', note: 'metals, power & labor' },
      netProfit: { value: 514000, delta: '+17.6%', trend: 'up', note: '27.9% net margin' },
      orders: { value: 126, delta: '+8.6%', trend: 'up', note: 'avg PO ₹14,603' },
    },
    monthlyTrend: [
      { month: 'Jul', revenue: 1520000, sales: 102, expenses: 1140000 },
      { month: 'Aug', revenue: 1595000, sales: 109, expenses: 1185000 },
      { month: 'Sep', revenue: 1680000, sales: 114, expenses: 1230000 },
      { month: 'Oct', revenue: 1742000, sales: 119, expenses: 1268000 },
      { month: 'Nov', revenue: 1790000, sales: 122, expenses: 1295000 },
      { month: 'Dec', revenue: 1840000, sales: 126, expenses: 1326000 },
    ],
    productPerformance: [
      { name: 'CNC Brass Valves', revenue: 492000, units: 820 },
      { name: 'Steel Brackets', revenue: 384000, units: 1650 },
      { name: 'Pump Impellers', revenue: 342000, units: 410 },
      { name: 'Threaded Bushings', revenue: 268000, units: 2400 },
      { name: 'Flange Rings', revenue: 204000, units: 680 },
      { name: 'Custom Fasteners', revenue: 150000, units: 5200 },
    ],
    channels: [
      { name: 'OEM Direct Contracts', value: 64 },
      { name: 'Industrial Distributors', value: 25 },
      { name: 'Export Inquiries', value: 11 },
    ],
    inventoryAlerts: [
      { id: 'MF-501', name: 'SS-304 Steel Rod (25mm)', sku: 'RAW-304', stock: 120, reorderLevel: 400, unit: 'kg', status: 'critical' },
      { id: 'MF-502', name: 'CNC Coolant Oil (Drum)', sku: 'OIL-CL', stock: 1, reorderLevel: 4, unit: 'drums', status: 'critical' },
      { id: 'MF-503', name: 'Carbide Cutting Inserts', sku: 'INS-CB', stock: 18, reorderLevel: 45, unit: 'packs', status: 'low' },
      { id: 'MF-504', name: 'Export Corrugated Crates', sku: 'CRT-EX', stock: 26, reorderLevel: 60, unit: 'crates', status: 'low' },
      { id: 'MF-505', name: 'Brass Billet Stock', sku: 'BRS-BL', stock: 680, reorderLevel: 350, unit: 'kg', status: 'healthy' },
      { id: 'MF-506', name: 'Anti-Rust Coating Spray', sku: 'ARC-01', stock: 54, reorderLevel: 25, unit: 'cans', status: 'healthy' },
    ],
    transactions: [
      { id: 'PO-9084', customer: 'Apex Pumps India Ltd.', item: 'Pump Impellers (Batch 120)', channel: 'OEM', date: '29 Dec 2026', amount: 142000, status: 'completed' },
      { id: 'PO-9083', customer: 'Southern Agro Tech', item: 'CNC Brass Valves (200)', channel: 'OEM', date: '28 Dec 2026', amount: 118500, status: 'pending' },
      { id: 'PO-9082', customer: 'Metro Hardware Corp', item: 'Steel Brackets (500)', channel: 'Distributor', date: '27 Dec 2026', amount: 86400, status: 'completed' },
      { id: 'PO-9081', customer: 'Deccan Motors Works', item: 'Threaded Bushings (800)', channel: 'OEM', date: '26 Dec 2026', amount: 94200, status: 'completed' },
      { id: 'PO-9080', customer: 'Kaveri Industrial Supply', item: 'Flange Rings (150)', channel: 'Distributor', date: '25 Dec 2026', amount: 46800, status: 'completed' },
      { id: 'PO-9079', customer: 'Prime Engg Tools', item: 'Custom Fastener Sample Lot', channel: 'Export', date: '24 Dec 2026', amount: 22000, status: 'refunded' },
    ],
    customers: [
      { id: 'MC-01', name: 'Apex Pumps India Ltd.', segment: 'VIP', orders: 18, spend: 682000, lastVisit: 'Today' },
      { id: 'MC-02', name: 'Southern Agro Tech', segment: 'VIP', orders: 14, spend: 514000, lastVisit: 'Yesterday' },
      { id: 'MC-03', name: 'Deccan Motors Works', segment: 'Regular', orders: 11, spend: 342000, lastVisit: '3 days ago' },
      { id: 'MC-04', name: 'Metro Hardware Corp', segment: 'Regular', orders: 9, spend: 248000, lastVisit: '2 days ago' },
      { id: 'MC-05', name: 'Omega Fittings', segment: 'At-Risk', orders: 3, spend: 84000, lastVisit: '42 days ago' },
      { id: 'MC-06', name: 'Vertex Fluid Systems', segment: 'New', orders: 2, spend: 62000, lastVisit: '5 days ago' },
    ],
    customerSegments: [
      { segment: 'VIP', count: 16 },
      { segment: 'Regular', count: 48 },
      { segment: 'New', count: 14 },
      { segment: 'At-Risk', count: 9 },
    ],
    forecast: [
      { period: 'Oct', actual: 1742000, forecast: 1710000 },
      { period: 'Nov', actual: 1790000, forecast: 1775000 },
      { period: 'Dec', actual: 1840000, forecast: 1825000 },
      { period: 'Jan', actual: null, forecast: 1910000 },
      { period: 'Feb', actual: null, forecast: 1975000 },
      { period: 'Mar', actual: null, forecast: 2060000 },
    ],
    aiInsight: {
      headline: 'Low SS-304 steel rod stock could delay 3 January OEM dispatches.',
      summary:
        'Demo production analytics indicate CNC Brass Valves carry the strongest margin (34%). Raw steel stock and coolant oil are below safe buffer for planned 2-shift runs.',
      actions: [
        'Approve PO for 500 kg SS-304 Steel Rod (25mm) and 3 coolant oil drums.',
        'Send payment reminder for ₹1,18,500 pending order from Southern Agro Tech.',
        'Shift 10% CNC capacity toward high-margin Brass Valves during peak weeks.',
      ],
    },
    expenseBreakdown: [
      { name: 'Raw Metals & Alloy', value: 786000 },
      { name: 'Machine Labor', value: 268000 },
      { name: 'Industrial Power', value: 164000 },
      { name: 'Tooling & Logistics', value: 108000 },
    ],
    notifications: [
      { id: 1, type: 'critical', title: 'Raw Material Low: SS-304 Rod', detail: '120 kg remaining against 400 kg safety level.' },
      { id: 2, type: 'critical', title: 'CNC Coolant Reserve Low', detail: '1 drum left — risk of machine downtime.' },
      { id: 3, type: 'info', title: 'Q4 Forecast On Track', detail: 'Projected ₹20.6L monthly run-rate by March (demo).' },
    ],
  },
};

export const DEMO_REPORTS = [
  { id: 'RPT-01', name: 'Monthly Profit & Loss Statement', period: 'December 2026', format: 'PDF / CSV', status: 'Ready' },
  { id: 'RPT-02', name: 'GST Input/Output Summary (Demo)', period: 'Q4 2026', format: 'Excel / CSV', status: 'Ready' },
  { id: 'RPT-03', name: 'Expense Category Breakdown', period: 'Last 6 Months', format: 'PDF', status: 'Ready' },
  { id: 'RPT-04', name: 'Supplier Payables Aging Sheet', period: 'Current Month', format: 'CSV', status: 'Ready' },
];

