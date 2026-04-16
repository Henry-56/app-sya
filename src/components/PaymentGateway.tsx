import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreditCard, ShieldCheck, ShieldAlert, Smartphone, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Transaction } from '../types';
import { formatDeptName } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface PaymentGatewayProps {
  amount: number;
  location: string;
  onSuccess: () => void;
}

export const PaymentGateway: React.FC<PaymentGatewayProps> = ({ amount, location, onSuccess }) => {
  const { simulatePurchase, verifyOtp } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentTx, setCurrentTx] = useState<Transaction | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handlePay = async () => {
    setIsProcessing(true);
    // Simulate some network delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const tx = simulatePurchase(location, amount, 'online');
      setCurrentTx(tx);
      if (tx.estado === 'aprobado') {
        setIsDone(true);
        setTimeout(() => onSuccess(), 2000);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (currentTx) {
      const success = verifyOtp(currentTx.id, otpInput);
      if (success) {
        setOtpError(false);
        setIsDone(true);
        setTimeout(() => onSuccess(), 2000);
      } else {
        setOtpError(true);
        setIsProcessing(false);
      }
    }
  };

  if (isDone) {
    return (
      <div className="bg-app-success/10 border border-app-success/20 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
        <div className="mx-auto w-16 h-16 bg-app-success/20 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-app-success" />
        </div>
        <h3 className="text-xl font-bold text-app-success">¡Pago Exitoso!</h3>
        <p className="text-sm text-app-success/80 mt-2">Su pedido ha sido procesado correctamente.</p>
      </div>
    );
  }

  if (currentTx?.estado === 'bloqueado') {
    return (
      <div className="bg-app-danger/10 border border-app-danger/20 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
        <div className="mx-auto w-16 h-16 bg-app-danger/20 rounded-full flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8 text-app-danger" />
        </div>
        <h3 className="text-xl font-bold text-app-danger">Pago Rechazado</h3>
        <p className="text-sm text-app-danger/80 mt-2">
          La transacción ha sido bloqueada por medidas de seguridad (Región: {formatDeptName(location)}).
        </p>
        <button 
          onClick={() => setCurrentTx(null)}
          className="mt-6 text-app-danger font-semibold text-sm hover:underline"
        >
          Intentar con otra ubicación
        </button>
      </div>
    );
  }

  if (currentTx?.estado === 'otp_requerido' || currentTx?.estado === 'otp_fallido') {
    return (
      <div className="bg-app-warning/5 border border-app-warning/20 rounded-2xl p-8 animate-in zoom-in-95 duration-300 text-center">
        <div className="mx-auto w-16 h-16 bg-app-warning/20 rounded-full flex items-center justify-center mb-4">
          <Smartphone className="w-8 h-8 text-app-warning" />
        </div>
        <h3 className="text-xl font-bold text-app-text mb-2">Verificación Requerida</h3>
        <p className="text-sm text-app-muted mb-6">
          Hemos detectado una compra desde {formatDeptName(location)}. Por seguridad, ingresa el código enviado a tu celular.
        </p>
        <p className="text-[10px] text-app-warning font-mono bg-app-warning/10 inline-block px-3 py-1 rounded border border-app-warning/20 mb-6">
          Hint: Usa 123456
        </p>

        <form onSubmit={handleVerifyOtp} className="max-w-xs mx-auto space-y-4">
          <input
            type="text"
            maxLength={6}
            placeholder="000000"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
            className={`block w-full text-center text-3xl tracking-widest px-4 py-4 border bg-white text-app-text ${otpError ? 'border-app-danger' : 'border-app-border focus:border-app-accent'} rounded-2xl focus:outline-none font-mono shadow-sm`}
            disabled={isProcessing}
          />
          {otpError && (
             <p className="text-sm text-app-danger flex items-center gap-1 justify-center">
                <AlertCircle className="w-4 h-4" /> Código incorrecto
             </p>
          )}
          <button
            type="submit"
            disabled={otpInput.length !== 6 || isProcessing}
            className="w-full bg-app-accent text-white py-4 rounded-xl font-bold hover:bg-blue-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-app-accent/20"
          >
            {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirmar Identidad'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        onClick={handlePay}
        disabled={isProcessing}
        className="w-full bg-app-accent text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 disabled:opacity-75 transition-all flex items-center justify-center gap-3 shadow-lg shadow-app-accent/20"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Procesando Pago...
          </>
        ) : (
          <>
            <CreditCard className="w-5 h-5" />
            Pagar S/ {amount.toFixed(2)}
          </>
        )}
      </button>
      
      <div className="flex items-center justify-center gap-2 text-[10px] text-app-muted uppercase tracking-widest font-semibold">
        <ShieldCheck className="w-3 h-3 text-app-success" />
        Secured by GeoSecure Pay
      </div>
    </div>
  );
};
