import { CheckCircle2, Eye, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BookingConfirmation, SeatData, ShowDate } from '../types/booking';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  show: ShowDate;
  defaultBuyerName?: string;
  selectedSeats: SeatData[];
  onRemoveSeat: (seatId: string) => void;
  onPreviewSeat: (seat: SeatData) => void;
  onConfirmBooking: (conf: BookingConfirmation) => void;
  confirmation: BookingConfirmation | null;
  onDoneAfterConfirm: () => void;
}

export function CheckoutModal({
  open,
  onClose,
  show,
  defaultBuyerName,
  selectedSeats,
  onRemoveSeat,
  onPreviewSeat,
  onConfirmBooking,
  confirmation,
  onDoneAfterConfirm,
}: CheckoutModalProps) {
  const [name, setName] = useState(defaultBuyerName || 'Guest');
  const [email, setEmail] = useState(
    defaultBuyerName && defaultBuyerName !== 'Guest'
      ? `${defaultBuyerName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'guest'}@example.com`
      : 'guest@example.com'
  );
  const [promo, setPromo] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [promoNote, setPromoNote] = useState('');

  const subtotal = useMemo(
    () => selectedSeats.reduce((s, seat) => s + seat.price, 0),
    [selectedSeats]
  );
  const serviceFee = useMemo(() => selectedSeats.length * 30, [selectedSeats.length]);
  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal + serviceFee - discount);

  // Deterministic pseudo-QR matrix for digital M-ticket
  const qrCells = useMemo(() => {
    const seedStr = confirmation?.orderId || 'PRIYANMOVIES';
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const cells: boolean[] = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const isCorner = (r < 2 && c < 2) || (r < 2 && c > 6) || (r > 6 && c < 2);
        if (isCorner) {
          cells.push(true);
        } else {
          h = Math.imul(h ^ (r * 31 + c * 17), 16777619);
          cells.push((h & 1) === 1);
        }
      }
    }
    return cells;
  }, [confirmation?.orderId]);

  if (!open) return null;

  const handleApplyPromo = () => {
    if (promo.trim().toUpperCase() === 'FIRSTSHOW10') {
      setDiscountApplied(true);
      setPromoNote('10% first-show discount applied!');
    } else {
      setDiscountApplied(false);
      setPromoNote('Try code FIRSTSHOW10 for 10% off.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSeats.length === 0) return;
    const prefix = show.city.slice(0, 3).toUpperCase();
    const orderId = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
    onConfirmBooking({
      orderId,
      show,
      seats: [...selectedSeats],
      buyerName: name.trim() || 'Guest',
      buyerEmail: email.trim() || 'guest@example.com',
      total,
      timestamp: new Date().toLocaleString('en-IN'),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">
            {confirmation ? 'M-Ticket Confirmed' : 'Your Tickets'}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={confirmation ? onDoneAfterConfirm : onClose}
          >
            <X size={15} />
          </button>
        </div>

        <div className="modal-body">
          {confirmation ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#4ade80' }}>
                <CheckCircle2 size={20} />
                <span style={{ fontSize: 13.5, fontWeight: 500 }}>
                  M-Tickets sent to {confirmation.buyerEmail}
                </span>
              </div>

              <div className="ticket-pass">
                <div className="ticket-pass-head">
                  <div>
                    <div className="ticket-brand">
                      {confirmation.show.venue.toUpperCase()} · {confirmation.show.city.toUpperCase()}
                    </div>
                    <div className="ticket-event">{confirmation.show.eventTitle}</div>
                    <div style={{ fontSize: 12, color: 'rgba(220,224,236,0.72)', marginTop: 2 }}>
                      {confirmation.show.area} · {confirmation.show.date} · {confirmation.show.time}
                    </div>
                  </div>
                  <div className="qr-grid" aria-label="Digital ticket QR code">
                    {qrCells.map((dark, i) => (
                      <div key={i} className={dark ? 'qr-cell-dark' : undefined} />
                    ))}
                  </div>
                </div>

                <div className="ticket-divider" />

                <div className="ticket-meta-grid">
                  <div>
                    <div className="ticket-meta-label">Booking ID</div>
                    <div className="ticket-meta-val">{confirmation.orderId}</div>
                  </div>
                  <div>
                    <div className="ticket-meta-label">Guest</div>
                    <div className="ticket-meta-val">{confirmation.buyerName}</div>
                  </div>
                  <div>
                    <div className="ticket-meta-label">Total Paid</div>
                    <div className="ticket-meta-val" style={{ color: '#ffbd69' }}>
                      ₹{confirmation.total}
                    </div>
                  </div>
                </div>

                <div className="ticket-divider" />

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {confirmation.seats.map((s) => (
                    <span
                      key={s.id}
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        padding: '4px 9px',
                        borderRadius: 6,
                        background: 'rgba(255,189,105,0.16)',
                        color: '#ffbd69',
                        border: '1px solid rgba(255,189,105,0.28)',
                      }}
                    >
                      {s.sectionName} · {s.rowLabel}-{s.seatNumber}
                    </span>
                  ))}
                </div>
              </div>

              <button type="button" className="submit-btn" onClick={onDoneAfterConfirm}>
                Back to Theater
              </button>
            </>
          ) : selectedSeats.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '26px 10px', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: 14, marginBottom: 6, color: 'var(--text-primary)' }}>
                No seats selected yet
              </p>
              <p style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                Click any seating block in the 558-seat 3D auditorium to zoom in, pick your preferred seats, and preview the exact screen sightline.
              </p>
              <button
                type="button"
                className="bar-btn primary"
                style={{ marginTop: 18 }}
                onClick={onClose}
              >
                Explore 3D Theater
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div>
                <div className="drawer-section-label">
                  {show.venue}, {show.area} · {show.city} · {show.time}
                </div>
                <div className="seat-cart-list">
                  {selectedSeats.map((s) => (
                    <div key={s.id} className="seat-cart-item">
                      <div className="seat-cart-meta">
                        <span className="seat-cart-name">{s.sectionName}</span>
                        <span className="seat-cart-sub">
                          Row {s.rowLabel} · Seat {s.seatNumber} · View {s.viewScore}%
                        </span>
                      </div>
                      <div className="seat-cart-right">
                        <span className="price-tag">₹{s.price}</span>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Preview 3D view from seat"
                          onClick={() => {
                            onClose();
                            onPreviewSeat(s);
                          }}
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Remove seat"
                          onClick={() => onRemoveSeat(s.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="drawer-section-label">Promo Code</div>
                <div className="promo-row">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Try FIRSTSHOW10"
                    value={promo}
                    onChange={(e) => setPromo(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button type="button" className="bar-btn" onClick={handleApplyPromo}>
                    Apply
                  </button>
                </div>
                {promoNote && (
                  <div
                    style={{
                      fontSize: 11,
                      color: discountApplied ? '#4ade80' : 'var(--text-muted)',
                      marginTop: 4,
                    }}
                  >
                    {promoNote}
                  </div>
                )}
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="buyer-name">Full Name</label>
                  <input
                    id="buyer-name"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="buyer-email">Email for M-Ticket</label>
                  <input
                    id="buyer-email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="summary-box">
                <div className="summary-line">
                  <span>Tickets ({selectedSeats.length})</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="summary-line">
                  <span>Convenience & GST fees (₹30/seat)</span>
                  <span>₹{serviceFee}</span>
                </div>
                {discount > 0 && (
                  <div className="summary-line" style={{ color: '#4ade80' }}>
                    <span>Promo (FIRSTSHOW10)</span>
                    <span>−₹{discount}</span>
                  </div>
                )}
                <div className="summary-line total">
                  <span>Total</span>
                  <span style={{ color: 'var(--accent-gold)' }}>₹{total}</span>
                </div>
              </div>

              <button type="submit" className="submit-btn">
                Confirm Booking · ₹{total}
              </button>
              <div style={{ fontSize: 10.5, textAlign: 'center', color: 'var(--text-muted)' }}>
                Interactive demo checkout — no real payment is charged.
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
