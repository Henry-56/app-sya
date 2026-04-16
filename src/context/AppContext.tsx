import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserConfig, Transaction, TransactionStatus } from '../types';
import { mockDb } from '../lib/mockDb';
import { useAuth } from './AuthContext';

interface AppContextType {
  config: UserConfig | null;
  transactions: Transaction[];
  updateConfig: (newConfig: Partial<UserConfig>) => void;
  simulatePurchase: (departamento: string, monto: number, tipo: 'online' | 'presencial') => Transaction;
  verifyOtp: (transactionId: string, otp: string) => boolean;
  refreshData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, device } = useAuth();
  const [config, setConfig] = useState<UserConfig | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const refreshData = useCallback(() => {
    if (user) {
      const userConfig = mockDb.getConfig(user.id);
      if (userConfig) setConfig(userConfig);
      
      const userTxs = mockDb.getTransactionsByUser(user.id);
      setTransactions(userTxs);
    } else {
      setConfig(null);
      setTransactions([]);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const updateConfig = (newConfig: Partial<UserConfig>) => {
    if (user) {
      const updated = mockDb.updateConfig(user.id, newConfig);
      if (updated) setConfig(updated);
    }
  };

  const simulatePurchase = (departamento: string, monto: number, tipo: 'online' | 'presencial') => {
    if (!user || !device || !config) throw new Error("Not initialized");

    let estado: TransactionStatus = 'otp_requerido';

    // Decision Engine
    if (config.departamentosBloqueados.includes(departamento)) {
      estado = 'bloqueado';
    } else if (config.departamentosPermitidos.includes(departamento)) {
      if (device.esConfiable) {
        // Optional: Check limit
        if (config.limiteMonto && monto > config.limiteMonto) {
          estado = 'otp_requerido';
        } else {
          estado = 'aprobado';
        }
      } else {
        estado = 'otp_requerido';
      }
    } else {
      // Not defined
      estado = 'otp_requerido';
    }

    const tx = mockDb.createTransaction({
      userId: user.id,
      departamento,
      monto,
      tipo,
      estado,
      deviceId: device.id
    });

    refreshData();
    return tx;
  };

  const verifyOtp = (transactionId: string, otp: string) => {
    if (!user || !device) return false;
    
    // Simple mock OTP validation (e.g., '123456')
    if (otp === '123456') {
      mockDb.updateTransactionStatus(transactionId, 'otp_verificado');
      mockDb.trustDevice(device.id); // Trust device after successful OTP
      refreshData();
      return true;
    } else {
      mockDb.updateTransactionStatus(transactionId, 'otp_fallido');
      refreshData();
      return false;
    }
  };

  return (
    <AppContext.Provider value={{ config, transactions, updateConfig, simulatePurchase, verifyOtp, refreshData }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
