import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEPARTAMENTOS_PERU, Transaction } from '../types';
import { CreditCard, MapPin, DollarSign, ShieldAlert, ShieldCheck, Smartphone, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { formatDeptName } from '../lib/utils';

export const Simulator: React.FC = () => {
  const { simulatePurchase, verifyOtp } = useApp();
  const navigate = useNavigate();
  
  const [departamento, setDepartamento] = useState(DEPARTAMENTOS_PERU[14]); // Default to Lima
  const [monto, setMonto] = useState('150');
  const [tipo, setTipo] = useState<'online' | 'presencial'>('online');
  
  const [currentTx, setCurrentTx] = useState<Transaction | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    const tx = simulatePurchase(departamento, parseFloat(monto) || 0, tipo);
    setCurrentTx(tx);
    setOtpInput('');
    setOtpError(false);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentTx) {
      const success = verifyOtp(currentTx.id, otpInput);
      if (success) {
        // Update local state to show success immediately
        setCurrentTx({ ...currentTx, estado: 'otp_verificado' });
        setTimeout(() => {
          navigate('/history');
        }, 2000);
      } else {
        setOtpError(true);
        setCurrentTx({ ...currentTx, estado: 'otp_fallido' });
      }
    }
  };

  const resetSimulator = () => {
    setCurrentTx(null);
    setOtpInput('');
    setOtpError(false);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-app-text">Simulador de Compras</h1>
        <p className="text-app-muted mt-1 text-sm">Prueba cómo responde el sistema ante diferentes escenarios.</p>
      </div>

      {!currentTx ? (
        <div className="bg-app-card rounded-2xl border border-app-border flex flex-col overflow-hidden">
          <div className="px-6 py-5 border-b border-app-border">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-app-muted flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Nueva Transacción
            </h2>
          </div>
          
          <form onSubmit={handleSimulate} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm text-app-muted flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Ubicación de la compra
                </label>
                <select
                  value={departamento}
                  onChange={(e) => setDepartamento(e.target.value)}
                  className="bg-app-bg border border-app-border text-app-text px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-app-accent"
                >
                  {DEPARTAMENTOS_PERU.map(dept => (
                    <option key={dept} value={dept}>{formatDeptName(dept)}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm text-app-muted flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Monto (S/.)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  className="bg-app-bg border border-app-border text-app-text px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-app-accent font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm text-app-muted">
                Tipo de compra
              </label>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tipo"
                    value="online"
                    checked={tipo === 'online'}
                    onChange={() => setTipo('online')}
                    className="text-app-accent bg-app-bg border-app-border focus:ring-app-accent focus:ring-offset-app-bg"
                  />
                  <span className="text-sm text-app-text">Online</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tipo"
                    value="presencial"
                    checked={tipo === 'presencial'}
                    onChange={() => setTipo('presencial')}
                    className="text-app-accent bg-app-bg border-app-border focus:ring-app-accent focus:ring-offset-app-bg"
                  />
                  <span className="text-sm text-app-text">Presencial (POS)</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-app-border">
              <button
                type="submit"
                className="w-full bg-app-accent text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors border border-transparent"
              >
                Simular Compra
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-app-card rounded-2xl border border-app-border flex flex-col overflow-hidden">
          <div className="px-6 py-5 border-b border-app-border flex justify-between items-center">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-app-muted">Resultado de la Evaluación</h2>
            <button onClick={resetSimulator} className="text-xs text-app-muted hover:text-app-text">
              Nueva prueba
            </button>
          </div>
          
          <div className="p-6">
            {/* Result Banner */}
            {currentTx.estado === 'aprobado' && (
              <div className="bg-app-success/10 border border-app-success/20 rounded-xl p-6 text-center mb-6">
                <div className="mx-auto w-12 h-12 bg-app-success/20 rounded-full flex items-center justify-center mb-3">
                  <ShieldCheck className="w-6 h-6 text-app-success" />
                </div>
                <h3 className="text-lg font-bold text-app-success">Transacción Aprobada</h3>
                <p className="text-sm text-app-success/80 mt-1">La región está permitida y el dispositivo es confiable.</p>
              </div>
            )}

            {currentTx.estado === 'bloqueado' && (
              <div className="bg-app-danger/10 border border-app-danger/20 rounded-xl p-6 text-center mb-6">
                <div className="mx-auto w-12 h-12 bg-app-danger/20 rounded-full flex items-center justify-center mb-3">
                  <ShieldAlert className="w-6 h-6 text-app-danger" />
                </div>
                <h3 className="text-lg font-bold text-app-danger">Transacción Bloqueada</h3>
                <p className="text-sm text-app-danger/80 mt-1">Intento de compra desde una región bloqueada.</p>
              </div>
            )}

            {(currentTx.estado === 'otp_requerido' || currentTx.estado === 'otp_fallido') && (
              <div className="bg-app-warning/10 border border-app-warning/20 rounded-xl p-6 mb-6">
                <div className="text-center mb-6">
                  <div className="mx-auto w-12 h-12 bg-app-warning/20 rounded-full flex items-center justify-center mb-3">
                    <Smartphone className="w-6 h-6 text-app-warning" />
                  </div>
                  <h3 className="text-lg font-bold text-app-warning">Verificación Requerida</h3>
                  <p className="text-sm text-app-warning/80 mt-1">
                    Dispositivo nuevo o región no definida. Por favor ingresa el código OTP.
                  </p>
                  <p className="text-xs text-app-warning/60 mt-2 font-mono bg-app-warning/10 inline-block px-2 py-1 rounded border border-app-warning/20">
                    Hint: Usa el código 123456
                  </p>
                </div>

                <form onSubmit={handleVerifyOtp} className="max-w-xs mx-auto">
                  <div className="mb-4">
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      className={`block w-full text-center text-2xl tracking-widest px-3 py-3 border bg-app-bg text-app-text ${otpError ? 'border-app-danger focus:border-app-danger' : 'border-app-border focus:border-app-accent'} rounded-lg focus:outline-none font-mono`}
                    />
                    {otpError && (
                      <p className="mt-2 text-sm text-app-danger flex items-center gap-1 justify-center">
                        <AlertCircle className="w-4 h-4" /> Código incorrecto
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={otpInput.length !== 6}
                    className="w-full bg-app-accent text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors border border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Verificar
                  </button>
                </form>
              </div>
            )}

            {currentTx.estado === 'otp_verificado' && (
              <div className="bg-app-success/10 border border-app-success/20 rounded-xl p-6 text-center mb-6">
                <div className="mx-auto w-12 h-12 bg-app-success/20 rounded-full flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-6 h-6 text-app-success" />
                </div>
                <h3 className="text-lg font-bold text-app-success">Identidad Verificada</h3>
                <p className="text-sm text-app-success/80 mt-1">Transacción aprobada. Este dispositivo ahora es confiable.</p>
              </div>
            )}

            {/* Transaction Details */}
            <div className="bg-slate-50 border border-app-border rounded-xl p-5 text-sm">
              <h4 className="font-semibold text-app-text mb-4 text-xs uppercase tracking-wider">Detalles de la operación</h4>
              <div className="grid grid-cols-2 gap-y-3">
                <div className="text-app-muted">Ubicación:</div>
                <div className="font-medium text-app-text">{formatDeptName(currentTx.departamento)}</div>
                <div className="text-app-muted">Monto:</div>
                <div className="font-medium text-app-text font-mono">S/ {currentTx.monto.toFixed(2)}</div>
                <div className="text-app-muted">Tipo:</div>
                <div className="font-medium text-app-text capitalize">{currentTx.tipo}</div>
              </div>
            </div>
            
            {(currentTx.estado === 'aprobado' || currentTx.estado === 'bloqueado' || currentTx.estado === 'otp_verificado') && (
              <div className="mt-6 text-center">
                <button
                  onClick={resetSimulator}
                  className="text-app-accent hover:text-blue-400 font-medium text-sm"
                >
                  Realizar otra simulación
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
