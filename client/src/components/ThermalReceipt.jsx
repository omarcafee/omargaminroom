import React, { useState, useEffect } from 'react';
import PrintPortal from './PrintPortal';
import { formatCashierDisplayName } from '../utils/formatters';

function formatGamingItemLabel(itemName) {
  if (!itemName) return { title: 'وقت لعب', duration: null };
  const match = String(itemName).match(/^وقت لعب\s*\(([^-]+?)\s*-\s*([^)]+)\)\s*$/);
  if (match) {
    const rawType = match[1].trim().toLowerCase();
    const duration = match[2].trim();
    const typeAr = rawType.includes('multi') ? 'مالتي' : rawType.includes('single') ? 'سينجل' : match[1].trim();
    return { title: `وقت لعب (${typeAr})`, duration };
  }
  return { title: itemName, duration: null };
}

export default function ThermalReceipt({ invoice }) {
  const store = invoice?.store || {};
  const defaultWidth = [40, 57, 80].includes(Number(store.thermal_width))
    ? Number(store.thermal_width)
    : 80;
  const [paperWidth, setPaperWidth] = useState(defaultWidth);

  useEffect(() => {
    setPaperWidth(defaultWidth);
  }, [defaultWidth, invoice?.id]);

  if (!invoice) return null;

  const items = invoice.items || [];
  const rawGamingItems = items.filter((itm) => itm.item_type === 'gaming');
  const productItems = items.filter((itm) => itm.item_type !== 'gaming');
  const gamingItems =
    rawGamingItems.length > 0
      ? rawGamingItems
      : Number(invoice.gaming_subtotal) > 0
      ? [
          {
            id: 'gaming-summary',
            item_name: invoice.session_type === 'multi' ? 'وقت لعب (مالتي)' : 'وقت لعب (سينجل)',
            unit_price: invoice.hourly_rate ?? '-',
            total_price: invoice.gaming_subtotal,
          },
        ]
      : [];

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

  const receiptBody = (
    <div className={`printable-area thermal-receipt-preview ${widthClass}`} id="thermal-invoice-printable">
      {/* Header */}
      <div className="receipt-header">
        <div className="receipt-title">{store.store_name || 'المستشفي'}</div>
        <div className="receipt-meta-text">{store.address || '٥ شارع عيد بحيري - م.البكاري'}</div>
        <div className="receipt-meta-text">هاتف: {store.phone || '01009768354'}</div>
        {store.tax_number && <div className="receipt-meta-sub">الرقم الضريبي: {store.tax_number}</div>}
      </div>

      {/* Invoice Meta */}
      <div className="receipt-meta-block">
        <div className="receipt-row">
          <span>رقم الفاتورة:</span>
          <span style={{ fontWeight: 'bold' }} dir="ltr">{invoice.invoice_number}</span>
        </div>
        <div className="receipt-row">
          <span>التاريخ:</span>
          <span dir="ltr">{invoice.created_at?.slice(0, 16)}</span>
        </div>
        <div className="receipt-row">
          <span>الكاشير:</span>
          <span>{formatCashierDisplayName(invoice.cashier_name)}</span>
        </div>
        <div className="receipt-row">
          <span>العميل:</span>
          <span>{invoice.customer_name || 'زائر عادي'}</span>
        </div>
        {invoice.device_name && (
          <div className="receipt-row">
            <span>الجهاز:</span>
            <span style={{ fontWeight: 'bold' }}>{invoice.device_name}</span>
          </div>
        )}
        {invoice.session_duration && (
          <div className="receipt-row">
            <span>المدة ({invoice.session_type === 'multi' ? 'مالتي' : 'سينجل'}):</span>
            <span dir="ltr">{invoice.session_duration}</span>
          </div>
        )}
      </div>

      <div className="receipt-divider" />

      {/* Table 1: Gaming */}
      {gamingItems.length > 0 && (
        <div className="receipt-section-block" style={{ marginBottom: isCompact40 ? '4px' : '8px' }}>
          <div className="receipt-section-title">حساب اللعب</div>
          {isCompact40 ? (
            <>
              <div className="receipt-row bold" style={{ borderBottom: '1px solid #000', paddingBottom: '2px', fontSize: '9.5px' }}>
                <span>البند</span>
                <span>الحساب</span>
              </div>
              {gamingItems.map((itm, i) => {
                const { title, duration } = formatGamingItemLabel(itm.item_name);
                return (
                  <div key={itm.id || i} style={{ borderBottom: '1px dotted #999', padding: '2px 0' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '9.5px' }}>
                      {title}
                      {duration && <span dir="ltr"> ({duration})</span>}
                    </div>
                    <div className="receipt-row" style={{ fontSize: '9px', marginBottom: 0 }}>
                      <span>سعر الساعة: {itm.unit_price}</span>
                      <span style={{ fontWeight: 'bold' }}>{itm.total_price} ج.م</span>
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <table className="receipt-table">
              <thead>
                <tr>
                  <th className="receipt-name-col">البند</th>
                  <th className="receipt-num-col">سعر الساعة</th>
                  <th className="receipt-total-col">الحساب</th>
                </tr>
              </thead>
              <tbody>
                {gamingItems.map((itm, i) => {
                  const { title, duration } = formatGamingItemLabel(itm.item_name);
                  return (
                    <tr key={itm.id || i}>
                      <td className="receipt-name-col">
                        <div>{title}</div>
                        {duration && <span className="receipt-sub-duration" dir="ltr">{duration}</span>}
                      </td>
                      <td className="receipt-num-col" dir="ltr">{itm.unit_price}</td>
                      <td className="receipt-total-col" dir="ltr">{itm.total_price}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Table 2: Drinks & Products */}
      {productItems.length > 0 && (
        <div className="receipt-section-block" style={{ marginBottom: isCompact40 ? '4px' : '8px' }}>
          <div className="receipt-section-title">المشروبات</div>
          {isCompact40 ? (
            <>
              <div className="receipt-row bold" style={{ borderBottom: '1px solid #000', paddingBottom: '2px', fontSize: '9.5px' }}>
                <span>البند</span>
                <span>الإجمالي</span>
              </div>
              {productItems.map((itm, i) => (
                <div key={itm.id || i} style={{ borderBottom: '1px dotted #999', padding: '2px 0' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '9.5px' }}>
                    {itm.item_name}
                  </div>
                  <div className="receipt-row" style={{ fontSize: '9px', marginBottom: 0 }}>
                    <span dir="ltr">{itm.quantity} × {itm.unit_price}</span>
                    <span style={{ fontWeight: 'bold' }}>{itm.total_price} ج.م</span>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <table className="receipt-table">
              <thead>
                <tr>
                  <th className="receipt-name-col">البند</th>
                  <th className="receipt-num-col">الكمية</th>
                  <th className="receipt-num-col">السعر</th>
                  <th className="receipt-total-col">الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {productItems.map((itm, i) => (
                  <tr key={itm.id || i}>
                    <td className="receipt-name-col">{itm.item_name}</td>
                    <td className="receipt-num-col" dir="ltr">{itm.quantity}</td>
                    <td className="receipt-num-col" dir="ltr">{itm.unit_price}</td>
                    <td className="receipt-total-col" dir="ltr">{itm.total_price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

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
            <span>{isCompact40 ? 'المشروبات:' : 'حساب المشروبات والطلبات:'}</span>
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
        <div>{store.invoice_footer_msg || 'شكرا لزيارتكم المستشفي بلايستيشن كافيه'}</div>
        <div className="receipt-brand">Powered by ZoTech</div>
        <div className="receipt-brand" dir="ltr">instagram : zo__tech</div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Quick Paper Width Selector (hidden during print) */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {[80, 57, 40].map((w) => (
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

      {/* On-screen preview inside modal */}
      {receiptBody}

      {/* Isolated body-level portal used exclusively for window.print() */}
      <PrintPortal paperWidth={paperWidth}>
        {receiptBody}
      </PrintPortal>
    </div>
  );
}
