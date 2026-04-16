import React from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup
} from "react-simple-maps";
import { DEPARTAMENTOS_PERU } from '../types';

const geoUrl = "/assets/maps/peru-departments.geojson";

interface PeruMapProps {
  permitidos: string[];
  bloqueados: string[];
  onToggle?: (dept: string, type: 'permitidos' | 'bloqueados') => void;
}

export const PeruMap: React.FC<PeruMapProps> = ({ permitidos, bloqueados, onToggle }) => {
  const getFillColor = (name: string) => {
    const id = name.toUpperCase();
    if (permitidos.includes(id)) return "#00ba51"; // Interbank Green
    if (bloqueados.includes(id)) return "#ef4444"; // Danger Red
    return "#e5e7eb"; // Neutral light color
  };

  const handleClicked = (name: string) => {
    if (!onToggle) return;
    const id = name.toUpperCase();
    if (permitidos.includes(id)) {
      onToggle(id, 'bloqueados');
    } else if (bloqueados.includes(id)) {
      onToggle(id, 'permitidos');
    } else {
      onToggle(id, 'permitidos');
    }
  };

  return (
    <div className="w-full h-[400px] md:h-[500px] bg-sky-50 rounded-2xl overflow-hidden border border-app-border relative shadow-inner">
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-10 bg-app-card/90 backdrop-blur-md p-4 rounded-xl border border-app-border shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-[#00ba51]" />
          <span className="text-app-text font-bold text-xs">Permitido</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-app-danger" />
          <span className="text-app-text font-bold text-xs">Bloqueado</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-[#e5e7eb] border border-gray-300" />
          <span className="text-app-muted font-bold text-xs">Neutral</span>
        </div>
      </div>

      <ComposableMap
        projection="geoMercator"
        projectionConfig={{
          scale: 1800,
          center: [-75, -9.5]
        }}
        className="w-full h-full"
      >
        <ZoomableGroup center={[-75, -9.5]} zoom={1} minZoom={1} maxZoom={4}>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const name = geo.properties.NOMBDEP;
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onClick={() => handleClicked(name)}
                    style={{
                      default: {
                        fill: getFillColor(name),
                        stroke: "#ffffff",
                        strokeWidth: 0.5,
                        outline: "none"
                      },
                      hover: {
                        fill: "#3b82f6",
                        stroke: "#fff",
                        strokeWidth: 1,
                        outline: "none",
                        cursor: "pointer"
                      },
                      pressed: {
                        fill: "#2563eb",
                        stroke: "#fff",
                        strokeWidth: 1,
                        outline: "none"
                      }
                    }}
                  />
                )
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
};
