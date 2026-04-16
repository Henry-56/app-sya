import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Shield, ShieldAlert, ShieldCheck, Map, CreditCard, Clock, Activity, ArrowRight, Smartphone, AlertCircle, CheckCircle2, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatDeptName, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export const Dashboard: React.FC = () => {
  const { config, transactions } = useApp();
  const { user, device, allDevices, verifyDevice } = useAuth();

  // Verification State
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStep, setVerificationStep] = useState(0); // 0: init, 1: sending, 2: input, 3: success
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');

  const handleStartVerification = () => {
    setVerificationStep(1);
    setTimeout(() => {
      setVerificationStep(2);
    }, 1500); // Simulate network delay
  };

  const handleSubmitOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode === '123456') {
      setVerificationStep(3);
      setTimeout(() => {
        verifyDevice();
        setVerificationStep(0);
        setOtpCode('');
      }, 2000);
    } else {
      setError('Código incorrecto. Prueba con 123456');
      setOtpCode('');
    }
  };

  if (!config) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-app-accent font-medium">Cargando panel de seguridad...</div>
      </div>
    );
  }

  const stats = [
    { 
      label: 'Regiones Permitidas', 
      value: config.departamentosPermitidos.length, 
      icon: ShieldCheck, 
      color: 'text-app-success',
      bg: 'bg-app-success/10'
    },
    { 
      label: 'Intento de Bloqueos', 
      value: transactions.filter(t => t.estado === 'bloqueado' || t.estado === 'otp_fallido').length, 
      icon: ShieldAlert, 
      color: 'text-app-danger',
      bg: 'bg-app-danger/10'
    },
    { 
      label: 'Dispositivos Confiables', 
      value: allDevices.filter(d => d.esConfiable).length, 
      icon: Shield, 
      color: 'text-app-accent',
      bg: 'bg-app-accent/10'
    },
  ];

  const recentActivity = transactions.slice(-5).reverse();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-app-text">Hola {user?.email.split('@')[0]}</h1>
          <p className="text-app-muted mt-1 text-sm">¿Qué haremos hoy por tu seguridad?</p>
        </div>
        <Link 
          to="/e-comerse" 
          target="_blank"
          rel="noopener noreferrer"
          className="bg-app-success hover:bg-green-600 text-white px-6 py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-app-success/20"
        >
          <ShoppingBag className="w-4 h-4" />
          Probar Protección (GeoStore)
        </Link>
      </div>

      {/* Device Verification Alert/Simulator */}
      {device && !device.esConfiable && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-app-accent text-white rounded-3xl p-6 shadow-xl relative overflow-hidden"
        >
          {/* Background Decorative Element */}
          <div className="absolute -right-8 -bottom-8 opacity-10">
            <Shield className="w-48 h-48" />
          </div>

          <AnimatePresence mode="wait">
            {verificationStep === 0 && (
              <motion.div 
                key="step0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                    <Smartphone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Protege tu cuenta</h3>
                    <p className="text-blue-100 text-sm max-w-md mt-1">
                      Este dispositivo aún no ha sido verificado. Activa la seguridad por SMS para realizar transacciones sin límites.
                    </p>
                  </div>
                </div>
                <button 
                  onClick={handleStartVerification}
                  className="bg-app-success hover:bg-green-400 text-white px-8 py-3 rounded-full font-bold transition-all shadow-lg shadow-app-success/20 whitespace-nowrap"
                >
                  Verificar por SMS
                </button>
              </motion.div>
            )}

            {verificationStep === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-4 gap-4 text-center"
              >
                <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                <p className="font-medium">Enviando mensaje de texto seguro...</p>
              </motion.div>
            )}

            {verificationStep === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-6"
              >
                <div className="text-center">
                  <h3 className="font-bold text-lg">Ingresa el código</h3>
                  <p className="text-blue-100 text-sm">Enviado al +51 ••• ••• 123</p>
                </div>
                
                <form onSubmit={handleSubmitOtp} className="w-full max-w-xs space-y-4 text-app-text">
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value.replace(/\D/g, ''));
                      setError('');
                    }}
                    placeholder="000000"
                    className="w-full bg-white border-2 border-transparent focus:border-app-success rounded-2xl py-4 text-center text-3xl font-mono tracking-widest outline-none shadow-inner"
                    autoFocus
                  />
                  {error && (
                    <p className="text-red-300 text-center text-xs font-bold flex items-center justify-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {error}
                    </p>
                  )}
                  <button 
                    type="submit"
                    disabled={otpCode.length < 6}
                    className="w-full bg-app-success text-white py-4 rounded-2xl font-bold hover:bg-green-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Confirmar Código
                  </button>
                </form>
              </motion.div>
            )}

            {verificationStep === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-4 gap-4 text-center"
              >
                <div className="bg-app-success p-4 rounded-full shadow-lg shadow-app-success/40">
                  <CheckCircle2 className="w-12 h-12 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-white">¡Dispositivo Vinculado!</h3>
                  <p className="text-blue-100 text-sm">Tu seguridad ahora es de grado bancario.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-app-card border border-app-border p-6 rounded-2xl shadow-sm">
            <div className="flex items-center gap-4">
              <div className={cn("p-3 rounded-xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <div>
                <p className="text-xs font-semibold text-app-muted uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-bold text-app-text mt-1">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* External Store Launch Card */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10">
            <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
              <ShoppingBag className="w-6 h-6 text-blue-300" />
            </div>
            <h3 className="text-xl font-bold mb-2">Simulación Real (GeoStore)</h3>
            <p className="text-slate-300 text-sm mb-6 max-w-[240px]">
              Prueba la protección en una plataforma de e-commerce externa simulada.
            </p>
          </div>
          <Link 
            to="/e-comerse" 
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 bg-white text-slate-900 py-3 rounded-xl font-bold text-center hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
          >
            Abrir GeoStore <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Quick Actions / Configuration Summary */}
        <div className="bg-app-card border border-app-border rounded-2xl overflow-hidden flex flex-col h-full">
          <div className="p-6 border-b border-app-border flex justify-between items-center">
            <h2 className="font-bold flex items-center gap-2">
              <Map className="w-5 h-5 text-app-accent" />
              Configuración de Regiones
            </h2>
            <Link to="/settings" className="text-xs text-app-accent font-medium hover:underline flex items-center gap-1">
              Editar <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="p-6 flex-1 flex flex-col justify-center">
            <div className="flex flex-wrap gap-2">
              {config.departamentosPermitidos.length === 0 ? (
                <p className="text-sm text-app-muted italic">No has definido regiones permitidas todavía.</p>
              ) : (
                config.departamentosPermitidos.map(dept => (
                  <span key={dept} className="px-3 py-1.5 bg-app-success/10 border border-app-success/20 text-app-success rounded-full text-xs font-medium">
                    {formatDeptName(dept)}
                  </span>
                ))
              )}
            </div>
            {config.departamentosBloqueados.length > 0 && (
              <div className="mt-6">
                <p className="text-[10px] font-bold text-app-muted uppercase tracking-wider mb-3">Bloqueados Directamente</p>
                <div className="flex flex-wrap gap-2">
                  {config.departamentosBloqueados.map(dept => (
                    <span key={dept} className="px-3 py-1.5 bg-app-danger/10 border border-app-danger/20 text-app-danger rounded-full text-xs font-medium">
                      {formatDeptName(dept)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-app-card border border-app-border rounded-2xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-app-border flex justify-between items-center">
            <h2 className="font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-app-accent" />
              Actividad Reciente
            </h2>
            <Link to="/history" className="text-xs text-app-accent font-medium hover:underline flex items-center gap-1">
              Ver Todo <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-app-border">
            {recentActivity.length === 0 ? (
              <div className="p-12 text-center">
                <Clock className="w-10 h-10 text-app-border mx-auto mb-3" />
                <p className="text-sm text-app-muted">Sin actividad reciente registrada.</p>
              </div>
            ) : (
              recentActivity.map((tx) => (
                <div key={tx.id} className="p-4 hover:bg-black/5 transition-colors flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      tx.estado === 'aprobado' || tx.estado === 'otp_verificado' ? 'bg-app-success' : 'bg-app-danger'
                    )} />
                    <div>
                      <p className="text-sm font-semibold">{formatDeptName(tx.departamento)}</p>
                      <p className="text-[10px] text-app-muted">
                        {format(new Date(tx.fecha), "d MMM, HH:mm", { locale: es })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-bold italic">S/ {tx.monto.toFixed(2)}</p>
                    <p className={cn(
                      "text-[9px] font-bold uppercase",
                      tx.estado === 'aprobado' || tx.estado === 'otp_verificado' ? 'text-app-success' : 'text-app-danger'
                    )}>
                      {tx.estado}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
