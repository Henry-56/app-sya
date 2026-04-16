export type TransactionStatus = 'aprobado' | 'bloqueado' | 'otp_requerido' | 'otp_verificado' | 'otp_fallido';

export interface User {
  id: string;
  email: string;
  password?: string; // Only for mock auth
}

export interface UserConfig {
  userId: string;
  departamentosPermitidos: string[];
  departamentosBloqueados: string[];
  limiteMonto?: number;
}

export interface Device {
  id: string;
  userId: string;
  nombre: string;
  esConfiable: boolean;
  userAgent: string;
}

export interface Transaction {
  id: string;
  userId: string;
  departamento: string;
  monto: number;
  tipo: 'online' | 'presencial';
  estado: TransactionStatus;
  fecha: string;
  deviceId: string;
}

export const DEPARTAMENTOS_PERU = [
  'AMAZONAS', 'ANCASH', 'APURIMAC', 'AREQUIPA', 'AYACUCHO', 'CAJAMARCA', 
  'CALLAO', 'CUSCO', 'HUANCAVELICA', 'HUANUCO', 'ICA', 'JUNIN', 
  'LA LIBERTAD', 'LAMBAYEQUE', 'LIMA', 'LORETO', 'MADRE DE DIOS', 
  'MOQUEGUA', 'PASCO', 'PIURA', 'PUNO', 'SAN MARTIN', 'TACNA', 
  'TUMBES', 'UCAYALI'
];
