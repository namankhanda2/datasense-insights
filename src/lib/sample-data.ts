export type DataSource = { kind: 'sample'; label: string } | { kind: 'api'; label: string; retrievedAt: string };
export const sampleSource: DataSource = { kind: 'sample', label: 'Sample sales dataset' };
export const monthlySales = [
  { month: 'Jan', revenue: 72000, profit: 18000, orders: 980 },
  { month: 'Feb', revenue: 65000, profit: 16250, orders: 910 },
  { month: 'Mar', revenue: 87000, profit: 22620, orders: 1150 },
  { month: 'Apr', revenue: 78000, profit: 20280, orders: 1060 },
  { month: 'May', revenue: 104000, profit: 27040, orders: 1380 },
  { month: 'Jun', revenue: 95000, profit: 24700, orders: 1260 },
  { month: 'Jul', revenue: 113000, profit: 29380, orders: 1430 },
  { month: 'Aug', revenue: 105000, profit: 27300, orders: 1340 },
  { month: 'Sep', revenue: 126000, profit: 32760, orders: 1510 },
  { month: 'Oct', revenue: 118000, profit: 30680, orders: 1460 },
  { month: 'Nov', revenue: 139000, profit: 36140, orders: 1710 },
  { month: 'Dec', revenue: 146500, profit: 37850, orders: 1850 },
];
export const categories = [
  { category: 'Electronics', revenue: 482500, profit: 125450, orders: 4320, share: '38.6%' },
  { category: 'Clothing', revenue: 312000, profit: 81120, orders: 4180, share: '25.0%' },
  { category: 'Home & Living', revenue: 245000, profit: 63700, orders: 3120, share: '19.6%' },
  { category: 'Sports', revenue: 135000, profit: 35100, orders: 2410, share: '10.8%' },
  { category: 'Books', revenue: 74000, profit: 17630, orders: 2010, share: '5.9%' },
];
export type ResultRow = Record<string, string | number>;
export type ResultColumn = { key: string; label: string; format?: 'currency' | 'number' };
export type SampleQuery = { id: string; question: string; title: string; sql: string; columns: ResultColumn[]; rows: ResultRow[]; source?: 'api' };
const revenueColumn: ResultColumn = { key: 'revenue', label: 'Revenue', format: 'currency' };
export const sampleQueries: [SampleQuery, SampleQuery, SampleQuery, SampleQuery] = [
  { id: 'categories', question: 'Which product category generated the highest revenue?', title: 'Revenue by product category', sql: `SELECT\n  category,\n  SUM(revenue) AS revenue,\n  SUM(profit) AS profit,\n  SUM(orders) AS orders\nFROM sales\nGROUP BY category\nORDER BY revenue DESC;`, columns: [{ key: 'category', label: 'Product category' }, revenueColumn, { key: 'profit', label: 'Profit', format: 'currency' }, { key: 'orders', label: 'Orders', format: 'number' }, { key: 'share', label: 'Revenue share' }], rows: categories },
  { id: 'monthly', question: 'Show monthly sales trends.', title: 'Monthly sales trends', sql: `SELECT\n  DATE_TRUNC('month', order_date) AS month,\n  SUM(revenue) AS revenue,\n  SUM(profit) AS profit,\n  SUM(orders) AS orders\nFROM sales\nGROUP BY month\nORDER BY month;`, columns: [{ key: 'month', label: 'Month' }, revenueColumn, { key: 'profit', label: 'Profit', format: 'currency' }, { key: 'orders', label: 'Orders', format: 'number' }], rows: monthlySales },
  { id: 'products', question: 'Which are the top five products by revenue?', title: 'Top 5 products by revenue', sql: `SELECT\n  product_name,\n  category,\n  SUM(revenue) AS revenue,\n  SUM(orders) AS orders\nFROM sales\nGROUP BY product_name, category\nORDER BY revenue DESC\nLIMIT 5;`, columns: [{ key: 'product_name', label: 'Product' }, { key: 'category', label: 'Category' }, revenueColumn, { key: 'orders', label: 'Orders', format: 'number' }], rows: [{ product_name: 'Wireless Pro Headphones', category: 'Electronics', revenue: 124800, orders: 624 }, { product_name: 'Ultra HD Monitor', category: 'Electronics', revenue: 98300, orders: 281 }, { product_name: 'Everyday Cotton Hoodie', category: 'Clothing', revenue: 78600, orders: 1310 }, { product_name: 'Ergonomic Office Chair', category: 'Home & Living', revenue: 72400, orders: 362 }, { product_name: 'Smart Fitness Watch', category: 'Electronics', revenue: 65800, orders: 470 }] },
  { id: 'regions', question: 'Compare sales across regions.', title: 'Sales across regions', sql: `SELECT\n  region,\n  SUM(revenue) AS revenue,\n  SUM(profit) AS profit,\n  SUM(orders) AS orders\nFROM sales\nGROUP BY region\nORDER BY revenue DESC;`, columns: [{ key: 'region', label: 'Region' }, revenueColumn, { key: 'profit', label: 'Profit', format: 'currency' }, { key: 'orders', label: 'Orders', format: 'number' }], rows: [{ region: 'North America', revenue: 524370, profit: 136336, orders: 6740 }, { region: 'Europe', revenue: 374550, profit: 97383, orders: 4890 }, { region: 'Asia Pacific', revenue: 249700, profit: 64922, orders: 3140 }, { region: 'Latin America', revenue: 99880, profit: 24359, orders: 1270 }] },
];
export const currency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
export const number = (value: number) => new Intl.NumberFormat('en-US').format(value);
export function downloadCsv(query: SampleQuery) {
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const content = [query.columns.map(c => escape(c.label)).join(','), ...query.rows.map(row => query.columns.map(c => escape(row[c.key] ?? '')).join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a'); a.href = url; a.download = `datasense-sample-${query.id}.csv`; a.click(); URL.revokeObjectURL(url);
}