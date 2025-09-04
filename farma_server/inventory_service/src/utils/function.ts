export const utils = {
    getRandomFloat: (min: number, max: number): number => {
      return Math.random() * (max - min) + min;
    },
  
    randomString: (len: number, charSet?: string): string => {
      charSet = charSet || 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      let randomString = '';
      for (let i = 0; i < len; i++) {
        const randomPoz = Math.floor(Math.random() * charSet.length);
        randomString += charSet.substring(randomPoz, randomPoz + 1);
      }
      return randomString;
    }
};
  