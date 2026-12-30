// src/utils/periodRange.js
// Convert the AdminFilterBar period value to { from, to } ISO dates
export function periodToRange(period) {
  const now = new Date();
  const to = now.toISOString();
  const d = new Date(now);

  switch (String(period || '30d').toLowerCase()) {
    case 'today':
      d.setHours(0, 0, 0, 0);
      return { from: d.toISOString(), to };
    case '7d':
      d.setDate(d.getDate() - 7);
      return { from: d.toISOString(), to };
    case '30d':
      d.setDate(d.getDate() - 30);
      return { from: d.toISOString(), to };
    case 'mtd':
      d.setDate(1); d.setHours(0, 0, 0, 0);
      return { from: d.toISOString(), to };
    case 'qtd': {
      const q = Math.floor(now.getMonth() / 3);
      d.setMonth(q * 3, 1); d.setHours(0, 0, 0, 0);
      return { from: d.toISOString(), to };
    }
    case 'fy': {
      const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
      d.setFullYear(fy, 3, 1); d.setHours(0, 0, 0, 0);
      return { from: d.toISOString(), to };
    }
    default:
      d.setDate(d.getDate() - 30);
      return { from: d.toISOString(), to };
  }
}

// Map AdminFilterBar period → reports endpoint range value
export function periodToReportRange(period) {
  switch (String(period || '30d').toLowerCase()) {
    case 'today':
    case '7d': return '7d';
    case '30d':
    case 'mtd': return '30d';
    case 'qtd':
    case 'fy': return '90d';
    default: return '30d';
  }
}