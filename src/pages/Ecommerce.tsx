import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Star, ShieldCheck, CreditCard, ChevronRight, X, Loader2, StarHalf } from 'lucide-react';
import { cn } from '../lib/utils';
import { PaymentGateway } from '../components/PaymentGateway.tsx';
import { DEPARTAMENTOS_PERU } from '../types';
import { formatDeptName } from '../lib/utils';
import { MapPin } from 'lucide-react';


interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  rating: number;
  image: string;
  category: string;
}

// Helper to render stars
const RatingStars: React.FC<{ rating: number }> = ({ rating }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  
  return (
    <div className="flex items-center gap-0.5 text-app-warning">
      {[...Array(fullStars)].map((_, i) => (
        <Star key={i} className="w-3 h-3 fill-current" />
      ))}
      {hasHalfStar && <StarHalf className="w-3 h-3 fill-current" />}
      {[...Array(5 - Math.ceil(rating))].map((_, i) => (
        <Star key={i + 5} className="w-3 h-3 opacity-20" />
      ))}
      <span className="ml-1.5 text-[10px] font-bold text-app-muted">{rating}</span>
    </div>
  );
};

const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'SmartWatch Ultra Z',
    price: 1299.90,
    description: 'Reloj inteligente con GPS y monitor de salud avanzado.',
    rating: 4.8,
    image: '/products/smartwatch.png',
    category: 'Tecnología'
  },
  {
    id: '2',
    name: 'Auriculares Pro Max',
    price: 849.00,
    description: 'Cancelación de ruido activa y sonido de alta fidelidad.',
    rating: 4.9,
    image: '/products/headphones.png',
    category: 'Audio'
  },
  {
    id: '3',
    name: 'Cámara Mirrorless X5',
    price: 3450.00,
    description: 'Captura momentos inolvidables con calidad profesional.',
    rating: 4.7,
    image: '/products/camera.png',
    category: 'Fotografía'
  },
  {
    id: '4',
    name: 'Tablet Air 12"',
    price: 2100.00,
    description: 'La herramienta perfecta para tu creatividad.',
    rating: 4.6,
    image: '/products/tablet.png',
    category: 'Tecnología'
  }
];

