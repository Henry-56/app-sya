import { v4 as uuidv4 } from 'uuid';
import { User, UserConfig, Device, Transaction, TransactionStatus } from '../types';

const DB_KEY = 'geo_secure_db';

interface Database {
  users: User[];
  configs: UserConfig[];
  devices: Device[];
  transactions: Transaction[];
}

const getDb = (): Database => {
  const data = localStorage.getItem(DB_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Failed to parse DB, resetting...", e);
      localStorage.removeItem(DB_KEY);
    }
  }
  return { users: [], configs: [], devices: [], transactions: [] };
};

const saveDb = (db: Database) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

export const mockDb = {
  // Users
  getUserByEmail: (email: string) => getDb().users.find(u => u.email === email),
  getUserById: (id: string) => getDb().users.find(u => u.id === id),
  createUser: (user: Omit<User, 'id'>) => {
    const db = getDb();
    const newUser = { ...user, id: uuidv4() };
    db.users.push(newUser);
    
    // Create default config
    db.configs.push({
      userId: newUser.id,
      departamentosPermitidos: [],
      departamentosBloqueados: [],
      limiteMonto: 1000
    });
    
    saveDb(db);
    return newUser;
  },

  // Config
  getConfig: (userId: string) => getDb().configs.find(c => c.userId === userId),
  updateConfig: (userId: string, config: Partial<UserConfig>) => {
    const db = getDb();
    const index = db.configs.findIndex(c => c.userId === userId);
    if (index !== -1) {
      db.configs[index] = { ...db.configs[index], ...config };
      saveDb(db);
      return db.configs[index];
    }
    return null;
  },

  // Devices
  getDevice: (id: string) => getDb().devices.find(d => d.id === id),
  getDevicesByUser: (userId: string) => getDb().devices.filter(d => d.userId === userId),
  registerDevice: (userId: string, userAgent: string) => {
    const db = getDb();
    const newDevice: Device = {
      id: uuidv4(),
      userId,
      nombre: `Dispositivo ${db.devices.filter(d => d.userId === userId).length + 1}`,
      esConfiable: false, // Default to false until OTP or manual trust
      userAgent
    };
    db.devices.push(newDevice);
    saveDb(db);
    return newDevice;
  },
  trustDevice: (deviceId: string) => {
    const db = getDb();
    const device = db.devices.find(d => d.id === deviceId);
    if (device) {
      device.esConfiable = true;
      saveDb(db);
    }
  },

  // Transactions
  getTransactionsByUser: (userId: string) => {
    return getDb().transactions.filter(t => t.userId === userId).sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  },
  createTransaction: (transaction: Omit<Transaction, 'id' | 'fecha'>) => {
    const db = getDb();
    const newTx: Transaction = {
      ...transaction,
      id: uuidv4(),
      fecha: new Date().toISOString()
    };
    db.transactions.push(newTx);
    saveDb(db);
    return newTx;
  },
  updateTransactionStatus: (id: string, estado: TransactionStatus) => {
    const db = getDb();
    const tx = db.transactions.find(t => t.id === id);
    if (tx) {
      tx.estado = estado;
      saveDb(db);
      return tx;
    }
    return null;
  }
};
