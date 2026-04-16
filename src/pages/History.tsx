import React from 'react';
import { useApp } from '../context/AppContext';
import { Clock, MapPin } from 'lucide-react';
 import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatDeptName } from '../lib/utils';

export const History: React.FC = () => {
  const { transactions } = useApp();

  const getStatusBadge = (estado: string) => {
    switch (estado) {
      case 'aprobado':
        return <span className="inline-block text-[10px] font-bold px-2 py-1 rounded uppercase bg-app-success/10 text-app-success text-center w-full max-w-[80px]">Aprobado</span>;
      case 'otp_verificado':
        return <span className="inline-block text-[10px] font-bold px-2 py-1 rounded uppercase bg-app-success/10 text-app-success text-center w-full max-w-[80px]">Verificado</span>;
      case 'bloqueado':
        return <span className="inline-block text-[10px] font-bold px-2 py-1 rounded uppercase bg-app-danger/10 text-app-danger text-center w-full max-w-[80px]">Bloqueado</span>;
      case 'otp_requerido':
        return <span className="inline-block text-[10px] font-bold px-2 py-1 rounded uppercase bg-app-warning/10 text-app-warning text-center w-full max-w-[80px]">OTP Req</span>;
      case 'otp_fallido':
        return <span className="inline-block text-[10px] font-bold px-2 py-1 rounded uppercase bg-app-danger/10 text-app-danger text-center w-full max-w-[80px]">OTP Fallido</span>;
      default:
        return <span className="inline-block text-[10px] font-bold px-2 py-1 rounded uppercase bg-white/10 text-app-text text-center w-full max-w-[80px]">{estado}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app-text">Historial de Transacciones</h1>
        <p className="text-app-muted mt-1 text-sm">Revisa el registro de todas las operaciones y decisiones del sistema.</p>
      </div>

      <div className="bg-app-card rounded-2xl border border-app-border flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-app-border">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-app-muted">Real-time History</h2>
        </div>
        
        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-app-muted" />
            </div>
            <h3 className="text-lg font-medium text-app-text">No hay transacciones</h3>
            <p className="text-app-muted mt-1 text-sm">Usa el simulador para generar datos de prueba.</p>
          </div>
        ) : (
          <div className="p-4 flex flex-col gap-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-transparent hover:border-app-border transition-colors gap-4">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="mt-1 sm:mt-0">
                    {getStatusBadge(tx.estado)}
                  </div>
                  <div>
                     <div className="font-semibold text-app-text text-sm flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-app-muted" />
                      {formatDeptName(tx.departamento)}
                    </div>
                    <div className="text-xs text-app-muted mt-1">
                      {format(new Date(tx.fecha), "d MMM yyyy, HH:mm", { locale: es })} • <span className="capitalize">{tx.tipo}</span>
                    </div>
                  </div>
                </div>
                <div className="font-mono font-semibold text-app-text text-lg sm:text-right sm:text-sm pl-16 sm:pl-0">
                  S/ {tx.monto.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
