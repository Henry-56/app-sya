import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, ShieldCheck, X, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const VerificationModal: React.FC = () => {
  const { currentOtpId, verifyOtp, setOtpId } = useApp();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOtpId) return;

    const isValid = verifyOtp(currentOtpId, otp);
    if (isValid) {
      setSuccess(true);
      setError(false);
      setTimeout(() => {
        setOtpId(null);
        setSuccess(false);
        setOtp('');
      }, 2000);
    } else {
      setError(true);
      setOtp('');
    }
  };

  const handleClose = () => {
    setOtpId(null);
    setOtp('');
    setError(false);
  };

  return (
    <AnimatePresence>
      {currentOtpId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-app-card border border-app-border w-full max-w-md rounded-2xl p-8 shadow-2xl overflow-hidden"
          >
            {success ? (
              <div className="py-8 text-center">
                <div className="mx-auto w-16 h-16 bg-app-success/20 rounded-full flex items-center justify-center mb-4">
                  <ShieldCheck className="w-8 h-8 text-app-success" />
                </div>
                <h3 className="text-xl font-bold text-app-text">Identidad Confirmada</h3>
                <p className="text-app-muted mt-2">La transacción ha sido aprobada exitosamente.</p>
              </div>
            ) : (
              <>
                <button 
                  onClick={handleClose}
                  className="absolute top-4 right-4 text-app-muted hover:text-app-text transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="text-center mb-8">
                  <div className="mx-auto w-12 h-12 bg-app-accent/10 rounded-full flex items-center justify-center mb-4 text-app-accent">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-app-text">Verificación de Segunda Capa</h3>
                  <p className="text-app-muted mt-2 text-sm">
                    Hemos detectado una situación inusual. Por favor ingresa el código enviado a tu dispositivo confiable.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-center gap-2">
                       <input
                        type="text"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => {
                          setError(false);
                          setOtp(e.target.value.replace(/\D/g, ''));
                        }}
                        placeholder="000000"
                        className={`w-full text-center text-3xl font-mono tracking-[0.5em] bg-app-bg border ${error ? 'border-app-danger' : 'border-app-border'} rounded-lg py-4 text-app-text focus:outline-none focus:border-app-accent transition-all pl-3`}
                        autoFocus
                      />
                    </div>
                    {error && (
                      <p className="text-app-danger text-sm flex items-center justify-center gap-2 font-medium">
                        <AlertCircle className="w-4 h-4" /> Código inválido. Reintenta.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={otp.length < 6}
                    className="w-full bg-app-accent text-white py-4 rounded-xl font-bold hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-app-accent/20"
                  >
                    Confirmar Identidad
                  </button>

                  <p className="text-center text-xs text-app-muted italic">
                    MVP Hint: Ingresa el código <span className="text-app-accent font-bold">123456</span>
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
