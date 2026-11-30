export const removeStorage = (title) => {
  localStorage.removeItem(`__KONSTANTA__${title}`);
};
