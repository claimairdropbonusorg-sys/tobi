import { promises as fs } from 'fs';
import path from 'path';
import config from '../config.json';

const DB_PATH = path.join(process.cwd(), config.dbPath || 'data/users.json');

export type User = {
  id: string;
  email?: string;
  passwordHash?: string;
  walletAddress?: string;
  nonce?: string;
};

async function readDB(): Promise<User[]> {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
      await fs.writeFile(DB_PATH, '[]');
      return [];
    }
    throw err;
  }
}

async function writeDB(users: User[]) {
  await fs.writeFile(DB_PATH, JSON.stringify(users, null, 2));
}

export async function findUserByEmail(email?: string) {
  const users = await readDB();
  if (!email) return undefined;
  return users.find(u => u.email === email);
}

export async function findUserByWallet(address?: string) {
  const users = await readDB();
  if (!address) return undefined;
  const norm = address.toLowerCase();
  return users.find(u => u.walletAddress?.toLowerCase() === norm);
}

export async function addUser(user: User) {
  const users = await readDB();
  users.push(user);
  await writeDB(users);
  return user;
}

export async function updateUser(user: User) {
  const users = await readDB();
  const i = users.findIndex(u => u.id === user.id);
  if (i === -1) throw new Error('User not found');
  users[i] = { ...users[i], ...user };
  await writeDB(users);
  return users[i];
}

export async function upsertWalletUser(address: string) {
  const users = await readDB();
  const norm = address.toLowerCase();
  let user = users.find(u => u.walletAddress?.toLowerCase() === norm);
  if (!user) {
    user = { id: `${Date.now()}`, walletAddress: address };
    users.push(user);
    await writeDB(users);
  }
  return user;
}
