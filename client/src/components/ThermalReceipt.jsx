import React, { useState, useEffect } from 'react';

export default function ThermalReceipt({ invoice }) {
  const store = invoice?.store || {};
  const defaultWidth = [40, 57, 80].includes(Number(store.thermal_width))
    ? Number(store.thermal_width)
    : 40;
  const [paperWidth, setPaperWidth] = useState(defaultWidth);

  useEffect(() => {
    setPaperWidth(defaultWidth);
  }, [defaultWidth, invoice?.id]);

  if (!invoice) return null;

  const items = invoice.items || [];
  const isCompact40 = paperWidth <= 45;
  const widthClass = paperWidth === 40 ? 'thermal-40' : paperWidth === 57 ? 'thermal-57' : 'thermal-80';
  const paymentLabel =
    invoice.payment_method === 'cash'
      ? 'نقدي'
      : invoice.payment_method === 'card'
      ? 'فيزا'
      : invoice.payment_method === 'split'
      ? 'مقسم'
      : invoice.payment_method === 'credit'
      ? 'آجل'
      : 'محفظة';

  return (
    <div>
      {/* Dynamic @page print rule matching the selected thermal roll width */}
      <style>{`
        @media print {
          @page {
            size: ${paperWidth}mm auto;
            margin: 0;
          }
          .printable-area {
            width: ${paperWidth}mm !important;
            max-width: ${paperWidth}mm !important;
          }
        }
      `}</style>

      {/* Quick Paper Width Selector (hidden during print) */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {[40, 57, 80].map((w) => (
          <button
            key={w}
            type="button"
            className={`btn ${paperWidth === w ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
            onClick={() => setPaperWidth(w)}
          >
            {w}mm{w === defaultWidth ? ' (الافتراضي)' : ''}
          </button>
        ))}
      </div>

      {/* Printable Area */}
      <div className={`printable-area thermal-receipt-preview ${widthClass}`} id="thermal-invoice-printable">
        {/* Header */}
        <div className="receipt-header">
          <div className="receipt-title">{store.store_name || 'PS LOUNGE GAMING CENTER'}</div>
          <div className="receipt-meta-text">{store.address || 'القاهرة - مصر'}</div>
          <div className="receipt-meta-text">هاتف: {store.phone || '01000000000'}</div>
          {store.tax_number && <div className="receipt-meta-sub">الرقم الضريبي: {store.tax_number}</div>}
        </div>

        {/* Invoice Meta */}
        <div className="receipt-meta-block">
          <div className="receipt-row">
            <span>رقم الفاتورة:</span>
            <span style={{ fontWeight: 'bold' }}>{invoice.invoice_number}</span>
          </div>
          <div className="receipt-row">
            <span>التاريخ:</span>
            <span>{invoice.created_at?.slice(0, 16)}</span>
          </div>
          <div className="receipt-row">
            <span>الكاشير:</span>
            <span>{invoice.cashier_name || 'الكاشير'}</span>
          </div>
          <div className="receipt-row">
            <span>العميل:</span>
            <span>{invoice.customer_name || 'زائر عادي'}</span>
          </div>
          {invoice.device_name && (
            <div className="receipt-row">
              <span>الجهاز:</span>
              <span style={{ fontWeight: 'bold' }}>
                {invoice.device_name}
                {!isCompact40 && invoice.room_name ? ` (${invoice.room_name})` : ''}
              </span>
            </div>
          )}
          {invoice.session_duration && (
            <div className="receipt-row">
              <span>المدة ({invoice.session_type === 'multi' ? 'مالتي' : 'سينجل'}):</span>
              <span>{invoice.session_duration}</span>
            </div>
          )}
        </div>

        <div className="receipt-divider" />

        {/* Items Table */}
        <div style={{ marginBottom: isCompact40 ? '4px' : '8px' }}>
          {isCompact40 ? (
            <>
              <div className="receipt-row bold" style={{ borderBottom: '1px solid #000', paddingBottom: '2px', fontSize: '9.5px' }}>
                <span>البند</span>
                <span>الإجمالي</span>
              </div>
              {items.map((itm, i) => (
                <div key={itm.id || i} style={{ borderBottom: '1px dotted #999', padding: '2px 0' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '9.5px', wordBreak: 'break-word' }}>
                    {itm.item_name}
                  </div>
                  <div className="receipt-row" style={{ fontSize: '9px', marginBottom: 0 }}>
                    <span>{itm.quantity} × {itm.unit_price}</span>
                    <span style={{ fontWeight: 'bold' }}>{itm.total_price} ج.م</span>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              <div className="receipt-row bold" style={{ borderBottom: '1px solid #000', paddingBottom: '3px' }}>
                <span style={{ width: '45%' }}>البند</span>
                <span style={{ width: '15%', textAlign: 'center' }}>الكمية</span>
                <span style={{ width: '20%', textAlign: 'left' }}>السعر</span>
                <span style={{ width: '20%', textAlign: 'left' }}>الإجمالي</span>
              </div>

              {items.map((itm, i) => (
                <div key={itm.id || i} className="receipt-row receipt-item-row" style={{ marginTop: '3px' }}>
                  <span style={{ width: '45%' }}>{itm.item_name}</span>
                  <span style={{ width: '15%', textAlign: 'center' }}>{itm.quantity}</span>
                  <span style={{ width: '20%', textAlign: 'left' }}>{itm.unit_price}</span>
                  <span style={{ width: '20%', textAlign: 'left', fontWeight: 'bold' }}>{itm.total_price}</span>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="receipt-divider" />

        {/* Totals Breakdown */}
        <div className="receipt-totals-block">
          {invoice.gaming_subtotal > 0 && (
            <div className="receipt-row">
              <span>حساب اللعب:</span>
              <span>{invoice.gaming_subtotal} ج.م</span>
            </div>
          )}
          {invoice.products_subtotal > 0 && (
            <div className="receipt-row">
              <span>{isCompact40 ? 'الكافيه:' : 'حساب الكافيه والطلبات:'}</span>
              <span>{invoice.products_subtotal} ج.م</span>
            </div>
          )}
          {invoice.discount_amount > 0 && (
            <div className="receipt-row" style={{ color: '#d97706' }}>
              <span>الخصم{!isCompact40 ? ` (${invoice.discount_reason || 'خصم'})` : ''}:</span>
              <span>-{invoice.discount_amount} ج.م</span>
            </div>
          )}

          <div className="receipt-double-divider" />

          <div className="receipt-row bold receipt-grand-total">
            <span>{isCompact40 ? 'الإجمالي:' : 'المبلغ الإجمالي:'}</span>
            <span>{invoice.grand_total} ج.م</span>
          </div>

          <div className="receipt-row">
            <span>المدفوع ({paymentLabel}):</span>
            <span>{invoice.paid_amount} ج.م</span>
          </div>

          {invoice.change_amount > 0 && (
            <div className="receipt-row bold">
              <span>الباقي:</span>
              <span>{invoice.change_amount} ج.م</span>
            </div>
          )}

          {invoice.remaining_amount > 0 && (
            <div className="receipt-row bold" style={{ color: '#dc2626' }}>
              <span>المتبقي آجل:</span>
              <span>{invoice.remaining_amount} ج.م</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="receipt-footer">
          <div>{store.invoice_footer_msg || 'شكراً لزيارتكم ونتشرف بحضوركم دائماً!'}</div>
          <div style={{ marginTop: '3px', color: '#666' }}>Powered by PS Lounge Manager</div>
        </div>
      </div>
    </div>
  );
}
