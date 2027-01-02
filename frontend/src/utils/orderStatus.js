// Single source of truth for order-status presentation (My Orders + Track pages).
export const ORDER_STEPS = ["Food Processing", "Out for delivery", "Delivered"];

export const statusMeta = (status) => {
  switch (status) {
    case "Out for delivery": return { className: "is-out", step: 1, hint: "Your rider is on the way." };
    case "Delivered": return { className: "is-done", step: 2, hint: "Enjoy your meal." };
    case "Cancelled": return { className: "is-cancelled", step: -1, hint: "This order was cancelled." };
    default: return { className: "is-processing", step: 0, hint: "Our kitchen is preparing your food." };
  }
};

export const fmtOrderDate = (d) => d ? new Date(d).toLocaleString("en-IN", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
}) : "—";

export const itemsText = (items = []) => items.map((i) => `${i.name} x ${i.quantity}`).join(", ");
