export const toYMD = (date = new Date()) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatINR = value => {
  const num = Number(value || 0);
  return `₹${num.toLocaleString('en-IN', {maximumFractionDigits: 2})}`;
};

export const monthLabel = monthIndex => {
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return labels[monthIndex];
};

export const isLastDayOfMonth = date => {
  const d = new Date(date);
  const next = new Date(d);
  next.setDate(d.getDate() + 1);
  return next.getDate() === 1;
};

export const isFinancialYearEnd = date => {
  const d = new Date(date);
  return d.getMonth() === 2 && d.getDate() === 31;
};

export const nowAfter2200 = date => {
  const d = new Date(date);
  return d.getHours() >= 22;
};


