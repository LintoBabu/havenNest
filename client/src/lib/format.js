const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => money.format(Number(value) || 0);

/** The price a buyer or renter actually pays. */
export const effectivePrice = (listing) =>
  listing.offer ? listing.discountPrice : listing.regularPrice;

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
