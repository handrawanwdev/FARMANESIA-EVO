import bcrypt from 'bcryptjs';

export function hashPass(pass: string): string {
  const salt = bcrypt.genSaltSync(10);
  const hashed = bcrypt.hashSync(pass, salt);
  return hashed;
}

export function checkPass(pass: string, hash: string): boolean {
  return bcrypt.compareSync(pass, hash);
}


