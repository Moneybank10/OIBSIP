const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
});

export const formatNaira = (kobo) => nairaFormatter.format(kobo / 100);