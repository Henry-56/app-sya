import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      login(email);
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-app-text">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="text-app-accent flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Shield className="w-8 h-8" />
            GeoSecure Pay
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-app-muted">
          Control geográfico para tus transacciones
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-app-card py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-app-border">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm text-app-muted">
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-app-bg border border-app-border text-app-text px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-app-accent w-full"
                placeholder="ejemplo@correo.com"
              />
            </div>

            <div>
              <button
                type="submit"
                className="w-full bg-app-accent text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors border border-transparent"
              >
                Ingresar / Registrarse
              </button>
            </div>
          </form>
          
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-app-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-app-card text-app-muted text-xs uppercase tracking-wider">
                  MVP Demo - Sin contraseña
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
