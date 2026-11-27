const MOCK_INVOICES = [
  {
    _id: '000000000000000000000001', month: 10, year: 2026, status: 'paid',
    roomNumber: '101', roomRent: 2500000, serviceFee: 100000, totalAmount: 3150000,
    electricity: { oldReading: 120, newReading: 160, unitPrice: 3500, amount: 140000 },
    water: { oldReading: 30, newReading: 38, unitPrice: 15000, amount: 120000 },
    createdAt: '2026-10-31T10:00:00.000Z', paidAt: '2026-11-03T09:00:00.000Z',
  },
  {
    _id: '000000000000000000000002', month: 11, year: 2026, status: 'unpaid',
    roomNumber: '101', roomRent: 2500000, serviceFee: 100000, totalAmount: 3010000,
    electricity: { oldReading: 160, newReading: 190, unitPrice: 3500, amount: 105000 },
    water: { oldReading: 38, newReading: 45, unitPrice: 15000, amount: 105000 },
    createdAt: '2026-11-30T10:00:00.000Z',
  },
];

const PAGE_SIZE_DEFAULT = 10;

export const mockInvoiceList = ({ status, page = 1, limit = PAGE_SIZE_DEFAULT } = {}) => {
  const filtered = MOCK_INVOICES.filter((item) => !status || item.status === status);
  const start = (page - 1) * limit;
  return {
    success: true,
    data: filtered.slice(start, start + limit),
    meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
  };
};

export const mockInvoiceById = (id) => {
  const found = MOCK_INVOICES.find((item) => item._id === id);
  if (!found) {
    const error = new Error('Not found');
    error.response = { status: 404, data: { message: 'Không tìm thấy hóa đơn' } };
    throw error;
  }
  return { success: true, data: found };
};