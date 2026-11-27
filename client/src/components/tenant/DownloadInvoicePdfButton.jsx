import { useState } from 'react';
import { buildInvoicePdf } from '../../utils/invoicePdf';

const DownloadInvoicePdfButton = ({ invoice, tenantName }) => {
  const [state, setState] = useState({ busy: false, error: '' });

  const handleClick = async () => {
    if (state.busy) return; // chặn bấm đúp
    setState({ busy: true, error: '' });
    try {
      await buildInvoicePdf(invoice, { tenantName });
      setState({ busy: false, error: '' });
    } catch (error) {
      console.error('Invoice PDF failed:', error);
      setState({ busy: false, error: 'Không tạo được file PDF. Vui lòng thử lại.' });
    }
  };

  return (
    <div className="invoice-pdf">
      <button type="button" onClick={handleClick} disabled={state.busy}>
        {state.busy ? 'Đang tạo PDF...' : 'Tải hóa đơn PDF'}
      </button>
      {state.error && (
        <p className="tenant-form__error" role="alert">
          {state.error}
        </p>
      )}
    </div>
  );
};

export default DownloadInvoicePdfButton;