export const Ecommerce: React.FC = () => {
  const { config } = useApp();
  const [cart, setCart] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [simulatedRegion, setSimulatedRegion] = useState(DEPARTAMENTOS_PERU[14]); // Initial fallback to Lima

  // Synchronize initial region with permitidos
  React.useEffect(() => {
    if (config && config.departamentosPermitidos.length > 0) {
      setSimulatedRegion(config.departamentosPermitidos[0]);
    }
  }, [config]);

  
  if (!config) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-app-accent" />
        <p className="font-medium animate-pulse">Sincronizando seguridad...</p>
      </div>
    );
  }

  const handleGoBack = () => {
    // Try to close, if it fails (not opened by script), navigate home
    const canClose = window.opener || window.history.length === 1;
    if (canClose) {
      window.close();
    } else {
      window.location.href = '/';
    }
  };
  
  const totalPrice = cart.reduce((sum, p) => sum + p.price, 0);

  const addToCart = (product: Product) => {
    setCart([...cart, product]);
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 min-h-screen bg-slate-50/50 pb-20">
      {/* Hero Storefront */}
      <div className="relative h-48 rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 flex items-center px-8 md:px-12">
        <div className="absolute top-4 right-4 z-20">
          <button 
            onClick={handleGoBack} 
            className="text-white/80 hover:text-white text-xs font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all backdrop-blur-md border border-white/10 flex items-center gap-2"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            Volver a GeoSecure Pay
          </button>
        </div>
        <div className="relative z-10 text-white max-w-lg">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">GeoStore Simulation</h1>
          <p className="text-blue-100 text-sm md:text-base">
            Prueba la seguridad de <span className="font-bold text-app-success">GeoSecure Pay</span> en una tienda real.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-[0.03] flex items-center justify-end pr-12">
            <ShoppingBag size={300} />
        </div>

        {/* Region Selector in Hero */}
        <div className="absolute right-8 md:right-12 bottom-0 translate-y-1/2 z-20">
          <div className="bg-white p-4 rounded-2xl shadow-xl border border-app-border min-w-[240px] animate-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-app-accent animate-pulse" />
                <span className="text-[10px] font-bold text-app-muted uppercase tracking-wider">Ubicación de Simulación</span>
             </div>
             <div className="relative">
                <select 
                  value={simulatedRegion}
                  onChange={(e) => setSimulatedRegion(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-app-accent font-bold text-sm text-app-text appearance-none cursor-pointer transition-all hover:bg-slate-100"
                >
                  {DEPARTAMENTOS_PERU.map(dept => (
                    <option key={dept} value={dept}>
                      {formatDeptName(dept)}
                    </option>
                  ))}
                </select>
                <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-app-muted rotate-90 pointer-events-none" />
             </div>
             <p className="text-[9px] text-app-muted mt-2 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-app-accent" />
                Detector de GeoSecure Pay activo
             </p>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-app-text">Productos Destacados</h2>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-app-accent/10 text-app-accent rounded-full text-xs font-semibold">Trend</span>
            <span className="px-3 py-1 bg-app-success/10 text-app-success rounded-full text-xs font-semibold">New</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.map(product => (
            <div key={product.id} className="group bg-app-card rounded-2xl border border-app-border overflow-hidden hover:shadow-xl hover:shadow-app-accent/5 transition-all duration-300">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-[10px] font-bold text-app-text uppercase tracking-wider">
                  {product.category}
                </div>
              </div>
              <div className="p-4">
                <div className="mb-1">
                  <RatingStars rating={product.rating} />
                </div>
                <h3 className="font-bold text-app-text mb-1 truncate">{product.name}</h3>
                <p className="text-xs text-app-muted line-clamp-2 mb-4 h-8">{product.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-app-text">S/ {product.price.toFixed(2)}</span>
                  <button 
                    onClick={() => addToCart(product)}
                    className="p-2 bg-app-accent text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust Banner */}
      <div className="bg-app-success/5 border border-app-success/20 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
        <div className="w-12 h-12 bg-app-success/20 rounded-full flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6 text-app-success" />
        </div>
        <div>
          <h4 className="font-bold text-app-text">Transacción Protegida</h4>
          <p className="text-sm text-app-muted">Esta tienda utiliza <strong>GeoSecure Pay</strong>. Tus compras están validadas por ubicación geográfica para prevenir fraude.</p>
        </div>
      </div>

      {/* Cart Sidebar */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-app-accent" />
                Tu Carrito ({cart.length})
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-app-muted">
                   <ShoppingBag className="w-12 h-12 mb-4 opacity-20" />
                   <p>El carrito está vacío</p>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex gap-4 p-3 rounded-xl border border-gray-100 hover:border-app-accent/20 transition-colors">
                    <img src={item.image} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                      <p className="text-xs text-app-muted">{item.category}</p>
                      <div className="mt-1 font-mono font-bold text-app-accent text-sm">S/ {item.price.toFixed(2)}</div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="font-mono">S/ {totalPrice.toFixed(2)}</span>
                </div>
                <button 
                   onClick={() => setIsCheckoutOpen(true)}
                   className="w-full bg-app-accent text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-app-accent/20"
                >
                  Continuar a la Caja
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Wrapper */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setIsCheckoutOpen(false)} />
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
             <div className="flex flex-col md:flex-row h-[600px] max-h-[90vh]">
                {/* Summary Section */}
                <div className="w-full md:w-80 bg-gray-50 p-8 border-r border-gray-100 overflow-auto">
                   <h3 className="font-bold text-app-text mb-6">Resumen del Pedido</h3>
                   <div className="space-y-4 mb-8">
                      {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-app-muted truncate pr-2">{item.name}</span>
                          <span className="font-mono whitespace-nowrap">S/ {item.price.toFixed(2)}</span>
                        </div>
                      ))}
                   </div>
                   <div className="pt-4 border-t border-gray-200">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span className="font-mono text-app-accent">S/ {totalPrice.toFixed(2)}</span>
                      </div>
                   </div>
                </div>

                {/* Shipping & Payment Section */}
                <div className="flex-1 p-8 flex flex-col justify-between overflow-auto">

                   <div className="space-y-4">
                      <div className="mb-4">
                        <h2 className="text-2xl font-bold mb-2 flex items-center gap-3">
                           <CreditCard className="text-app-accent" />
                           Pasarela de Pago
                        </h2>
                        <p className="text-sm text-app-muted">Completa tus datos para procesar la transacción de forma segura.</p>
                      </div>

                      <PaymentGateway 
                        amount={totalPrice} 
                        simulatedRegion={simulatedRegion}
                        onSuccess={() => {
                          setCart([]);
                          setIsCheckoutOpen(false);
                          setIsCartOpen(false);
                        }}
                      />

                      <button 
                        onClick={() => setIsCheckoutOpen(false)}
                        className="w-full py-3 text-app-muted text-sm hover:text-app-text transition-colors"
                      >
                        Cancelar y volver
                      </button>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};
