// utils/getRandomFloat.ts
export function getRandomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// utils/randomString.ts
export function randomString(len: number, charSet?: string): string {
  charSet =
    charSet || "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let randomString = "";
  for (let i = 0; i < len; i++) {
    const randomPoz = Math.floor(Math.random() * charSet.length);
    randomString += charSet.substring(randomPoz, randomPoz + 1);
  }
  return randomString;
}

// utils/generateBatchCode.ts
export function generateBatchCode(prefix: string = "BATCH"): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  // Format: BATCH-YYYYMMDD-RANDOM
  const random = Math.floor(1000 + Math.random() * 90000); // angka random 5 digit
  return `${prefix}-${year}${month}${day}-${random}`;
}
