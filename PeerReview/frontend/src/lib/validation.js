export const validateUrl = (url) => {
  if (!url || url.trim() === '') {
    return true;
  }
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

export const getSafeUrl = (url) => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (['http:', 'https:'].includes(parsed.protocol)) {
      return url;
    }
    return null;
  } catch {
    return null;
  }
};
