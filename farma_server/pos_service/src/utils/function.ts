export const getRandomFloat = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

export const randomString = (len: number, charSet?: string): string => {
  charSet =
    charSet ||
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  let result = "";
  for (let i = 0; i < len; i++) {
    const randomPoz = Math.floor(Math.random() * charSet.length);
    result += charSet.substring(randomPoz, randomPoz + 1);
  }
  return result;
};

export const generateCode = (prefix: string = "BATCH"): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const random = Math.floor(1000 + Math.random() * 90000);
  return `${prefix}-${year}${month}${day}-${random}`;
};
