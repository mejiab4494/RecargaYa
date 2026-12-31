// Keep these in sync with functions/index.js. The server does the actual charge.
export const SERVICE_FEE_FLAT = 0.99;
export const SERVICE_FEE_PERCENT = 0.02;

export const serviceFeeCents = (retailAmount) =>
    Math.round((SERVICE_FEE_FLAT + retailAmount * SERVICE_FEE_PERCENT) * 100);