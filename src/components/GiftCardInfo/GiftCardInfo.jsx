import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import PaymentSection from "../PaymentSection/PaymentSection.jsx";
import { serviceFeeCents } from "../../utils/serviceFee";
import "./GiftCardInfo.css";

// Use the same lookupProducts URL your top-up form already calls
const LOOKUP_URL = "https://lookupproducts-xgo6xfjira-uc.a.run.app"

// Keep only fixed-value, USD-priced gift cards / vouchers.
// The server charges the product's single retail price, so ranged
// products can't be sold yet.
const isGiftCard = (p) =>
    /gift|voucher/i.test(p.service?.name || "") &&
    p.type?.startsWith("FIXED_VALUE") &&
    p.prices?.retail?.unit === "USD";

const money = (n) => {
    const v = Number(n);
    return `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function GiftCardInfo() {
    const { code } = useParams();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);

    const [store, setStore] = useState(null);     // operator name
    const [product, setProduct] = useState(null); // chosen denomination

    const [form, setForm] = useState({
        recipientName: "",
        recipientContact: "",
        senderName: "",
        senderEmail: "",
        message: "",
    });
    const [status, setStatus] = useState(null); // null | "paid" | error string

    // Load gift cards for the selected country
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setLoadError(null);
        setStore(null);
        setProduct(null);

        fetch(`${LOOKUP_URL}?countryIso=${encodeURIComponent(code)}`, {
            signal: controller.signal,
        })
            .then((r) => {
                if (!r.ok) throw new Error("lookup failed");
                return r.json();
            })
   .then((list) => {
        const items = Array.isArray(list) ? list : [];

        console.table(
            items.map((p) => ({
                service: p.service?.name,
                type: p.type,
                operator: p.operator?.name,
                unit: p.prices?.retail?.unit,
            }))
        );

        setProducts(items.filter(isGiftCard));
    })
            .catch((err) => {
                if (err.name !== "AbortError") {
                    console.error("Gift card lookup failed:", err);
                    setLoadError("No se pudieron cargar las tarjetas. Intenta de nuevo.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [code]);

    // Unique store names, and the denominations for the chosen store
    const stores = useMemo(
        () => [...new Set(products.map((p) => p.operator?.name).filter(Boolean))],
        [products]
    );

    const options = useMemo(
        () =>
            products
                .filter((p) => p.operator?.name === store)
                .sort((a, b) => a.prices.retail.amount - b.prices.retail.amount),
        [products, store]
    );

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleStore = (name) => {
        setStore(name);
        setProduct(null);
        setStatus(null);
    };

    const retailCents = product ? Math.round(product.prices.retail.amount * 100) : 0;
    const feeCents = product ? serviceFeeCents(product.prices.retail.amount) : 0;
    const totalCents = retailCents + feeCents;
    const dollars = (c) => `$${(c / 100).toFixed(2)}`;

    // Only show payment once a card is chosen and the required fields are filled
    const formReady =
        product &&
        form.recipientName.trim() &&
        form.recipientContact.trim() &&
        form.senderName.trim() &&
        EMAIL_RE.test(form.senderEmail.trim());

    // Field names match what createPaymentIntent expects
    const order = {
        type: "giftCard",
        productId: product?.id,
        countryCode: code,
        ...form,
    };

    if (status === "paid") {
        return (
            <div className="gift-card-info">
                <h2>¡Tarjeta enviada!</h2>
                <p>Se enviará a {form.recipientName}.</p>
            </div>
        );
    }

    return (
        <div className="gift-card-info">
            <h2>Enviar Tarjeta de Regalo a {code}</h2>

            {loading && <p>Cargando tarjetas...</p>}
            {loadError && <p className="error">{loadError}</p>}
            {!loading && !loadError && stores.length === 0 && (
                <p>No hay tarjetas de regalo disponibles para este país todavía.</p>
            )}

            {stores.length > 0 && (
                <>
                    <div className="field-group">
                        <h3>Tienda</h3>
                        <div className="store-list">
                            {stores.map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    className={s === store ? "selected" : ""}
                                    aria-pressed={s === store}
                                    onClick={() => handleStore(s)}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    {store && (
                        <div className="field-group">
                            <h3>Monto</h3>
                            <div className="amount-options">
                                {options.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        className={p.id === product?.id ? "selected" : ""}
                                        aria-pressed={p.id === product?.id}
                                        onClick={() => {
                                            setProduct(p);
                                            setStatus(null);
                                        }}
                                    >
                                        {money(p.prices.retail.amount)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="gift-form">
                        <input
                            name="recipientName"
                            aria-label="Nombre del destinatario"
                            placeholder="Nombre del destinatario"
                            value={form.recipientName}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="recipientContact"
                            aria-label="Correo o teléfono del destinatario"
                            placeholder="Correo o teléfono del destinatario"
                            value={form.recipientContact}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="senderName"
                            aria-label="Tu nombre"
                            placeholder="Tu nombre"
                            value={form.senderName}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="senderEmail"
                            type="email"
                            aria-label="Tu correo"
                            placeholder="Tu correo (para el recibo)"
                            value={form.senderEmail}
                            onChange={handleChange}
                            required
                        />
                        <textarea
                            name="message"
                            aria-label="Mensaje personal"
                            placeholder="Mensaje personal (opcional)"
                            value={form.message}
                            onChange={handleChange}
                        />
                    </div>

                    {product && (
                        <div className="price-summary">
                            <div><span>Tarjeta</span><span>{dollars(retailCents)}</span></div>
                            <div><span>Tarifa de servicio</span><span>{dollars(feeCents)}</span></div>
                            <div className="total"><span>Total</span><span>{dollars(totalCents)}</span></div>
                        </div>
                    )}

                    {formReady ? (
                        <PaymentSection
                            order={order}
                            amountCents={totalCents}
                            onPaid={() => setStatus("paid")}
                            onError={(msg) => setStatus(msg)}
                        />
                    ) : (
                        <p>Elige una tienda, un monto y completa los datos para continuar al pago.</p>
                    )}
                </>
            )}

            {status && status !== "paid" && <p className="error">{status}</p>}
        </div>
    );
}