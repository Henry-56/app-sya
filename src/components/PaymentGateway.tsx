import React, { useState, useEffect } from 'react';

import { useApp } from '../context/AppContext';
import { CreditCard, ShieldCheck, ShieldAlert, Smartphone, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { DEPARTAMENTOS_PERU, Transaction } from '../types';
import { formatDeptName, cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface PaymentGatewayProps {
  amount: number;
  onSuccess: () => void;
  simulatedRegion?: string;
}


export const PaymentGateway: React.FC<PaymentGatewayProps> = ({ amount, onSuccess, simulatedRegion }) => {

  const { config, simulatePurchase, verifyOtp } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentTx, setCurrentTx] = useState<Transaction | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  
  // Card Form State
  const [selectedDept, setSelectedDept] = useState(simulatedRegion || DEPARTAMENTOS_PERU[14]); 
  
  useEffect(() => {
    if (simulatedRegion) {
      setSelectedDept(simulatedRegion);
    }
  }, [simulatedRegion]);

  const [cardName, setCardName] = useState('');

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const handlePay = async () => {
    setFormError(null);
    if (!cardNumber || !cardName || !cardExpiry || !cardCvv) {
      setFormError('Por favor, completa todos los campos de la tarjeta.');
      return;
    }
    
    setIsProcessing(true);

    // Simulate some network delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    try {
      const tx = simulatePurchase(selectedDept, amount, 'online');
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

  if (!config) return null;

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
          La transacción ha sido bloqueada por medidas de seguridad (Región: {formatDeptName(selectedDept)}).
        </p>
        <button 
          onClick={() => setCurrentTx(null)}
          className="mt-6 text-app-danger font-semibold text-sm hover:underline"
        >
          Intentar con otros datos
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
          Hemos detectado una compra desde {formatDeptName(selectedDept)}. Por seguridad, ingresa el código enviado a tu celular.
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
    <div className="space-y-6">
      {/* Card Form */}
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold text-app-muted uppercase tracking-wider ml-1">Número de Tarjeta</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="0000 0000 0000 0000"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19))}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-app-accent font-mono"
            />
            <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>
        
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-app-muted uppercase tracking-wider ml-1">Expira</label>
          <input 
            type="text" 
            placeholder="MM/YY"
            value={cardExpiry}
            onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, '').replace(/(.{2})/, '$1/').slice(0, 5))}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-app-accent font-mono text-center"
          />
        </div>
        
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-app-muted uppercase tracking-wider ml-1">CVV</label>
          <input 
            type="password" 
            placeholder="***"
            maxLength={3}
            value={cardCvv}
            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-app-accent font-mono text-center"
          />
        </div>

        <div className="col-span-2 space-y-1.5">
          <label className="text-[10px] font-bold text-app-muted uppercase tracking-wider ml-1">Nombre en la Tarjeta</label>
          <input 
            type="text" 
            placeholder="JUAN PEREZ"
            value={cardName}
            onChange={(e) => setCardName(e.target.value.toUpperCase())}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-app-accent font-medium"
          />
        </div>

        <div className="col-span-2 mt-2 pt-4 border-t border-gray-100 space-y-4">
          {!simulatedRegion && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-app-muted uppercase tracking-wider ml-1">Región del Pago</label>
              <div className="relative">
                <select 
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className={cn(
                    "w-full p-4 bg-gray-50 border rounded-xl focus:outline-none font-medium transition-colors appearance-none",
                    config.departamentosBloqueados.includes(selectedDept) 
                      ? "border-app-danger/30 text-app-danger focus:border-app-danger" 
                      : config.departamentosPermitidos.includes(selectedDept)
                        ? "border-app-success/30 text-app-success focus:border-app-success"
                        : "border-gray-200 focus:border-app-accent"
                  )}
                >
                  {DEPARTAMENTOS_PERU.map(dept => {
                    const isBlocked = config.departamentosBloqueados.includes(dept);
                    const isPermitted = config.departamentosPermitidos.includes(dept);
                    return (
                      <option key={dept} value={dept}>
                        {formatDeptName(dept)} {isBlocked ? ' (⚠️ Riesgo Alto)' : isPermitted ? ' (✅ Segura)' : ' (❓ Desconocida)'}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          )}

          {/* Security Preview Box */}
          {!simulatedRegion && (
            <div className={cn(
              "p-4 rounded-xl border flex gap-3 items-start animate-in fade-in slide-in-from-top-2 duration-300",
              config.departamentosBloqueados.includes(selectedDept)
                ? "bg-app-danger/5 border-app-danger/10"
                : config.departamentosPermitidos.includes(selectedDept)
                  ? "bg-app-success/5 border-app-success/10"
                  : "bg-app-warning/5 border-app-warning/10"
            )}>
              <div className="mt-0.5">
                {config.departamentosBloqueados.includes(selectedDept) ? (
                  <ShieldAlert className="w-4 h-4 text-app-danger" />
                ) : config.departamentosPermitidos.includes(selectedDept) ? (
                  <ShieldCheck className="w-4 h-4 text-app-success" />
                ) : (
                  <Smartphone className="w-4 h-4 text-app-warning" />
                )}
              </div>
              <div>
                <p className={cn(
                  "text-xs font-bold",
                  config.departamentosBloqueados.includes(selectedDept) ? "text-app-danger" : config.departamentosPermitidos.includes(selectedDept) ? "text-app-success" : "text-app-warning"
                )}>
                  Análisis de GeoSecure Pay:
                </p>
                <p className="text-[10px] text-app-muted leading-relaxed mt-0.5">
                  {config.departamentosBloqueados.includes(selectedDept) 
                    ? "Esta región está bloqueada. El pago será rechazado automáticamente." 
                    : config.departamentosPermitidos.includes(selectedDept)
                      ? "Región autorizada. El pago se procesará sin interrupciones."
                      : "Región no definida. Se requerirá verificación por SMS (OTP)."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {formError && (
        <div className="bg-app-danger/10 border border-app-danger/20 p-4 rounded-xl text-app-danger text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top-2 duration-300">
           <AlertCircle className="w-4 h-4" />
           {formError}
        </div>
      )}

      <button
        onClick={handlePay}
        disabled={isProcessing || !cardNumber || !cardName}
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
