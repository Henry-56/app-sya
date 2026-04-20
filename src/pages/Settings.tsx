import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { DEPARTAMENTOS_PERU } from '../types';
import { Shield, CheckCircle2, XCircle, Info, Map as MapIcon } from 'lucide-react';
import { PeruMap } from '../components/PeruMap';
import { formatDeptName } from '../lib/utils';

export const Settings: React.FC = () => {
  const { config, updateConfig } = useApp();
  const [permitidos, setPermitidos] = useState<string[]>([]);
  const [bloqueados, setBloqueados] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (config) {
      setPermitidos(config.departamentosPermitidos);
      setBloqueados(config.departamentosBloqueados);
    }
  }, [config]);

  const handleToggle = (dept: string, listType: 'permitidos' | 'bloqueados') => {
    setIsSaved(false);
    if (listType === 'permitidos') {
      if (permitidos.includes(dept)) {
        setPermitidos(permitidos.filter(d => d !== dept));
      } else {
        setPermitidos([...permitidos, dept]);
        setBloqueados(bloqueados.filter(d => d !== dept)); // Remove from other list
      }
    } else {
      if (bloqueados.includes(dept)) {
        setBloqueados(bloqueados.filter(d => d !== dept));
      } else {
        setBloqueados([...bloqueados, dept]);
        setPermitidos(permitidos.filter(d => d !== dept)); // Remove from other list
      }
    }
  };

  const handleBlockAll = () => {
    setIsSaved(false);
    setBloqueados([...DEPARTAMENTOS_PERU]);
    setPermitidos([]);
  };

  const handlePermitAll = () => {
    setIsSaved(false);
    setPermitidos([...DEPARTAMENTOS_PERU]);
    setBloqueados([]);
  };

  const handleSave = () => {
    updateConfig({
      departamentosPermitidos: permitidos,
      departamentosBloqueados: bloqueados
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app-text">Configuración de Regiones</h1>
        <p className="text-app-muted mt-1 text-sm">Define desde qué departamentos permites o bloqueas transacciones.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Map Section */}
        <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-4">
          <div className="bg-app-card rounded-2xl border border-app-border p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-app-muted flex items-center gap-2 mb-6">
              <MapIcon className="w-4 h-4" />
              Vista de Mapa
            </h2>
            <PeruMap 
              permitidos={permitidos} 
              bloqueados={bloqueados} 
              onToggle={handleToggle}
            />
          </div>
          
          <div className="bg-app-accent/10 border border-app-accent/20 rounded-xl p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-app-accent mt-0.5 flex-shrink-0" />
            <div className="text-sm text-app-text">
              <p className="font-medium mb-1 text-app-accent text-xs uppercase tracking-wider">¿Cómo gestionar?</p>
              <p className="text-app-muted text-xs leading-relaxed">
                Usa el mapa para una gestión rápida o la lista de abajo para un control detallado. 
                Recuerda <span className="text-app-text font-bold uppercase">Guardar Cambios</span> al finalizar.
              </p>
            </div>
          </div>
        </div>

        {/* List Section */}
        <div className="lg:col-span-12 xl:col-span-7">
          <div className="bg-app-card rounded-2xl border border-app-border flex flex-col overflow-hidden h-full">
            <div className="px-6 py-5 border-b border-app-border flex flex-col md:flex-row justify-between items-center bg-black/5 gap-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-app-muted flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Gestión por Listado
              </h2>
              
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handlePermitAll}
                  className="px-3 py-1.5 bg-app-success/10 text-app-success text-[10px] font-bold uppercase rounded-lg hover:bg-app-success/20 transition-colors border border-app-success/20"
                >
                  Permitir Todos
                </button>
                <button
                  onClick={handleBlockAll}
                  className="px-3 py-1.5 bg-app-danger/10 text-app-danger text-[10px] font-bold uppercase rounded-lg hover:bg-app-danger/20 transition-colors border border-app-danger/20"
                >
                  Bloquear Todos
                </button>
                <div className="w-px h-6 bg-app-border mx-1 hidden md:block" />
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-app-accent text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors border border-transparent active:scale-95 cursor-pointer shadow-lg shadow-app-accent/20"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>

            <div className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-app-border border-b border-app-border">
                <div className="p-4 font-semibold text-xs uppercase tracking-wider text-app-muted text-center">Departamento</div>
                <div className="p-4 font-semibold text-xs uppercase tracking-wider text-app-success text-center hidden md:block">Permitir</div>
                <div className="p-4 font-semibold text-xs uppercase tracking-wider text-app-danger text-center hidden md:block">Bloquear</div>
              </div>

              <div className="divide-y divide-black/5 max-h-[600px] overflow-y-auto">
                {DEPARTAMENTOS_PERU.map((dept) => (
                  <div key={dept} className="flex flex-col md:grid md:grid-cols-3 hover:bg-black/5 transition-colors p-4 gap-4 md:gap-0 md:p-0">
                    <div className="flex items-center justify-between md:justify-start font-medium text-app-text md:p-4">
                      <span>{formatDeptName(dept)}</span>
                      
                      {/* Mobile toggles inline */}
                      <div className="flex md:hidden items-center gap-6">
                        <div className="flex flex-col items-center gap-1.5">
                          <span className="text-[9px] font-bold text-app-success uppercase tracking-wider">Permitir</span>
                          <button
                            onClick={() => handleToggle(dept, 'permitidos')}
                            className={`relative w-12 h-6 rounded-full transition-colors ${permitidos.includes(dept) ? 'bg-app-success' : 'bg-slate-200'}`}
                          >
                            <span className={`absolute top-[2px] left-[2px] w-5 h-5 bg-white rounded-full transition-all shadow-sm ${permitidos.includes(dept) ? 'translate-x-6' : ''}`} />
                          </button>
                        </div>
                        <div className="flex flex-col items-center gap-1.5">
                          <span className="text-[9px] font-bold text-app-danger uppercase tracking-wider">Bloquear</span>
                          <button
                            onClick={() => handleToggle(dept, 'bloqueados')}
                            className={`relative w-12 h-6 rounded-full transition-colors ${bloqueados.includes(dept) ? 'bg-app-danger' : 'bg-slate-200'}`}
                          >
                            <span className={`absolute top-[2px] left-[2px] w-5 h-5 bg-white rounded-full transition-all shadow-sm ${bloqueados.includes(dept) ? 'translate-x-6' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Desktop view toggles */}
                    <div className="hidden md:flex p-4 justify-center items-center border-l border-app-border">
                      <button
                        onClick={() => handleToggle(dept, 'permitidos')}
                        className={`relative w-10 h-5 rounded-full transition-colors ${permitidos.includes(dept) ? 'bg-app-success' : 'bg-slate-200'}`}
                      >
                        <span className={`absolute top-[2px] left-[2px] w-4 h-4 bg-white rounded-full transition-all ${permitidos.includes(dept) ? 'translate-x-5' : ''}`} />
                      </button>
                    </div>
                    <div className="hidden md:flex p-4 justify-center items-center border-l border-app-border">
                      <button
                        onClick={() => handleToggle(dept, 'bloqueados')}
                        className={`relative w-10 h-5 rounded-full transition-colors ${bloqueados.includes(dept) ? 'bg-app-danger' : 'bg-slate-200'}`}
                      >
                        <span className={`absolute top-[2px] left-[2px] w-4 h-4 bg-white rounded-full transition-all ${bloqueados.includes(dept) ? 'translate-x-5' : ''}`} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {isSaved && (
              <div className="bg-app-success/10 p-4 border-t border-app-success/20 text-app-success text-sm font-medium text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Configuración guardada exitosamente
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
