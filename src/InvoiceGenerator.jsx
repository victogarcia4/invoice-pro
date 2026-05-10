import { useState, useEffect } from "react";
import { Plus, Trash2, Eye, EyeOff, Printer, FileText } from "lucide-react";

/* ─── Design tokens ─────────────────────────────────────────── */
const C = {
  navy: "#0C1445",
  green: "#1B4332",
  greenLight: "#7CB9A8",
  bg: "#EEE9E3",
  surface: "#F8FAFC",
  border: "#E2E8F0",
  borderFaint: "#F1F5F9",
  text: "#0F172A",
  muted: "#64748B",
  subtle: "#94A3B8",
  faint: "#CBD5E1",
  red: "#EF4444",
};

const FIELD = {
  background: "#F8FAFC",
  border: "1px dashed #CBD5E1",
  borderRadius: 4,
  padding: "5px 9px",
  fontSize: 13,
  color: "#0F172A",
  fontFamily: "inherit",
  width: "100%",
  outline: "none",
  lineHeight: 1.5,
};

const DARK_FIELD = {
  ...FIELD,
  background: "rgba(255,255,255,0.07)",
  border: "1px dashed rgba(255,255,255,0.22)",
  color: "white",
};

/* ─── Utils ─────────────────────────────────────────────────── */
const uid = () => Math.random().toString(36).slice(2, 9);
const newItem = () => ({ id: uid(), description: "", qty: 1, price: 0 });

/* ─── Sub-components ─────────────────────────────────────────── */
function TH({ align = "left", w, children }) {
  return (
    <th style={{
      textAlign: align, width: w, padding: "11px 8px",
      fontSize: 10, fontWeight: 700, letterSpacing: "0.11em",
      color: C.subtle, borderBottom: `2px solid ${C.navy}`, whiteSpace: "nowrap",
    }}>
      {children}
    </th>
  );
}

function RowBtn({ label, bg, color, bordered, icon, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 5,
      padding: "7px 16px", borderRadius: 6,
      border: bordered ? "1px solid rgba(255,255,255,0.22)" : "none",
      background: bg, color, fontSize: 12, fontWeight: 500,
      cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.02em",
    }}>
      {icon}
      {label}
    </button>
  );
}

function TotalRow({ label, value, red }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${C.borderFaint}` }}>
      <span style={{ fontSize: 12, color: C.muted }}>{label}</span>
      <span style={{ fontSize: 13, color: red ? C.red : C.text, fontFamily: "'DM Mono', monospace" }}>{value}</span>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────── */
export default function InvoiceGenerator() {
  const [preview, setPreview] = useState(false);
  const [currency, setCurrency] = useState("EUR");
  const [taxRate, setTaxRate] = useState(21);
  const [retEnabled, setRetEnabled] = useState(false);
  const [retRate, setRetRate] = useState(15);

  const [issuer, setIssuer] = useState({
    name: "Acme Studio S.L.",
    address: "Calle Gran Vía 45, 2º Izq.\n28013 Madrid, España",
    taxId: "B-12345678",
    email: "hola@acmestudio.com",
  });

  const [client, setClient] = useState({
    name: "Cliente Ejemplo S.A.",
    address: "Avenida Diagonal 100, 5ª Planta\n08005 Barcelona, España",
    taxId: "A-98765432",
    email: "facturacion@cliente.com",
  });

  const [meta, setMeta] = useState({
    number: "FAC-2026-001",
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
    notes: "Pago por transferencia bancaria a 30 días.\nES12 1234 5678 9012 3456 7890 · Banco Sabadell",
  });

  const [items, setItems] = useState([
    { id: uid(), description: "Diseño de interfaz UI/UX", qty: 1, price: 2400 },
    { id: uid(), description: "Desarrollo Frontend React", qty: 40, price: 75 },
    { id: uid(), description: "Consultoría estratégica digital", qty: 5, price: 150 },
  ]);

  /* Inject Google Fonts + print styles */
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
      * { box-sizing: border-box; }
      input, textarea, select { font-family: inherit; }
      input:focus, textarea:focus, select:focus { border-color: #1B4332 !important; }
      @media print {
        .no-print { display: none !important; }
        body { background: white !important; margin: 0; }
        #inv-doc {
          box-shadow: none !important;
          border-radius: 0 !important;
          max-width: 100% !important;
          margin: 0 !important;
        }
        * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  /* Calculations */
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const taxAmt   = subtotal * (taxRate / 100);
  const retAmt   = retEnabled ? subtotal * (retRate / 100) : 0;
  const total    = subtotal + taxAmt - retAmt;

  const fmt = (n) =>
    new Intl.NumberFormat("es-ES", { style: "currency", currency }).format(n);

  const fmtDate = (d) =>
    new Date(d + "T12:00:00").toLocaleDateString("es-ES", {
      day: "2-digit", month: "long", year: "numeric",
    });

  const setItemField = (id, key, val) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, [key]: val } : i));

  /* ── Render ─────────────────────────────────────────────────── */
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'DM Sans', system-ui, sans-serif" }}>

      {/* ════ TOP BAR ════ */}
      <div className="no-print" style={{
        background: C.navy, padding: "10px 24px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <FileText size={15} color={C.greenLight} strokeWidth={2.5} />
          <span style={{ color: "white", fontWeight: 700, fontSize: 11, letterSpacing: "0.15em" }}>FACTURA PRO</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <RowBtn
            label={preview ? "Editar" : "Vista previa"}
            bg={preview ? C.green : "transparent"}
            color="white" bordered
            icon={preview ? <EyeOff size={13} /> : <Eye size={13} />}
            onClick={() => setPreview(p => !p)}
          />
          <RowBtn
            label="Imprimir / PDF"
            bg={C.green} color="white"
            icon={<Printer size={13} />}
            onClick={() => window.print()}
          />
        </div>
      </div>

      {/* ════ INVOICE DOCUMENT ════ */}
      <div style={{ maxWidth: 900, margin: "28px auto 56px", padding: "0 16px" }}>
        <div id="inv-doc" style={{
          background: "white", borderRadius: 3,
          boxShadow: "0 4px 40px rgba(0,0,0,0.10)", overflow: "hidden",
        }}>

          {/* ── HEADER: NAVY BAND ── */}
          <div style={{
            background: C.navy, padding: "40px 52px 36px",
            position: "relative", overflow: "hidden",
          }}>
            {/* Decorative rings */}
            <div style={{ position: "absolute", top: -60, right: -60, width: 260, height: 260, borderRadius: "50%", background: "rgba(124,185,168,0.07)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: -40, right: 90, width: 150, height: 150, borderRadius: "50%", background: "rgba(124,185,168,0.04)", pointerEvents: "none" }} />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 32, position: "relative" }}>

              {/* Left: Issuer */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", color: C.greenLight, marginBottom: 10 }}>EMISOR</div>
                {preview ? (
                  <div>
                    <div style={{ color: "white", fontSize: 19, fontWeight: 700, lineHeight: 1.2 }}>{issuer.name}</div>
                    <div style={{ color: C.subtle, fontSize: 12, marginTop: 8, whiteSpace: "pre-line", lineHeight: 1.8 }}>{issuer.address}</div>
                    <div style={{ color: C.subtle, fontSize: 12, marginTop: 3 }}>NIF: {issuer.taxId}</div>
                    <div style={{ color: C.subtle, fontSize: 12 }}>{issuer.email}</div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 280 }}>
                    <input value={issuer.name}
                      onChange={e => setIssuer({ ...issuer, name: e.target.value })}
                      placeholder="Nombre / Empresa"
                      style={{ ...DARK_FIELD, fontSize: 15, fontWeight: 700 }} />
                    <textarea value={issuer.address} rows={2}
                      onChange={e => setIssuer({ ...issuer, address: e.target.value })}
                      placeholder="Dirección"
                      style={{ ...DARK_FIELD, resize: "none", lineHeight: 1.65, color: C.subtle, fontSize: 12 }} />
                    <div style={{ display: "flex", gap: 5 }}>
                      <input value={issuer.taxId}
                        onChange={e => setIssuer({ ...issuer, taxId: e.target.value })}
                        placeholder="NIF / CIF"
                        style={{ ...DARK_FIELD, color: C.subtle, fontSize: 12 }} />
                      <input value={issuer.email}
                        onChange={e => setIssuer({ ...issuer, email: e.target.value })}
                        placeholder="Email"
                        style={{ ...DARK_FIELD, color: C.subtle, fontSize: 12 }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Number + Dates */}
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", color: C.greenLight, marginBottom: 8 }}>FACTURA</div>
                {preview
                  ? <div style={{ color: "white", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>{meta.number}</div>
                  : <input value={meta.number}
                      onChange={e => setMeta({ ...meta, number: e.target.value })}
                      style={{ ...DARK_FIELD, fontSize: 18, fontWeight: 700, textAlign: "right", width: 210 }} />
                }
                <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                  {[["Emisión", "issueDate"], ["Vencimiento", "dueDate"]].map(([lbl, key]) => (
                    <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
                      <span style={{ color: "#475569", fontSize: 11 }}>{lbl}:</span>
                      {preview
                        ? <span style={{ color: C.faint, fontSize: 12 }}>{fmtDate(meta[key])}</span>
                        : <input type="date" value={meta[key]}
                            onChange={e => setMeta({ ...meta, [key]: e.target.value })}
                            style={{ ...DARK_FIELD, color: C.faint, fontSize: 11, width: "auto" }} />
                      }
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── CLIENT + CURRENCY ── */}
          <div style={{
            background: "#F8FAFC", borderBottom: `1px solid ${C.border}`,
            padding: "24px 52px", display: "flex", alignItems: "flex-start", gap: 40,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", color: C.subtle, marginBottom: 10 }}>FACTURAR A</div>
              {preview ? (
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: C.text }}>{client.name}</div>
                  <div style={{ color: C.muted, fontSize: 12, marginTop: 5, whiteSpace: "pre-line", lineHeight: 1.8 }}>{client.address}</div>
                  <div style={{ color: C.muted, fontSize: 12 }}>NIF: {client.taxId} · {client.email}</div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <input value={client.name}
                    onChange={e => setClient({ ...client, name: e.target.value })}
                    placeholder="Nombre o razón social"
                    style={{ ...FIELD, fontWeight: 600 }} />
                  <textarea value={client.address} rows={2}
                    onChange={e => setClient({ ...client, address: e.target.value })}
                    placeholder="Dirección completa"
                    style={{ ...FIELD, resize: "none", lineHeight: 1.65 }} />
                  <div style={{ display: "flex", gap: 6 }}>
                    <input value={client.taxId}
                      onChange={e => setClient({ ...client, taxId: e.target.value })}
                      placeholder="NIF / CIF" style={FIELD} />
                    <input value={client.email}
                      onChange={e => setClient({ ...client, email: e.target.value })}
                      placeholder="Email" style={FIELD} />
                  </div>
                </div>
              )}
            </div>

            {/* Currency selector — edit mode only */}
            {!preview && (
              <div className="no-print" style={{ flexShrink: 0 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", color: C.subtle, marginBottom: 10 }}>DIVISA</div>
                <select value={currency} onChange={e => setCurrency(e.target.value)}
                  style={{ ...FIELD, width: "auto", cursor: "pointer" }}>
                  {["EUR", "USD", "GBP", "MXN", "CLP", "COP"].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* ── ITEMS TABLE ── */}
          <div style={{ padding: "28px 52px 0" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <TH w="47%">DESCRIPCIÓN</TH>
                  <TH align="right" w="11%">CANT.</TH>
                  <TH align="right" w="18%">P. UNITARIO</TH>
                  <TH align="right" w={preview ? "24%" : "19%"}>IMPORTE</TH>
                  {!preview && <TH align="center" w="5%"> </TH>}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={item.id} style={{
                    background: idx % 2 === 1 ? "#FAFBFC" : "white",
                    borderBottom: `1px solid ${C.borderFaint}`,
                  }}>
                    {/* Description */}
                    <td style={{ padding: "11px 8px 11px 0" }}>
                      {preview
                        ? <span style={{ fontSize: 13, color: C.text }}>{item.description || "—"}</span>
                        : <input value={item.description}
                            onChange={e => setItemField(item.id, "description", e.target.value)}
                            placeholder="Descripción del concepto o servicio..."
                            style={{ ...FIELD, fontSize: 13 }} />
                      }
                    </td>
                    {/* Qty */}
                    <td style={{ padding: "11px 8px", textAlign: "right" }}>
                      {preview
                        ? <span style={{ fontSize: 13 }}>{item.qty}</span>
                        : <input type="number" value={item.qty} min="0" step="1"
                            onChange={e => setItemField(item.id, "qty", parseFloat(e.target.value) || 0)}
                            style={{ ...FIELD, width: 66, textAlign: "right" }} />
                      }
                    </td>
                    {/* Unit price */}
                    <td style={{ padding: "11px 8px", textAlign: "right" }}>
                      {preview
                        ? <span style={{ fontSize: 13, fontFamily: "'DM Mono', monospace" }}>{fmt(item.price)}</span>
                        : <input type="number" value={item.price} min="0" step="0.01"
                            onChange={e => setItemField(item.id, "price", parseFloat(e.target.value) || 0)}
                            style={{ ...FIELD, width: 110, textAlign: "right", fontFamily: "'DM Mono', monospace" }} />
                      }
                    </td>
                    {/* Line total */}
                    <td style={{ padding: "11px 0 11px 8px", textAlign: "right" }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.text, fontFamily: "'DM Mono', monospace" }}>
                        {fmt(item.qty * item.price)}
                      </span>
                    </td>
                    {/* Delete btn */}
                    {!preview && (
                      <td style={{ padding: "11px 0", textAlign: "center" }}>
                        <button
                          onClick={() => setItems(prev => prev.filter(i => i.id !== item.id))}
                          style={{ background: "none", border: "none", cursor: "pointer", color: C.faint, padding: 4, borderRadius: 4, display: "inline-flex", transition: "color 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.color = C.red}
                          onMouseLeave={e => e.currentTarget.style.color = C.faint}>
                          <Trash2 size={13} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Add item button */}
            {!preview && (
              <button
                className="no-print"
                onClick={() => setItems(prev => [...prev, newItem()])}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  margin: "10px 0 28px", padding: "7px 14px",
                  background: "none", border: `1px dashed ${C.faint}`,
                  borderRadius: 6, color: C.muted, fontSize: 12,
                  cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = C.green; e.currentTarget.style.color = C.green; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.faint; e.currentTarget.style.color = C.muted; }}>
                <Plus size={13} />
                Añadir concepto
              </button>
            )}
          </div>

          {/* ── NOTES + TOTALS ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: "4px 52px 40px" }}>

            {/* Notes / Payment info */}
            <div style={{ paddingRight: 40, paddingTop: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", color: C.subtle, marginBottom: 10 }}>NOTAS / DATOS BANCARIOS</div>
              {preview
                ? <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.9, margin: 0, whiteSpace: "pre-line" }}>{meta.notes}</p>
                : <textarea value={meta.notes} rows={5}
                    onChange={e => setMeta({ ...meta, notes: e.target.value })}
                    placeholder="Condiciones de pago, IBAN, instrucciones..."
                    style={{ ...FIELD, resize: "none", lineHeight: 1.65 }} />
              }
            </div>

            {/* Totals panel */}
            <div style={{ borderLeft: `1px solid ${C.border}`, paddingLeft: 40, paddingTop: 12 }}>

              {/* Tax config (edit mode only) */}
              {!preview && (
                <div className="no-print" style={{
                  background: "#F8FAFC", border: `1px solid ${C.border}`,
                  borderRadius: 8, padding: "14px 16px", marginBottom: 20,
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", color: C.subtle, marginBottom: 12 }}>
                    PARÁMETROS FISCALES
                  </div>

                  {/* IVA */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <label style={{ fontSize: 12, color: C.muted, minWidth: 70 }}>IVA (%)</label>
                    <input type="number" value={taxRate} min={0} max={100}
                      onChange={e => setTaxRate(parseFloat(e.target.value) || 0)}
                      style={{ ...FIELD, width: 80, textAlign: "right", fontFamily: "'DM Mono', monospace" }} />
                  </div>

                  {/* Retención */}
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted, cursor: "pointer", minWidth: 70 }}>
                      <input type="checkbox" checked={retEnabled}
                        onChange={e => setRetEnabled(e.target.checked)}
                        style={{ accentColor: C.green, cursor: "pointer" }} />
                      Ret. (%)
                    </label>
                    <input type="number" value={retRate} min={0} max={100}
                      disabled={!retEnabled}
                      onChange={e => setRetRate(parseFloat(e.target.value) || 0)}
                      style={{ ...FIELD, width: 80, textAlign: "right", fontFamily: "'DM Mono', monospace", opacity: retEnabled ? 1 : 0.38 }} />
                  </div>
                </div>
              )}

              {/* Summary rows */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <TotalRow label="Subtotal" value={fmt(subtotal)} />
                <TotalRow label={`IVA (${taxRate}%)`} value={`+${fmt(taxAmt)}`} />
                {retEnabled && <TotalRow label={`Retención (${retRate}%)`} value={`−${fmt(retAmt)}`} red />}

                {/* TOTAL box */}
                <div style={{
                  background: C.navy, borderRadius: 8,
                  padding: "16px 20px", marginTop: 14,
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <div>
                    <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.16em", color: C.greenLight }}>TOTAL A PAGAR</div>
                    <div style={{ fontSize: 10, color: "#4B5563", marginTop: 3 }}>
                      Vto: {fmtDate(meta.dueDate)}
                    </div>
                  </div>
                  <span style={{ fontSize: 22, fontWeight: 700, color: "white", fontFamily: "'DM Mono', monospace" }}>
                    {fmt(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── FOOTER ── */}
          <div style={{
            borderTop: `1px solid ${C.border}`, margin: "0 52px",
            padding: "13px 0", display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <span style={{ fontSize: 10, color: C.faint, letterSpacing: "0.05em" }}>
              {issuer.name} · NIF {issuer.taxId}
            </span>
            <span style={{ fontSize: 10, color: C.faint, letterSpacing: "0.05em" }}>
              {meta.number} · {fmtDate(meta.issueDate)}
            </span>
          </div>
          <div style={{ height: 20 }} />

        </div>{/* /inv-doc */}
      </div>

    </div>
  );
}
