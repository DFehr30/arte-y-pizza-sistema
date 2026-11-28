import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  ChefHat,
  Truck,
  Bike,
  Users,
  Package,
  CreditCard,
  QrCode,
  LogOut,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Search,
  Printer,
  MessageCircle,
  Phone,
  Eye,
  EyeOff,
  Lock,
  User,
  Copy,
  Check,
  Wifi,
  WifiOff,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  ClipboardList,
  ShoppingBag,
  Sparkles,
  Tag,
  Download,
  Flag,
  CheckSquare,
  Square,
  Edit3,
  Star,
} from 'lucide-react';

const WHATSAPP_EMPRESA = '50495800389';
const TELEFONO_EMPRESA = '+504 9580-0389';

const LS_STATE_KEY = 'arte_y_pizza_sistema_estado_v2';
const LS_ONLINE_KEY = 'arte_y_pizza_pedidos_online_v2';
const LS_CATALOGO_KEY = 'arte_y_pizza_catalogo_v2';
const LS_SESSION_KEY = 'arte_y_pizza_sesion_v1';
const LS_FB_KEY = 'arte_y_pizza_firebase_url';
const LS_APP1_KEY = 'arte_y_pizza_app1_url';
const CHANNEL_NAME = 'arte_y_pizza_sync_v2';

const USUARIOS = [
  {
    usuario: 'gerencia',
    clave: 'arte2026',
    nombre: 'Francisco Javier Lanza',
    puesto: 'Gerente general',
    permisos: [
      'resumen',
      'caja',
      'cocina',
      'despacho',
      'motorista',
      'menu_promos',
      'clientes',
      'inventario',
      'cobros',
    ],
    esGerencia: true,
  },
  {
    usuario: 'finanzas',
    clave: 'finanzas2026',
    nombre: 'Francisco Alejandro Lanza',
    puesto: 'Coordinador de operaciones y finanzas',
    permisos: ['resumen', 'caja', 'clientes', 'inventario', 'cobros'],
    esGerencia: false,
  },
  {
    usuario: 'ventas',
    clave: 'ventas2026',
    nombre: 'Valeria Reyes',
    puesto: 'Jefa de ventas (control de pedidos)',
    permisos: ['resumen', 'caja', 'despacho', 'menu_promos', 'clientes'],
    esGerencia: false,
  },
  {
    usuario: 'cocina',
    clave: 'cocina2026',
    nombre: 'Marco Antonio Cruz',
    puesto: 'Jefe de cocina',
    permisos: ['cocina', 'inventario'],
    esGerencia: false,
  },
  {
    usuario: 'motorista',
    clave: 'ruta2026',
    nombre: 'Carlos Hernández',
    puesto: 'Repartidor a domicilio',
    permisos: ['motorista'],
    esGerencia: false,
  },
];

const DEFAULT_CATALOGO = [
  {
    id: 'combo_duo',
    nombre: '2 Pizzas Personales (8")',
    descripcion: 'Dos pizzas artesanales de 8" recién horneadas con masa fermentada 48 h. Ideales para compartir.',
    categoria: 'Promos',
    imagen: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 142,
    masVendido: true,
    descuentoPct: 25,
    disponible: true,
    esCombo: true,
    precios: { Único: 310 },
    especialidades: [
      'Pepperoni y Margarita',
      'Doble Pepperoni',
      'Jamón y Pollo con Hongos',
      'Especial Saludable y Margarita',
    ],
  },
  {
    id: 'combo_familiar',
    nombre: 'Combo Familiar Arte y Pizza',
    descripcion: '1 Pizza Familiar (12") + 1 Pizza Personal (8") + bebida familiar de 2 litros.',
    categoria: 'Combos',
    imagen: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 96,
    masVendido: true,
    descuentoPct: 20,
    disponible: true,
    esCombo: true,
    precios: { Único: 450 },
    especialidades: [
      'Suprema (12") + Margarita (8")',
      'Pepperoni (12") + Cuatro Quesos (8")',
      'Pollo y Hongos (12") + Pepperoni (8")',
    ],
  },
  {
    id: 'pepperoni',
    nombre: 'Pepperoni de la Casa',
    descripcion: 'Generosa capa de pepperoni dorado sobre mozzarella fundida, salsa natural y borde crujiente.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 215,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    esCombo: false,
    precios: { '8"': 165, '10"': 235, '12"': 315 },
  },
  {
    id: 'margarita',
    nombre: 'Margarita Artesanal',
    descripcion: 'Masa fermentada 48 horas, salsa de tomate natural, mozzarella fresca y hojas de albahaca.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 88,
    masVendido: false,
    descuentoPct: 15,
    disponible: true,
    esCombo: false,
    precios: { '8"': 145, '10"': 210, '12"': 285 },
  },
  {
    id: 'suprema',
    nombre: 'Suprema Arte y Pizza',
    descripcion: 'Pepperoni, jamón, carne sazonada, chile dulce, cebolla y hongos frescos sobre mozzarella.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 134,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    esCombo: false,
    precios: { '8"': 185, '10"': 265, '12"': 350 },
  },
  {
    id: 'pollo_hongos',
    nombre: 'Pollo y Hongos',
    descripcion: 'Pechuga de pollo horneada, hongos laminados, queso mozzarella y un toque de orégano.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 64,
    masVendido: false,
    descuentoPct: 10,
    disponible: true,
    esCombo: false,
    precios: { '8"': 175, '10"': 250, '12"': 330 },
  },
  {
    id: 'cuatro_quesos',
    nombre: 'Cuatro Quesos',
    descripcion: 'Mezcla cremosa de mozzarella, parmesano, provolone y queso cheddar suave.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=640&q=80',
    rating: 4.6,
    resenas: 53,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    esCombo: false,
    precios: { '8"': 170, '10"': 245, '12"': 325 },
  },
  {
    id: 'saludable',
    nombre: 'Especial Saludable',
    descripcion: 'Receta ligera baja en grasa y sal con vegetales frescos y mozzarella seleccionada.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 71,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    esCombo: false,
    precios: { '8"': 155, '10"': 220, '12"': 295 },
  },
];

const REPARTIDORES = [
  'Carlos Hernández (Moto 1)',
  'Luis Mejía (Moto 2)',
  'Ruta Escolar Directa',
  'Camión Refrigerado (Envío Nacional)',
];

const CANALES = [
  'Particular',
  'Escuela contado',
  'Escuela crédito',
  'Mayorista',
  'PedidosYa',
  'Evento en vivo',
];

const CAUSAS_FALLA_COCINA = [
  'Masa rota / descartada',
  'Pizza sobrecocida / reproceso',
  'Faltó ingrediente',
];

function precioConDescuento(precioBase, descuentoPct) {
  const pct = Math.min(80, Math.max(0, Number(descuentoPct) || 0));
  if (!pct) return Number(precioBase || 0);
  return Math.round(Number(precioBase || 0) * (1 - pct / 100));
}

function createInitialState() {
  const now = Date.now();
  return {
    updatedAt: now,
    nextOrderNum: 109,
    masaDisponible: 64,
    limpiezaCocina: {
      mesas: false,
      utensilios: false,
      horno: false,
      verificadoPor: '',
      hora: '',
    },
    fallasCocina: [
      {
        id: 'FAL-01',
        orderId: 105,
        causa: 'Masa rota / descartada',
        nota: 'Se reemplazó base antes de armar',
        registradoPor: 'Marco Antonio Cruz',
        hora: '11:20 AM',
      },
    ],
    correccionesConteo: 0,
    pedidos: [
      {
        id: 105,
        cliente: 'María José Pineda',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Col. Lomas del Guijarro, Casa 14',
        canal: 'Particular',
        metodoPago: 'Transferencia bancaria',
        esCredito: false,
        aprobadoPrimera: true,
        items: [
          { nombre: 'Pepperoni de la Casa', tamano: '12"', cantidad: 1, precio: 315 },
          { nombre: 'Margarita Artesanal', tamano: '10"', cantidad: 1, precio: 179 },
        ],
        subtotal: 494,
        isv: 74.1,
        total: 568.1,
        estado: 'entregado',
        motorista: 'Carlos Hernández (Moto 1)',
        hora: '11:15 AM',
        creadoEn: now - 75 * 60000,
        registradoPor: 'Valeria Reyes',
      },
      {
        id: 106,
        cliente: 'Escuela Bilingüe Del Valle',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Col. Florencia Norte, Portón 2',
        canal: 'Escuela crédito',
        metodoPago: 'Crédito (1 semana)',
        esCredito: true,
        aprobadoPrimera: true,
        notas: 'Empaque individual pieza por pieza',
        items: [{ nombre: 'Especial Saludable', tamano: '8"', cantidad: 30, precio: 155 }],
        subtotal: 4650,
        isv: 697.5,
        total: 5347.5,
        estado: 'en_camino',
        motorista: 'Ruta Escolar Directa',
        hora: '11:40 AM',
        creadoEn: now - 35 * 60000,
        registradoPor: 'Valeria Reyes',
      },
      {
        id: 107,
        cliente: 'Pedido PedidosYa #8841',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Col. Tepeyac, Edificio Plaza',
        canal: 'PedidosYa',
        metodoPago: 'Pago en plataforma (2 sem — sin POS)',
        esCredito: true,
        aprobadoPrimera: true,
        items: [{ nombre: 'Suprema Arte y Pizza', tamano: '10"', cantidad: 2, precio: 265 }],
        subtotal: 530,
        isv: 79.5,
        total: 609.5,
        estado: 'listo',
        motorista: '',
        hora: '12:05 PM',
        creadoEn: now - 18 * 60000,
        registradoPor: 'Valeria Reyes',
      },
      {
        id: 108,
        cliente: 'Roberto Cáceres',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Res. Las Uvas, Bloque C',
        canal: 'Particular',
        metodoPago: 'Efectivo',
        esCredito: false,
        aprobadoPrimera: true,
        items: [
          { nombre: 'Cuatro Quesos', tamano: '10"', cantidad: 1, precio: 245 },
          { nombre: 'Pollo y Hongos', tamano: '10"', cantidad: 1, precio: 225 },
        ],
        subtotal: 470,
        isv: 70.5,
        total: 540.5,
        estado: 'en_cocina',
        motorista: '',
        hora: '12:18 PM',
        creadoEn: now - 9 * 60000,
        registradoPor: 'Valeria Reyes',
      },
    ],
    clientes: [
      {
        id: 'CL-01',
        nombre: 'Distribuidora Nacional Express',
        tipo: 'Mayorista',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Bodega Central, salida a SPS (50 puntos)',
        rtn: '08019015442108',
        condicionPago: 'Crédito (2-6 semanas)',
        notas: ['Lote habitual ~220 cajas surtidas (8", 10", 12"). Programar 3 días antes.'],
      },
      {
        id: 'CL-02',
        nombre: 'Escuela Bilingüe Del Valle',
        tipo: 'Escuela crédito',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Col. Florencia Norte, Portón 2',
        rtn: '08019008112233',
        condicionPago: 'Crédito (1 semana)',
        notas: ['Pizzas saludables empacadas individualmente pieza por pieza.'],
      },
      {
        id: 'CL-03',
        nombre: 'Instituto San Ángel',
        tipo: 'Escuela contado',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Blvd. Morazán, contiguo a parqueo sur',
        rtn: '08019011998877',
        condicionPago: 'Transferencia bancaria',
        notas: ['Pide los viernes de actividades escolares. Empaque individual.'],
      },
      {
        id: 'CL-04',
        nombre: 'Hotel Plaza Colonial Comayagua',
        tipo: 'Mayorista',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Centro Histórico, Comayagua',
        rtn: '03019014778899',
        condicionPago: 'Crédito (2-6 semanas)',
        notas: ['Envío por camión refrigerado los jueves.'],
      },
      {
        id: 'CL-05',
        nombre: 'Eventos Elegantes HN (Boda Familia Soto)',
        tipo: 'Evento en vivo',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Hacienda El Trapiche, Tegucigalpa',
        rtn: '',
        condicionPago: 'Anticipo 50% + Saldo',
        notas: ['Menú temático en colores dorado y verde oliva. Estación en vivo para 120 invitados.'],
      },
      {
        id: 'CL-06',
        nombre: 'Plataforma PedidosYa',
        tipo: 'PedidosYa',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Recolección en cocina por repartidor app',
        rtn: '08019020123456',
        condicionPago: 'Pago en plataforma (2 sem — sin POS)',
        notas: ['No cobrar con terminal POS en local.'],
      },
      {
        id: 'CL-07',
        nombre: 'María José Pineda',
        tipo: 'Particular',
        telefono: TELEFONO_EMPRESA,
        direccion: 'Col. Lomas del Guijarro, Casa 14',
        rtn: '',
        condicionPago: 'Efectivo',
        notas: ['Cliente frecuente de fines de semana. Le gusta bien dorada.'],
      },
    ],
    inventario: [
      { id: 'INV-01', nombre: 'Harina de trigo (Sacos 50 lb)', zona: 'Bodega (secos)', proveedor: 'Indalcen', stock: 3, minimo: 5, unidad: 'sacos', vence: '2027-02-15' },
      { id: 'INV-02', nombre: 'Salsa de tomate natural (Galones)', zona: 'Bodega (secos)', proveedor: 'PriceSmart', stock: 8, minimo: 4, unidad: 'gal', vence: '2027-01-20' },
      { id: 'INV-03', nombre: 'Levadura seca y sal', zona: 'Bodega (secos)', proveedor: 'Indalcen', stock: 6, minimo: 3, unidad: 'paq', vence: '2027-04-10' },
      { id: 'INV-04', nombre: 'Aceite de oliva / vegetal', zona: 'Bodega (secos)', proveedor: 'PriceSmart', stock: 4, minimo: 3, unidad: 'gal', vence: '2027-03-01' },
      { id: 'INV-05', nombre: 'Queso mozzarella rallado (Bolsas 5 lb)', zona: 'Congelador (fríos)', proveedor: 'PriceSmart', stock: 4, minimo: 6, unidad: 'bolsas', vence: '2026-12-18' },
      { id: 'INV-06', nombre: 'Pepperoni rebanado (Paquetes)', zona: 'Congelador (fríos)', proveedor: 'PriceSmart', stock: 9, minimo: 5, unidad: 'paq', vence: '2026-12-28' },
      { id: 'INV-07', nombre: 'Jamón y carnes frías', zona: 'Congelador (fríos)', proveedor: 'Distribuidor Local', stock: 5, minimo: 4, unidad: 'paq', vence: '2026-12-12' },
      { id: 'INV-08', nombre: 'Cajas de cartón 8" (Personal)', zona: 'Estante de cajas', proveedor: 'Distribuidor Local', stock: 45, minimo: 50, unidad: 'uds', vence: 'N/A' },
      { id: 'INV-09', nombre: 'Cajas de cartón 10" (Mediana)', zona: 'Estante de cajas', proveedor: 'Distribuidor Local', stock: 120, minimo: 60, unidad: 'uds', vence: 'N/A' },
      { id: 'INV-10', nombre: 'Cajas de cartón 12" (Familiar)', zona: 'Estante de cajas', proveedor: 'Distribuidor Local', stock: 85, minimo: 50, unidad: 'uds', vence: 'N/A' },
    ],
    cobros: [
      {
        id: 'CXC-201',
        factura: '000-001-01-000481',
        cliente: 'Distribuidora Nacional Express',
        tipo: 'Mayorista (2-6 sem)',
        telefono: WHATSAPP_EMPRESA,
        montoTotal: 48500,
        montoPagado: 0,
        vencimiento: '2026-11-15',
        diasAtraso: 12,
        estado: 'vencido',
      },
      {
        id: 'CXC-202',
        factura: '000-001-01-000492',
        cliente: 'Escuela Bilingüe Del Valle',
        tipo: 'Escuela crédito (1 sem)',
        telefono: WHATSAPP_EMPRESA,
        montoTotal: 5347.5,
        montoPagado: 0,
        vencimiento: '2026-11-30',
        diasAtraso: 0,
        estado: 'por_vencer',
      },
      {
        id: 'CXC-203',
        factura: 'LIQ-PY-2026-11',
        cliente: 'Plataforma PedidosYa',
        tipo: 'PedidosYa (2 sem)',
        telefono: WHATSAPP_EMPRESA,
        montoTotal: 8420,
        montoPagado: 0,
        vencimiento: '2026-12-04',
        diasAtraso: 0,
        estado: 'al_dia',
      },
      {
        id: 'CXC-204',
        factura: '000-001-01-000488',
        cliente: 'Hotel Plaza Colonial Comayagua',
        tipo: 'Mayorista (2-6 sem)',
        telefono: WHATSAPP_EMPRESA,
        montoTotal: 16200,
        montoPagado: 6200,
        vencimiento: '2026-11-22',
        diasAtraso: 5,
        estado: 'vencido',
      },
      {
        id: 'CXC-205',
        factura: '000-001-01-000475',
        cliente: 'Eventos Elegantes HN (Saldo Boda)',
        tipo: 'Evento en vivo',
        telefono: WHATSAPP_EMPRESA,
        montoTotal: 14500,
        montoPagado: 14500,
        vencimiento: '2026-11-24',
        diasAtraso: 0,
        estado: 'pagado',
      },
    ],
  };
}

function createDemoOnlineOrder() {
  return {
    id: 'WEB-101',
    tipoSolicitud: 'normal',
    canal: 'Particular',
    cliente: 'Sofía Alejandra Matamoros',
    telefono: TELEFONO_EMPRESA,
    direccion: 'Col. Miramontes, 3ra calle, Casa 22',
    rtn: '',
    metodoPago: 'Transferencia bancaria',
    referenciaPago: '', // Vacío a propósito para demostrar alerta amarilla de transferencia en clase
    notas: 'Sin cebolla por favor',
    items: [
      { nombre: '2 Pizzas Personales (8")', tamano: 'Pepperoni y Margarita', cantidad: 1, precio: 233 },
      { nombre: 'Pepperoni de la Casa', tamano: '10"', cantidad: 1, precio: 235 },
    ],
    subtotal: 468,
    isv: 70.2,
    total: 538.2,
    estado: 'por_revisar',
    hora: '12:22 PM',
    fecha: 'Hoy',
    creadoEn: Date.now() - 120000,
  };
}

function cleanDbUrl(url) {
  if (!url) return '';
  return url.trim().replace(/\/+$/, '');
}

function formatL(num) {
  return `L ${Number(num || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function elapsedMinutes(ts, nowTick) {
  return Math.max(0, Math.floor((nowTick - (ts || nowTick)) / 60000));
}

export default function App() {
  // Auth session
  const [sesion, setSesion] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  });
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showDemoCreds, setShowDemoCreds] = useState(false);

  const [section, setSection] = useState('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core internal state
  const [state, setState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_STATE_KEY) || 'null');
      if (saved && saved.pedidos && saved.inventario) {
        return {
          ...createInitialState(),
          ...saved,
          limpiezaCocina: saved.limpiezaCocina || createInitialState().limpiezaCocina,
          fallasCocina: saved.fallasCocina || createInitialState().fallasCocina,
          correccionesConteo: saved.correccionesConteo ?? 0,
        };
      }
    } catch {}
    return createInitialState();
  });

  // Live synced Menu & Promos catalog (shared with App 1!)
  const [catalogo, setCatalogo] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_CATALOGO_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return DEFAULT_CATALOGO;
  });

  // Incoming online orders (from App 1)
  const [onlineOrders, setOnlineOrders] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_ONLINE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return [createDemoOnlineOrder()];
  });

  // Firebase & QR config
  const [fbUrl, setFbUrl] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromParam = cleanDbUrl(params.get('db') || '');
      if (fromParam) {
        localStorage.setItem(LS_FB_KEY, fromParam);
        return fromParam;
      }
      return cleanDbUrl(localStorage.getItem(LS_FB_KEY) || '');
    } catch {
      return '';
    }
  });
  const [app1Url, setApp1Url] = useState(() => {
    try {
      return (localStorage.getItem(LS_APP1_KEY) || '').trim();
    } catch {
      return '';
    }
  });
  const [showQrModal, setShowQrModal] = useState(false);
  const [tempFbUrl, setTempFbUrl] = useState(fbUrl);
  const [tempApp1Url, setTempApp1Url] = useState(app1Url);
  const [syncOk, setSyncOk] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const [nowTick, setNowTick] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const lastRemoteUpdateRef = useRef(state.updatedAt || 0);
  const prevPendingCountRef = useRef(0);

  // Resumen UI
  const [resumenFiltro, setResumenFiltro] = useState('todos');
  const [resumenBusqueda, setResumenBusqueda] = useState('');

  // Caja UI
  const [cajaSizes, setCajaSizes] = useState({});
  const [cajaCart, setCajaCart] = useState({});
  const [cajaCliente, setCajaCliente] = useState('');
  const [cajaTelefono, setCajaTelefono] = useState('');
  const [cajaDireccion, setCajaDireccion] = useState('');
  const [cajaRtn, setCajaRtn] = useState('');
  const [cajaCanal, setCajaCanal] = useState('Particular');
  const [cajaPago, setCajaPago] = useState('Efectivo');
  const [cajaNota, setCajaNota] = useState('');
  const [cajaError, setCajaError] = useState('');
  const [ticketOrder, setTicketOrder] = useState(null);

  // Cocina Falla Modal
  const [fallaModalOrder, setFallaModalOrder] = useState(null);
  const [fallaCausa, setFallaCausa] = useState(CAUSAS_FALLA_COCINA[0]);
  const [fallaNota, setFallaNota] = useState('');

  // Menu & Promos Editor Modal
  const [editItem, setEditItem] = useState(null);
  const [isNewItem, setIsNewItem] = useState(false);

  // Despacho & Motorista
  const [assignSelect, setAssignSelect] = useState({});
  const [motoristaActivo, setMotoristaActivo] = useState(REPARTIDORES[0]);

  // Clientes
  const [clienteFiltro, setClienteFiltro] = useState('Todos');
  const [clienteBusqueda, setClienteBusqueda] = useState('');
  const [perfilCliente, setPerfilCliente] = useState(null);
  const [nuevaNota, setNuevaNota] = useState('');
  const [showNuevoCliente, setShowNuevoCliente] = useState(false);
  const [ncNombre, setNcNombre] = useState('');
  const [ncTipo, setNcTipo] = useState('Particular');
  const [ncTel, setNcTel] = useState('');
  const [ncDir, setNcDir] = useState('');
  const [ncRtn, setNcRtn] = useState('');
  const [ncPago, setNcPago] = useState('Efectivo');

  // Inventario
  const [zonaFiltro, setZonaFiltro] = useState('Todas');
  const [showListaCompras, setShowListaCompras] = useState(false);
  const [entradaModal, setEntradaModal] = useState(null);
  const [entradaCant, setEntradaCant] = useState('5');
  const [entradaObs, setEntradaObs] = useState('Llegó completo y en buen estado');

  // Cobros
  const [pagoModal, setPagoModal] = useState(null);
  const [pagoMonto, setPagoMonto] = useState('');
  const [pagoMetodo, setPagoMetodo] = useState('Transferencia bancaria');

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    if (sesion && !sesion.permisos.includes(section)) {
      setSection(sesion.permisos[0]);
    }
    if (sesion?.usuario === 'motorista') {
      setMotoristaActivo('Carlos Hernández (Moto 1)');
    }
  }, [sesion, section]);

  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  // Save internal state locally + Firebase
  const updateState = useCallback(
    (updater) => {
      setState((prev) => {
        const nextBase = typeof updater === 'function' ? updater(prev) : updater;
        const next = { ...nextBase, updatedAt: Date.now() };
        lastRemoteUpdateRef.current = next.updatedAt;
        try {
          localStorage.setItem(LS_STATE_KEY, JSON.stringify(next));
        } catch {}
        if (fbUrl) {
          fetch(`${fbUrl}/sistema_estado_v2.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(next),
          }).catch(() => {});
        }
        return next;
      });
    },
    [fbUrl]
  );

  // Save Menu & Promos catalog locally + Firebase + BroadcastChannel (pushes live to App 1!)
  const updateCatalogo = useCallback(
    (updater) => {
      setCatalogo((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        try {
          localStorage.setItem(LS_CATALOGO_KEY, JSON.stringify(next));
        } catch {}
        try {
          const bc = new BroadcastChannel(CHANNEL_NAME);
          bc.postMessage({ type: 'catalogo_actualizado' });
          bc.close();
        } catch {}
        if (fbUrl) {
          fetch(`${fbUrl}/catalogo_menu_v2.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(next),
          }).catch(() => {});
        }
        return next;
      });
    },
    [fbUrl]
  );

  // Sync online order status back to App 1
  const syncOnlineOrderUpdate = useCallback(
    (orderId, patch) => {
      setOnlineOrders((prev) => {
        const updated = prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o));
        try {
          localStorage.setItem(LS_ONLINE_KEY, JSON.stringify(updated));
        } catch {}
        try {
          const bc = new BroadcastChannel(CHANNEL_NAME);
          bc.postMessage({ type: 'estado_actualizado', id: orderId });
          bc.close();
        } catch {}
        if (fbUrl) {
          fetch(`${fbUrl}/pedidos_online/${orderId}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
          }).catch(() => {});
        }
        return updated;
      });
    },
    [fbUrl]
  );

  // Poll Firebase
  const pollCloud = useCallback(async () => {
    if (fbUrl) {
      try {
        const [resOnline, resSys, resCat] = await Promise.all([
          fetch(`${fbUrl}/pedidos_online.json`),
          fetch(`${fbUrl}/sistema_estado_v2.json`),
          fetch(`${fbUrl}/catalogo_menu_v2.json`),
        ]);
        if (resOnline.ok) {
          const data = await resOnline.json();
          const list = data ? Object.values(data).filter(Boolean) : [];
          list.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
          setOnlineOrders(list);
          try {
            localStorage.setItem(LS_ONLINE_KEY, JSON.stringify(list));
          } catch {}
          setSyncOk(true);
        } else {
          setSyncOk(false);
        }

        if (resSys.ok) {
          const remoteSys = await resSys.json();
          if (
            remoteSys &&
            remoteSys.updatedAt &&
            remoteSys.updatedAt > lastRemoteUpdateRef.current
          ) {
            lastRemoteUpdateRef.current = remoteSys.updatedAt;
            setState({
              ...createInitialState(),
              ...remoteSys,
              limpiezaCocina: remoteSys.limpiezaCocina || createInitialState().limpiezaCocina,
              fallasCocina: remoteSys.fallasCocina || [],
              correccionesConteo: remoteSys.correccionesConteo ?? 0,
            });
            try {
              localStorage.setItem(LS_STATE_KEY, JSON.stringify(remoteSys));
            } catch {}
          }
        }

        if (resCat.ok) {
          const remoteCat = await resCat.json();
          if (Array.isArray(remoteCat) && remoteCat.length > 0) {
            setCatalogo(remoteCat);
            try {
              localStorage.setItem(LS_CATALOGO_KEY, JSON.stringify(remoteCat));
            } catch {}
          }
        }
      } catch {
        setSyncOk(false);
      }
    } else {
      try {
        const localOnline = JSON.parse(localStorage.getItem(LS_ONLINE_KEY) || '[]');
        if (Array.isArray(localOnline)) setOnlineOrders(localOnline);
      } catch {}
    }
  }, [fbUrl]);

  useEffect(() => {
    pollCloud();
    const interval = setInterval(pollCloud, 2500);
    let bc = null;
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = () => pollCloud();
    } catch {}
    const onStorage = (e) => {
      if (e.key === LS_ONLINE_KEY || e.key === LS_STATE_KEY || e.key === LS_CATALOGO_KEY) {
        pollCloud();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(interval);
      if (bc) bc.close();
      window.removeEventListener('storage', onStorage);
    };
  }, [pollCloud]);

  const pendingOnline = useMemo(
    () => onlineOrders.filter((o) => o.estado === 'por_revisar' || o.estado === 'correccion'),
    [onlineOrders]
  );

  useEffect(() => {
    if (pendingOnline.length > prevPendingCountRef.current && sesion) {
      showToast(`¡Llegó un nuevo pedido en línea a Caja! (${pendingOnline[0]?.id})`);
    }
    prevPendingCountRef.current = pendingOnline.length;
  }, [pendingOnline, sesion, showToast]);

  // Automatic channel rules in Caja (Option 3)
  const handleChangeCanalCaja = (nuevoCanal) => {
    setCajaCanal(nuevoCanal);
    if (nuevoCanal === 'PedidosYa') {
      setCajaPago('Pago en plataforma (2 sem — sin POS)');
    } else if (nuevoCanal === 'Escuela crédito') {
      setCajaPago('Crédito (1 semana)');
    } else if (nuevoCanal === 'Mayorista') {
      setCajaPago('Crédito (2-6 semanas)');
    } else if (nuevoCanal === 'Escuela contado') {
      setCajaPago('Transferencia bancaria');
    } else if (cajaPago === 'Pago en plataforma (2 sem — sin POS)') {
      setCajaPago('Efectivo');
    }
  };

  // Auth handlers
  const handleLogin = (e) => {
    e.preventDefault();
    const found = USUARIOS.find(
      (u) => u.usuario.toLowerCase() === loginUser.trim().toLowerCase() && u.clave === loginPass
    );
    if (!found) {
      setLoginError('Usuario o contraseña incorrectos. Verifica tus datos.');
      return;
    }
    setLoginError('');
    setSesion(found);
    setSection(found.permisos[0]);
    try {
      localStorage.setItem(LS_SESSION_KEY, JSON.stringify(found));
    } catch {}
    showToast(`Bienvenido, ${found.nombre}`);
  };

  const handleLogout = () => {
    setSesion(null);
    setLoginUser('');
    setLoginPass('');
    try {
      localStorage.removeItem(LS_SESSION_KEY);
    } catch {}
  };

  const handleResetDemo = async () => {
    const fresh = createInitialState();
    const freshOnline = [createDemoOnlineOrder()];
    updateState(fresh);
    updateCatalogo(DEFAULT_CATALOGO);
    setOnlineOrders(freshOnline);
    try {
      localStorage.setItem(LS_ONLINE_KEY, JSON.stringify(freshOnline));
    } catch {}
    if (fbUrl) {
      try {
        await fetch(`${fbUrl}/pedidos_online.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [freshOnline[0].id]: freshOnline[0] }),
        });
      } catch {}
    }
    showToast('Datos y promociones de demostración reiniciados');
  };

  // Create internal order helper
  const createInternalOrder = ({
    cliente,
    telefono,
    direccion,
    rtn = '',
    canal,
    metodoPago,
    items,
    subtotal,
    isv,
    total,
    onlineId = null,
    notas = '',
    aprobadoPrimera = true,
  }) => {
    const esCredito =
      canal === 'Escuela crédito' ||
      canal === 'Mayorista' ||
      canal === 'PedidosYa' ||
      metodoPago.toLowerCase().includes('crédito') ||
      metodoPago.toLowerCase().includes('plataforma');

    const esEscuela = canal === 'Escuela contado' || canal === 'Escuela crédito';
    const notaFinal = [
      esEscuela && !notas.toLowerCase().includes('empaque individual')
        ? 'Empaque individual pieza por pieza'
        : '',
      notas.trim(),
    ]
      .filter(Boolean)
      .join(' · ');

    let createdNum = state.nextOrderNum;

    updateState((prev) => {
      const orderNum = prev.nextOrderNum;
      createdNum = orderNum;
      const now = new Date();
      const newOrder = {
        id: orderNum,
        onlineId,
        cliente,
        telefono,
        direccion,
        rtn,
        canal,
        metodoPago,
        esCredito,
        aprobadoPrimera,
        items,
        subtotal,
        isv,
        total,
        notas: notaFinal,
        estado: 'en_cocina',
        motorista: '',
        hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
        creadoEn: Date.now(),
        registradoPor: sesion?.nombre || 'Caja',
      };

      const totalPizzas = items.reduce((a, i) => a + (i.cantidad || 1), 0);
      const nextInv = prev.inventario.map((inv) => {
        let used = 0;
        items.forEach((it) => {
          if (inv.id === 'INV-08' && String(it.tamano).includes('8"')) used += it.cantidad;
          if (inv.id === 'INV-09' && String(it.tamano).includes('10"')) used += it.cantidad;
          if (inv.id === 'INV-10' && String(it.tamano).includes('12"')) used += it.cantidad;
        });
        return used > 0 ? { ...inv, stock: Math.max(0, inv.stock - used) } : inv;
      });

      let nextCobros = prev.cobros;
      if (esCredito) {
        const plazoDias = canal === 'Mayorista' ? 21 : canal === 'PedidosYa' ? 14 : 7;
        const vencDate = new Date(Date.now() + plazoDias * 86400000).toISOString().slice(0, 10);
        nextCobros = [
          {
            id: `CXC-${Math.floor(300 + Math.random() * 699)}`,
            factura: `000-001-01-000${orderNum + 400}`,
            cliente,
            tipo: `${canal} (${plazoDias} días)`,
            telefono: (telefono || WHATSAPP_EMPRESA).replace(/\D/g, ''),
            montoTotal: total,
            montoPagado: 0,
            vencimiento: vencDate,
            diasAtraso: 0,
            estado: 'al_dia',
          },
          ...prev.cobros,
        ];
      }

      return {
        ...prev,
        nextOrderNum: orderNum + 1,
        masaDisponible: Math.max(0, prev.masaDisponible - totalPizzas),
        pedidos: [newOrder, ...prev.pedidos],
        inventario: nextInv,
        cobros: nextCobros,
      };
    });

    return createdNum;
  };

  // Online order actions in Caja
  const handleAprobarOnline = (o) => {
    const tuvoCorreccion = o.estado === 'correccion';
    const num = createInternalOrder({
      cliente: o.cliente,
      telefono: o.telefono,
      direccion: o.direccion,
      rtn: o.rtn || '',
      canal: o.canal || 'Particular',
      metodoPago: o.metodoPago || 'Efectivo',
      items: o.items || [],
      subtotal: o.subtotal,
      isv: o.isv,
      total: o.total,
      onlineId: o.id,
      notas: o.notas || '',
      aprobadoPrimera: !tuvoCorreccion,
    });
    syncOnlineOrderUpdate(o.id, {
      estado: 'en_cocina',
      numeroInterno: num,
      aprobadoPor: sesion?.nombre || 'Caja',
    });
    showToast(`Pedido ${o.id} aprobado como Orden #${num} y enviado a Cocina`);
  };

  const handlePedirCorreccionOnline = (o) => {
    if (o.estado !== 'correccion') {
      updateState((prev) => ({
        ...prev,
        correccionesConteo: (prev.correccionesConteo || 0) + 1,
      }));
    }
    syncOnlineOrderUpdate(o.id, { estado: 'correccion' });
    const cleanPhone = (o.telefono || WHATSAPP_EMPRESA).replace(/\D/g, '');
    const target = cleanPhone.startsWith('504') ? cleanPhone : `504${cleanPhone}`;
    const msg = `Hola ${o.cliente}, te escribimos de *Arte y Pizza* respecto a tu pedido *${o.id}*. Antes de pasarlo a cocina necesitamos confirmar un dato de tu entrega o tu comprobante de transferencia bancaria. ¡Gracias!`;
    window.open(`https://wa.me/${target}?text=${encodeURIComponent(msg)}`, '_blank');
    showToast(`Pedido ${o.id} detenido para corrección (RPF-01)`, 'warning');
  };

  const handleCancelarOnline = (o) => {
    syncOnlineOrderUpdate(o.id, { estado: 'cancelado' });
    updateState((prev) => ({
      ...prev,
      correccionesConteo: (prev.correccionesConteo || 0) + 1,
    }));
    showToast(`Pedido en línea ${o.id} cancelado`, 'warning');
  };

  const handleSimularPedidoPlanB = () => {
    const id = `WEB-${Math.floor(200 + Math.random() * 799)}`;
    const demo = {
      id,
      tipoSolicitud: 'normal',
      canal: 'Particular',
      cliente: 'Ing. Roberto Zelaya (Prueba en vivo)',
      telefono: TELEFONO_EMPRESA,
      direccion: 'Col. Humuya, 2da avenida, Casa 8',
      rtn: '',
      metodoPago: 'Transferencia bancaria',
      referenciaPago: '',
      notas: 'Prueba en vivo desde el aula',
      items: [
        { nombre: 'Suprema Arte y Pizza', tamano: '12"', cantidad: 1, precio: 350 },
        { nombre: 'Especial Saludable', tamano: '8"', cantidad: 1, precio: 155 },
      ],
      subtotal: 505,
      isv: 75.75,
      total: 580.75,
      estado: 'por_revisar',
      hora: new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: 'Hoy',
      creadoEn: Date.now(),
    };
    const nextOnline = [demo, ...onlineOrders];
    setOnlineOrders(nextOnline);
    try {
      localStorage.setItem(LS_ONLINE_KEY, JSON.stringify(nextOnline));
    } catch {}
    if (fbUrl) {
      fetch(`${fbUrl}/pedidos_online/${demo.id}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demo),
      }).catch(() => {});
    }
    showToast(`Pedido simulado ${id} recibido en Caja`);
  };

  // Caja manual cart
  const cajaCartItems = useMemo(
    () => Object.values(cajaCart).filter((i) => i.cantidad > 0),
    [cajaCart]
  );
  const cajaSubtotal = useMemo(
    () => cajaCartItems.reduce((a, i) => a + i.precio * i.cantidad, 0),
    [cajaCartItems]
  );
  const cajaIsv = +(cajaSubtotal * 0.15).toFixed(2);
  const cajaTotal = +(cajaSubtotal + cajaIsv).toFixed(2);

  const updateCajaCart = (prod, tamano, precioFinal, delta) => {
    if (prod.disponible === false && delta > 0) return;
    const key = `${prod.id}__${tamano}`;
    setCajaCart((prev) => {
      const nextQty = Math.max(0, (prev[key]?.cantidad || 0) + delta);
      if (nextQty === 0) {
        const c = { ...prev };
        delete c[key];
        return c;
      }
      return {
        ...prev,
        [key]: {
          pizzaId: prod.id,
          nombre: prod.nombre,
          tamano,
          precio: precioFinal,
          cantidad: nextQty,
        },
      };
    });
  };

  const handleRegistrarPedidoCaja = (e) => {
    e.preventDefault();
    if (!cajaCliente.trim() || !cajaTelefono.trim() || !cajaDireccion.trim()) {
      setCajaError('Faltan datos obligatorios: nombre, teléfono y dirección de entrega.');
      return;
    }
    if (cajaCartItems.length === 0) {
      setCajaError('Agrega al menos un producto del menú antes de enviar a cocina.');
      return;
    }
    setCajaError('');
    const num = createInternalOrder({
      cliente: cajaCliente.trim(),
      telefono: cajaTelefono.trim(),
      direccion: cajaDireccion.trim(),
      rtn: cajaRtn.trim(),
      canal: cajaCanal,
      metodoPago: cajaPago,
      notas: cajaNota.trim(),
      aprobadoPrimera: true,
      items: cajaCartItems.map((i) => ({
        nombre: i.nombre,
        tamano: i.tamano,
        cantidad: i.cantidad,
        precio: i.precio,
      })),
      subtotal: cajaSubtotal,
      isv: cajaIsv,
      total: cajaTotal,
    });
    setCajaCart({});
    setCajaCliente('');
    setCajaTelefono('');
    setCajaDireccion('');
    setCajaRtn('');
    setCajaNota('');
    showToast(`Orden #${num} registrada y enviada a Pantalla de cocina`);
  };

  const changeOrderStatus = (order, nextEstado, extra = {}) => {
    updateState((prev) => ({
      ...prev,
      pedidos: prev.pedidos.map((p) =>
        p.id === order.id ? { ...p, estado: nextEstado, ...extra } : p
      ),
    }));
    if (order.onlineId) {
      const mapped = nextEstado === 'listo' ? 'en_cocina' : nextEstado;
      syncOnlineOrderUpdate(order.onlineId, { estado: mapped, ...extra });
    }
  };

  // Kitchen checklist toggle (Option 1 — no temperature mentioned)
  const toggleLimpieza = (campo) => {
    const hora = new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' });
    updateState((prev) => ({
      ...prev,
      limpiezaCocina: {
        ...prev.limpiezaCocina,
        [campo]: !prev.limpiezaCocina?.[campo],
        verificadoPor: sesion?.nombre || 'Cocina',
        hora,
      },
    }));
  };

  // Kitchen fault report
  const handleGuardarFallaCocina = (e) => {
    e.preventDefault();
    if (!fallaModalOrder) return;
    const nueva = {
      id: `FAL-${Date.now().toString().slice(-4)}`,
      orderId: fallaModalOrder.id,
      causa: fallaCausa,
      nota: fallaNota.trim(),
      registradoPor: sesion?.nombre || 'Cocina',
      hora: new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
    };
    updateState((prev) => ({
      ...prev,
      fallasCocina: [nueva, ...(prev.fallasCocina || [])],
    }));
    setFallaModalOrder(null);
    setFallaNota('');
    showToast(`Falla registrada en Orden #${fallaModalOrder.id}`, 'warning');
  };

  // Download daily Excel (.csv with UTF-8 BOM) (Option 5)
  const handleDescargarReporteExcel = () => {
    const hoy = new Date().toISOString().slice(0, 10);
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['REPORTE OPERATIVO DIARIO - ARTE Y PIZZA', `Fecha: ${hoy}`, `Contacto: ${TELEFONO_EMPRESA}`],
      [],
      ['RESUMEN DE CALIDAD (INDICADOR VS CONTRA-INDICADOR)'],
      ['Pedidos aprobados a la primera', kpiCalidad.aLaPrimera],
      ['Pedidos con correccion o cancelados', kpiCalidad.conProblema],
      ['Porcentaje de exactitud (%)', `${kpiCalidad.pct}%`],
      ['Meta de calidad', '95%'],
      [],
      ['PEDIDOS DEL DIA'],
      ['Orden #', 'Hora', 'Cliente', 'Canal', 'Forma de Pago', 'Estado', 'Subtotal (L)', 'ISV 15% (L)', 'Total (L)', 'Registrado por'],
      ...state.pedidos.map((p) => [
        `#${p.id}`,
        p.hora,
        p.cliente,
        p.canal,
        p.metodoPago,
        p.estado,
        p.subtotal,
        p.isv,
        p.total,
        p.registradoPor || 'Caja',
      ]),
      [],
      ['FALLAS REPORTADAS EN COCINA (HOJA DE VERIFICACION)'],
      ['Hora', 'Orden #', 'Causa', 'Observacion', 'Reportado por'],
      ...(state.fallasCocina || []).map((f) => [
        f.hora,
        `#${f.orderId}`,
        f.causa,
        f.nota || '-',
        f.registradoPor,
      ]),
    ];

    const csv = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_Arte_y_Pizza_${hoy}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Reporte diario descargado para Excel');
  };

  // Menu & Promos Editor actions
  const openNewProductModal = () => {
    setIsNewItem(true);
    setEditItem({
      id: `prod_${Date.now().toString().slice(-5)}`,
      nombre: '',
      descripcion: '',
      categoria: 'Promos',
      imagen: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=640&q=80',
      rating: 4.9,
      resenas: 12,
      masVendido: false,
      descuentoPct: 15,
      disponible: true,
      esCombo: true,
      precios: { Único: 250, '8"': 160, '10"': 230, '12"': 310 },
      especialidades: ['Pepperoni', 'Margarita', 'Suprema'],
    });
  };

  const handleSaveEditProduct = (e) => {
    e.preventDefault();
    if (!editItem?.nombre?.trim()) return;
    const cleanItem = {
      ...editItem,
      nombre: editItem.nombre.trim(),
      descripcion: (editItem.descripcion || '').trim(),
      descuentoPct: Math.min(80, Math.max(0, parseInt(editItem.descuentoPct, 10) || 0)),
      precios: editItem.esCombo
        ? { Único: Math.max(1, Number(editItem.precios?.Único || 200)) }
        : {
            '8"': Math.max(1, Number(editItem.precios?.['8"'] || 150)),
            '10"': Math.max(1, Number(editItem.precios?.['10"'] || 220)),
            '12"': Math.max(1, Number(editItem.precios?.['12"'] || 300)),
          },
    };
    if (isNewItem) {
      updateCatalogo((prev) => [cleanItem, ...prev]);
      showToast(`"${cleanItem.nombre}" agregado al Menú en vivo`);
    } else {
      updateCatalogo((prev) => prev.map((it) => (it.id === cleanItem.id ? cleanItem : it)));
      showToast(`"${cleanItem.nombre}" actualizado en el Menú en vivo`);
    }
    setEditItem(null);
  };

  // Counts & KPIs
  const enCocinaCount = state.pedidos.filter((p) => p.estado === 'en_cocina').length;
  const listosCount = state.pedidos.filter((p) => p.estado === 'listo').length;
  const enCaminoCount = state.pedidos.filter((p) => p.estado === 'en_camino').length;
  const lowStockItems = state.inventario.filter((i) => i.stock <= i.minimo);
  const cobrosVencidosCount = state.cobros.filter((c) => c.estado === 'vencido').length;
  const promosActivasCount = catalogo.filter((i) => Number(i.descuentoPct) > 0 && i.disponible !== false).length;

  const pedidosNoCancelados = state.pedidos.filter((p) => p.estado !== 'cancelado');
  const ventasContado = pedidosNoCancelados
    .filter((p) => !p.esCredito)
    .reduce((a, p) => a + p.total, 0);
  const ventasCredito = pedidosNoCancelados
    .filter((p) => p.esCredito)
    .reduce((a, p) => a + p.total, 0);
  const totalPorCobrar = state.cobros
    .filter((c) => c.estado !== 'pagado')
    .reduce((a, c) => a + (c.montoTotal - c.montoPagado), 0);
  const totalAtrasado = state.cobros
    .filter((c) => c.estado === 'vencido')
    .reduce((a, c) => a + (c.montoTotal - c.montoPagado), 0);
  const cobradoSemana = state.cobros.reduce((a, c) => a + c.montoPagado, 0);

  // Indicador vs Contra-indicador (Resumen)
  const kpiCalidad = useMemo(() => {
    const aLaPrimera = state.pedidos.filter(
      (p) => p.estado !== 'cancelado' && p.aprobadoPrimera !== false
    ).length;
    const canceladosInternos = state.pedidos.filter((p) => p.estado === 'cancelado').length;
    const aprobadosTrasCorreccion = state.pedidos.filter(
      (p) => p.estado !== 'cancelado' && p.aprobadoPrimera === false
    ).length;
    const conProblema =
      canceladosInternos + Math.max(aprobadosTrasCorreccion, state.correccionesConteo || 0);
    const totalEval = aLaPrimera + conProblema;
    const pct = totalEval > 0 ? Math.round((aLaPrimera / totalEval) * 100) : 100;
    return { aLaPrimera, conProblema, totalEval, pct };
  }, [state.pedidos, state.correccionesConteo]);

  // Resumen de causas de falla en cocina
  const resumenFallas = useMemo(() => {
    const map = {};
    CAUSAS_FALLA_COCINA.forEach((c) => (map[c] = 0));
    (state.fallasCocina || []).forEach((f) => {
      map[f.causa] = (map[f.causa] || 0) + 1;
    });
    return Object.entries(map).map(([causa, count]) => ({ causa, count }));
  }, [state.fallasCocina]);

  const topPizzas = useMemo(() => {
    const counts = {};
    pedidosNoCancelados.forEach((p) => {
      (p.items || []).forEach((it) => {
        counts[it.nombre] = (counts[it.nombre] || 0) + (it.cantidad || 1);
      });
    });
    const arr = Object.entries(counts)
      .map(([nombre, qty]) => ({ nombre, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
    const max = arr[0]?.qty || 1;
    return arr.map((item) => ({ ...item, pct: Math.round((item.qty / max) * 100) }));
  }, [pedidosNoCancelados]);

  // Save QR / Firebase settings
  const handleSaveCloudSettings = () => {
    const cleanedFb = cleanDbUrl(tempFbUrl);
    const cleanedApp1 = tempApp1Url.trim().replace(/\/+$/, '');
    setFbUrl(cleanedFb);
    setApp1Url(cleanedApp1);
    try {
      if (cleanedFb) localStorage.setItem(LS_FB_KEY, cleanedFb);
      else localStorage.removeItem(LS_FB_KEY);
      if (cleanedApp1) localStorage.setItem(LS_APP1_KEY, cleanedApp1);
      else localStorage.removeItem(LS_APP1_KEY);
    } catch {}
    // Push current catalog to Firebase immediately upon connecting
    if (cleanedFb) {
      fetch(`${cleanedFb}/catalogo_menu_v2.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catalogo),
      }).catch(() => {});
    }
    showToast('Configuración de conexión guardada y sincronizada');
  };

  const connectedApp1Link = useMemo(() => {
    if (!app1Url) return '';
    if (!fbUrl) return app1Url;
    return `${app1Url}?db=${encodeURIComponent(fbUrl)}`;
  }, [app1Url, fbUrl]);

  const connectedApp2Link = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    if (!fbUrl) return base;
    return `${base}?db=${encodeURIComponent(fbUrl)}`;
  }, [fbUrl]);

  const copyText = (text, key) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  // ==================== LOGIN SCREEN ====================
  if (!sesion) {
    return (
      <div className="min-h-screen bg-[#143326] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/10">
          <div className="bg-[#1B4332] px-6 py-6 text-center text-white">
            <img
              src="/logo-arte-y-pizza.jpg"
              alt="Logo Arte y Pizza"
              className="w-24 h-24 rounded-2xl object-contain bg-white p-1.5 mx-auto shadow-lg mb-3"
            />
            <h1 className="text-xl font-extrabold tracking-tight">Sistema de Arte y Pizza</h1>
            <p className="text-xs text-emerald-100/85 italic mt-0.5">
              "El secreto del arte está en tu paladar"
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div className="text-center">
              <h2 className="text-sm font-bold text-gray-800">Inicio de sesión por puesto</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Ingresa tu usuario y contraseña para acceder a tus funciones asignadas.
              </p>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Usuario</label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="Ej. ventas, cocina, gerencia"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Contraseña</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-bold text-sm shadow-md transition"
            >
              Ingresar al sistema
            </button>

            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowDemoCreds(!showDemoCreds)}
                className="w-full text-xs text-gray-500 hover:text-[#1B4332] flex items-center justify-center gap-1 py-1 font-medium"
              >
                <span>Ver accesos de demostración (para ensayos)</span>
                {showDemoCreds ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showDemoCreds && (
                <div className="mt-2 space-y-1.5 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
                  {USUARIOS.map((u) => (
                    <button
                      key={u.usuario}
                      type="button"
                      onClick={() => {
                        setLoginUser(u.usuario);
                        setLoginPass(u.clave);
                        setLoginError('');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 transition flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-gray-800 block leading-tight">
                          {u.puesto}
                        </span>
                        <span className="text-[11px] text-gray-500">
                          {u.usuario} / {u.clave}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#1B4332] bg-emerald-50 px-2 py-0.5 rounded-md">
                        Llenar
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==================== SIDEBAR MENU ====================
  const navOperacion = [
    { id: 'resumen', label: 'Resumen', icon: LayoutDashboard, badge: 0 },
    { id: 'caja', label: 'Caja', icon: ShoppingCart, badge: pendingOnline.length },
    { id: 'cocina', label: 'Pantalla de cocina', icon: ChefHat, badge: enCocinaCount },
    { id: 'despacho', label: 'Despacho', icon: Truck, badge: listosCount },
    { id: 'motorista', label: 'Motorista', icon: Bike, badge: enCaminoCount },
  ].filter((item) => sesion.permisos.includes(item.id));

  const navControl = [
    { id: 'menu_promos', label: 'Menú y Promociones', icon: Tag, badge: promosActivasCount, badgeColor: 'bg-amber-400 text-gray-900' },
    { id: 'clientes', label: 'Clientes', icon: Users, badge: 0 },
    { id: 'inventario', label: 'Inventario', icon: Package, badge: lowStockItems.length },
    { id: 'cobros', label: 'Cobros y Créditos', icon: CreditCard, badge: cobrosVencidosCount },
  ].filter((item) => sesion.permisos.includes(item.id));

  const renderNavItems = (items) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = section === item.id;
      return (
        <button
          key={item.id}
          onClick={() => {
            setSection(item.id);
            setMobileMenuOpen(false);
          }}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
            active
              ? 'bg-white text-[#1B4332] font-bold shadow-sm'
              : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2.5 truncate">
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </span>
          {item.badge > 0 && (
            <span
              className={`px-1.5 py-0.5 text-[11px] font-bold rounded-full min-w-[20px] text-center ${
                item.badgeColor || 'bg-[#D94E41] text-white'
              }`}
            >
              {item.badge}
            </span>
          )}
        </button>
      );
    });

  const ultimoPedido = state.pedidos[0] || null;
  const limpiezaCompleta =
    state.limpiezaCocina?.mesas && state.limpiezaCocina?.utensilios && state.limpiezaCocina?.horno;

  const estadoBadge = (estado) => {
    const map = {
      en_cocina: 'bg-amber-100 text-amber-800',
      listo: 'bg-blue-100 text-blue-800',
      en_camino: 'bg-indigo-100 text-indigo-800',
      entregado: 'bg-emerald-100 text-emerald-800',
      cancelado: 'bg-red-100 text-red-700',
    };
    const labels = {
      en_cocina: 'En cocina',
      listo: 'Listo',
      en_camino: 'En camino',
      entregado: 'Entregado',
      cancelado: 'Cancelado',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[estado] || 'bg-gray-100 text-gray-700'}`}>
        {labels[estado] || estado}
      </span>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-gray-800">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl text-sm font-medium flex items-center gap-2 ${
            toast.type === 'warning' ? 'bg-amber-600 text-white' : 'bg-[#1B4332] text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#1B4332] text-white flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto flex-1 space-y-5">
          {/* Official Brand Logo */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo-arte-y-pizza.jpg"
                alt="Arte y Pizza"
                className="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shrink-0 shadow-xs"
              />
              <div>
                <div className="font-extrabold text-sm leading-tight">Arte y Pizza</div>
                <div className="text-[10px] text-emerald-200/80">{TELEFONO_EMPRESA}</div>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 py-2 rounded-xl bg-[#143326] flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              {fbUrl && syncOk ? (
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span className="text-emerald-100/90 font-medium">
                {fbUrl && syncOk ? 'En vivo (Firebase)' : 'Modo local'}
              </span>
            </span>
          </div>

          {navOperacion.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-200/60 mb-1.5">
                Operación diaria
              </div>
              {renderNavItems(navOperacion)}
            </div>
          )}

          {navControl.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-200/60 mb-1.5">
                Control del negocio
              </div>
              {renderNavItems(navControl)}
            </div>
          )}
        </div>

        <div className="p-3 border-t border-white/10 bg-[#143326] space-y-2">
          {(sesion.esGerencia || sesion.usuario === 'ventas') && (
            <button
              onClick={() => {
                setTempFbUrl(fbUrl);
                setTempApp1Url(app1Url);
                setShowQrModal(true);
                setMobileMenuOpen(false);
              }}
              className="w-full py-2 px-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
            >
              <QrCode className="w-4 h-4" />
              QR y Conexión en vivo
            </button>
          )}

          {sesion.esGerencia && (
            <button
              onClick={handleResetDemo}
              className="w-full py-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-emerald-100 text-xs font-medium flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar Demo
            </button>
          )}

          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{sesion.nombre}</div>
              <div className="text-[10px] text-emerald-200/75 truncate">{sesion.puesto}</div>
            </div>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="p-2 rounded-lg bg-white/10 hover:bg-red-600/80 text-white transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl bg-gray-100 text-gray-700"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <img
              src="/logo-arte-y-pizza.jpg"
              alt="Arte y Pizza"
              className="w-7 h-7 rounded-lg object-contain border border-gray-200"
            />
            <span className="font-bold text-sm text-[#1B4332]">Arte y Pizza</span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl bg-gray-100 text-gray-700"
            title="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* ==================== 1. RESUMEN ==================== */}
          {section === 'resumen' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Resumen del día</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      EST.GE.001
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Ventas, calidad en tiempo real, causas de fallas y respaldo descargable para Excel.
                  </p>
                </div>

                <button
                  onClick={handleDescargarReporteExcel}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                >
                  <Download className="w-4 h-4" />
                  Descargar reporte del día (Excel)
                </button>
              </div>

              {/* 5 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <span className="text-xs text-gray-500 font-medium">Pedidos de hoy</span>
                  <div className="text-2xl font-extrabold text-gray-900 mt-1">
                    {pedidosNoCancelados.length}
                  </div>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    {pendingOnline.length} en línea por revisar
                  </span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <span className="text-xs text-gray-500 font-medium">En cocina</span>
                  <div className="text-2xl font-extrabold text-amber-600 mt-1">{enCocinaCount}</div>
                  <span className="text-[11px] text-gray-400">{listosCount} listos en despacho</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <span className="text-xs text-gray-500 font-medium">En camino</span>
                  <div className="text-2xl font-extrabold text-indigo-600 mt-1">{enCaminoCount}</div>
                  <span className="text-[11px] text-gray-400">Con repartidor asignado</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <span className="text-xs text-gray-500 font-medium">Ventas (Contado / Crédito)</span>
                  <div className="text-lg font-extrabold text-[#1B4332] mt-1">
                    {formatL(ventasContado + ventasCredito)}
                  </div>
                  <span className="text-[11px] text-gray-500">
                    Contado {formatL(ventasContado)} · Créd. {formatL(ventasCredito)}
                  </span>
                </div>
                <div
                  onClick={() => sesion.permisos.includes('cobros') && setSection('cobros')}
                  className={`bg-white p-4 rounded-2xl border border-gray-200 shadow-xs ${
                    sesion.permisos.includes('cobros') ? 'cursor-pointer hover:border-[#8B261D]' : ''
                  }`}
                >
                  <span className="text-xs text-gray-500 font-medium">Cuentas por cobrar</span>
                  <div className="text-lg font-extrabold text-[#8B261D] mt-1">
                    {formatL(totalPorCobrar)}
                  </div>
                  <span className="text-[11px] text-red-600 font-semibold">
                    {cobrosVencidosCount} cuentas atrasadas
                  </span>
                </div>
              </div>

              {/* Quality Block: Indicador vs Contra-indicador + Causas de fallas en cocina */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-gray-900 text-sm">
                        Exactitud de pedidos (Indicador vs. Contra-indicador)
                      </h2>
                      <p className="text-[11px] text-gray-500">
                        Meta operativa: 95 % aprobados sin errores al primer intento
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-xl text-sm font-extrabold ${
                        kpiCalidad.pct >= 95
                          ? 'bg-emerald-100 text-emerald-800'
                          : kpiCalidad.pct >= 80
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {kpiCalidad.pct}%
                    </span>
                  </div>

                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        kpiCalidad.pct >= 95 ? 'bg-emerald-600' : kpiCalidad.pct >= 80 ? 'bg-amber-500' : 'bg-red-600'
                      }`}
                      style={{ width: `${kpiCalidad.pct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                      <span className="text-[11px] text-emerald-800 font-semibold block">
                        Indicador · Aprobados a la primera
                      </span>
                      <span className="text-xl font-extrabold text-emerald-900">
                        {kpiCalidad.aLaPrimera}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-red-50 border border-red-100">
                      <span className="text-[11px] text-red-700 font-semibold block">
                        Contra-indicador · Corrección / Cancelados
                      </span>
                      <span className="text-xl font-extrabold text-red-800">
                        {kpiCalidad.conProblema}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hoja de verificación de fallas en cocina */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-bold text-gray-900 text-sm">
                        Causas de fallas del día (Cocina)
                      </h2>
                      <p className="text-[11px] text-gray-500">
                        Registro en vivo reportado desde Pantalla de cocina
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-gray-100 text-gray-800 text-xs font-extrabold">
                      {(state.fallasCocina || []).length} reportes
                    </span>
                  </div>

                  <div className="space-y-2">
                    {resumenFallas.map((f) => (
                      <div
                        key={f.causa}
                        className="flex items-center justify-between text-xs bg-gray-50 px-3 py-2 rounded-xl border border-gray-100"
                      >
                        <span className="font-medium text-gray-700">{f.causa}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-extrabold ${
                            f.count > 0 ? 'bg-amber-100 text-amber-900' : 'bg-gray-200 text-gray-500'
                          }`}
                        >
                          {f.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Pizzas + Orders Table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
                  <h2 className="font-bold text-gray-900 text-sm">Productos más vendidos hoy</h2>
                  {topPizzas.length === 0 ? (
                    <p className="text-xs text-gray-400">Sin ventas registradas aún.</p>
                  ) : (
                    <div className="space-y-3">
                      {topPizzas.map((p) => (
                        <div key={p.nombre}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="font-medium text-gray-700 truncate pr-2">{p.nombre}</span>
                            <span className="font-bold text-gray-900">{p.qty} uds</span>
                          </div>
                          <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#1B4332] rounded-full transition-all"
                              style={{ width: `${p.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1.5 flex-wrap">
                      {[
                        { id: 'todos', label: 'Todos' },
                        { id: 'activos', label: 'Activos' },
                        { id: 'entregado', label: 'Entregados' },
                        { id: 'cancelado', label: 'Cancelados' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setResumenFiltro(f.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                            resumenFiltro === f.id
                              ? 'bg-[#1B4332] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={resumenBusqueda}
                        onChange={(e) => setResumenBusqueda(e.target.value)}
                        placeholder="Buscar cliente o #orden..."
                        className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-gray-100 text-gray-400 uppercase text-[11px]">
                          <th className="py-2 pr-2">#</th>
                          <th className="py-2 pr-2">Cliente / Canal</th>
                          <th className="py-2 pr-2">Total</th>
                          <th className="py-2 pr-2">Estado</th>
                          <th className="py-2 text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {state.pedidos
                          .filter((p) => {
                            if (resumenFiltro === 'activos')
                              return !['entregado', 'cancelado'].includes(p.estado);
                            if (resumenFiltro === 'entregado') return p.estado === 'entregado';
                            if (resumenFiltro === 'cancelado') return p.estado === 'cancelado';
                            return true;
                          })
                          .filter((p) => {
                            const q = resumenBusqueda.trim().toLowerCase();
                            if (!q) return true;
                            return (
                              p.cliente.toLowerCase().includes(q) ||
                              String(p.id).includes(q) ||
                              p.canal.toLowerCase().includes(q)
                            );
                          })
                          .map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50">
                              <td className="py-2.5 pr-2 font-bold text-gray-900">#{p.id}</td>
                              <td className="py-2.5 pr-2">
                                <div className="font-semibold text-gray-800">{p.cliente}</div>
                                <div className="text-[11px] text-gray-500">
                                  {p.canal} · {p.hora} · Por: {p.registradoPor || 'Caja'}
                                </div>
                              </td>
                              <td className="py-2.5 pr-2 font-bold text-gray-900">
                                {formatL(p.total)}
                              </td>
                              <td className="py-2.5 pr-2">{estadoBadge(p.estado)}</td>
                              <td className="py-2.5 text-right">
                                {!['entregado', 'cancelado'].includes(p.estado) && (
                                  <button
                                    onClick={() => changeOrderStatus(p, 'cancelado')}
                                    className="text-red-600 hover:underline font-semibold"
                                  >
                                    Cancelar
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. CAJA ==================== */}
          {section === 'caja' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Caja y recepción</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      VEN.PE.010 · FIN.FC.011 · RPF-01
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Revisa pedidos en línea antes de pasarlos a cocina o registra un pedido directo.
                  </p>
                </div>

                <button
                  onClick={handleSimularPedidoPlanB}
                  className="px-3.5 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-xs font-bold text-gray-700 flex items-center gap-1.5 shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#8B261D]" />
                  Simular pedido en línea (Plan B)
                </button>
              </div>

              {/* TOP TRAY: INCOMING ONLINE ORDERS */}
              <div className="bg-white rounded-2xl border-2 border-[#8B261D]/25 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#8B261D]" />
                    <h2 className="font-bold text-gray-900 text-sm">
                      Pedidos en línea (Por revisar)
                    </h2>
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#D94E41] text-white">
                      {pendingOnline.length}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500">
                    Regla RPF-01: ¿Datos y pago correctos?
                  </span>
                </div>

                {pendingOnline.length === 0 ? (
                  <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-xl">
                    No hay pedidos en línea pendientes. Cuando un cliente ordene desde el Menú de
                    Pedidos (App 1), aparecerá aquí al instante.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {pendingOnline.map((o) => {
                      const faltaRef =
                        o.metodoPago === 'Transferencia bancaria' && !o.referenciaPago?.trim();
                      return (
                        <div
                          key={o.id}
                          className="p-4 rounded-xl border border-stone-200 bg-[#FBF9F6] space-y-2.5"
                        >
                          {/* Automatic Yellow Alert when Transfer has no reference */}
                          {faltaRef && (
                            <div className="p-2.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                              Revisar comprobante de transferencia antes de aprobar
                            </div>
                          )}

                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-extrabold text-sm text-gray-900">{o.id}</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                  {o.canal}
                                </span>
                                {o.estado === 'correccion' && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                    En corrección
                                  </span>
                                )}
                              </div>
                              <div className="font-bold text-xs text-gray-800 mt-1">{o.cliente}</div>
                              <div className="text-[11px] text-gray-500">
                                {o.telefono} · {o.direccion}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-extrabold text-sm text-[#1B4332]">
                                {formatL(o.total)}
                              </div>
                              <div className="text-[10px] text-gray-500">{o.metodoPago}</div>
                              {o.referenciaPago && (
                                <div className="text-[10px] font-mono text-emerald-700">
                                  Ref: {o.referenciaPago}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="bg-white rounded-lg p-2.5 border border-stone-200 text-xs space-y-0.5">
                            {(o.items || []).map((it, idx) => (
                              <div key={idx} className="flex justify-between">
                                <span>
                                  <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                                </span>
                                <span>{formatL(it.precio * it.cantidad)}</span>
                              </div>
                            ))}
                            {o.notas && (
                              <div className="text-[11px] text-amber-800 pt-1 italic">
                                Nota: {o.notas}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-1">
                            <button
                              onClick={() => handleAprobarOnline(o)}
                              className="col-span-3 sm:col-span-1 py-2 px-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Aprobar
                            </button>
                            <button
                              onClick={() => handlePedirCorreccionOnline(o)}
                              className="col-span-2 sm:col-span-1 py-2 px-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold flex items-center justify-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              Corregir
                            </button>
                            <button
                              onClick={() => handleCancelarOnline(o)}
                              className="col-span-1 py-2 px-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Cancelar
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* MAIN POS GRID (Linked live with Menú y Promociones) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-gray-800 text-sm">
                      Menú y promociones activas
                    </h2>
                    {sesion.permisos.includes('menu_promos') && (
                      <button
                        onClick={() => setSection('menu_promos')}
                        className="text-xs font-bold text-[#8B261D] hover:underline"
                      >
                        Editar precios / promos →
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {catalogo.map((p) => {
                      const sz = p.esCombo ? 'Único' : cajaSizes[p.id] || '10"';
                      const rawPrice = Number(p.precios?.[sz] || 0);
                      const finalPrice = precioConDescuento(rawPrice, p.descuentoPct);
                      const qty = cajaCart[`${p.id}__${sz}`]?.cantidad || 0;
                      const agotado = p.disponible === false;

                      return (
                        <div
                          key={p.id}
                          className={`bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col justify-between gap-3 ${
                            agotado ? 'opacity-50' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-1.5">
                              <div className="font-bold text-sm text-gray-900">{p.nombre}</div>
                              {Number(p.descuentoPct) > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[10px] font-extrabold shrink-0">
                                  -{p.descuentoPct}%
                                </span>
                              )}
                            </div>

                            {!p.esCombo ? (
                              <div className="grid grid-cols-3 gap-1.5 mt-2">
                                {['8"', '10"', '12"'].map((t) => (
                                  <button
                                    key={t}
                                    type="button"
                                    disabled={agotado}
                                    onClick={() => setCajaSizes((prev) => ({ ...prev, [p.id]: t }))}
                                    className={`py-1 rounded-lg text-xs font-semibold border ${
                                      sz === t
                                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                                        : 'bg-gray-50 text-gray-700 border-gray-200'
                                    }`}
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="inline-block mt-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                                {p.categoria} · Precio único
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div>
                              <span className="font-extrabold text-sm text-gray-900">
                                {formatL(finalPrice)}
                              </span>
                              {Number(p.descuentoPct) > 0 && (
                                <span className="ml-1.5 text-[11px] text-gray-400 line-through">
                                  {formatL(rawPrice)}
                                </span>
                              )}
                            </div>
                            {agotado ? (
                              <span className="text-[11px] font-bold text-red-600">Agotado</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => updateCajaCart(p, sz, finalPrice, -1)}
                                  className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-6 text-center text-sm font-bold">{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => updateCajaCart(p, sz, finalPrice, 1)}
                                  className="w-7 h-7 rounded-lg bg-[#8B261D] hover:bg-[#731F17] text-white flex items-center justify-center"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Order Form + Automatic Channel Rules + Last Order */}
                <div className="lg:col-span-5 space-y-4">
                  <form
                    onSubmit={handleRegistrarPedidoCaja}
                    className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-bold text-gray-900 text-sm">
                        Nuevo pedido (#{state.nextOrderNum})
                      </h2>
                      <select
                        onChange={(e) => {
                          const cl = state.clientes.find((c) => c.id === e.target.value);
                          if (cl) {
                            setCajaCliente(cl.nombre);
                            setCajaTelefono(cl.telefono);
                            setCajaDireccion(cl.direccion);
                            setCajaRtn(cl.rtn || '');
                            handleChangeCanalCaja(cl.tipo);
                          }
                        }}
                        defaultValue=""
                        className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-gray-50 max-w-[175px]"
                      >
                        <option value="">Elegir cliente frecuente...</option>
                        {state.clientes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    {cajaError && (
                      <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                        {cajaError}
                      </div>
                    )}

                    {/* Automatic Channel Rule Notices (Option 3) */}
                    {cajaCanal === 'PedidosYa' && (
                      <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] font-semibold">
                        Regla PedidosYa aplicada: Pago en plataforma (liquidación a 2 semanas). No
                        cobrar con terminal POS en el local.
                      </div>
                    )}
                    {(cajaCanal === 'Escuela contado' || cajaCanal === 'Escuela crédito') && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
                        Regla Escuela aplicada: Se enviará a cocina con aviso automático de
                        "Empaque individual pieza por pieza".
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={cajaCliente}
                        onChange={(e) => setCajaCliente(e.target.value)}
                        placeholder="Nombre del cliente *"
                        className="col-span-2 px-3 py-2 text-xs rounded-xl border border-gray-300"
                      />
                      <input
                        type="tel"
                        value={cajaTelefono}
                        onChange={(e) => setCajaTelefono(e.target.value)}
                        placeholder="Teléfono *"
                        className="px-3 py-2 text-xs rounded-xl border border-gray-300"
                      />
                      <input
                        type="text"
                        value={cajaRtn}
                        onChange={(e) => setCajaRtn(e.target.value)}
                        placeholder="RTN (opcional)"
                        className="px-3 py-2 text-xs rounded-xl border border-gray-300"
                      />
                      <input
                        type="text"
                        value={cajaDireccion}
                        onChange={(e) => setCajaDireccion(e.target.value)}
                        placeholder="Dirección de entrega *"
                        className="col-span-2 px-3 py-2 text-xs rounded-xl border border-gray-300"
                      />
                      <select
                        value={cajaCanal}
                        onChange={(e) => handleChangeCanalCaja(e.target.value)}
                        className="px-2.5 py-2 text-xs rounded-xl border border-gray-300 bg-white"
                      >
                        {CANALES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        value={cajaPago}
                        disabled={cajaCanal === 'PedidosYa'}
                        onChange={(e) => setCajaPago(e.target.value)}
                        className="px-2.5 py-2 text-xs rounded-xl border border-gray-300 bg-white disabled:bg-gray-100"
                      >
                        <option>Efectivo</option>
                        <option>Transferencia bancaria</option>
                        <option>Tarjeta (POS)</option>
                        <option>Crédito (1 semana)</option>
                        <option>Crédito (2-6 semanas)</option>
                        <option>Pago en plataforma (2 sem — sin POS)</option>
                      </select>
                      <input
                        type="text"
                        value={cajaNota}
                        onChange={(e) => setCajaNota(e.target.value)}
                        placeholder="Nota para cocina (opcional)"
                        className="col-span-2 px-3 py-2 text-xs rounded-xl border border-gray-300"
                      />
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 space-y-1 text-xs">
                      {cajaCartItems.length === 0 ? (
                        <div className="text-gray-400 text-center py-2">
                          Agrega productos del menú de la izquierda
                        </div>
                      ) : (
                        cajaCartItems.map((i) => (
                          <div key={`${i.pizzaId}-${i.tamano}`} className="flex justify-between">
                            <span>
                              <strong>{i.cantidad}x</strong> {i.nombre} ({i.tamano})
                            </span>
                            <span>{formatL(i.precio * i.cantidad)}</span>
                          </div>
                        ))
                      )}
                      <div className="pt-2 mt-2 border-t border-gray-200 space-y-0.5">
                        <div className="flex justify-between text-gray-500">
                          <span>Subtotal</span>
                          <span>{formatL(cajaSubtotal)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>ISV (15%)</span>
                          <span>{formatL(cajaIsv)}</span>
                        </div>
                        <div className="flex justify-between font-extrabold text-sm text-[#1B4332] pt-1">
                          <span>Total</span>
                          <span>{formatL(cajaTotal)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-bold text-sm shadow-sm transition"
                    >
                      Registrar y enviar a cocina
                    </button>
                  </form>

                  {ultimoPedido && (
                    <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-bold uppercase text-gray-400">
                            Último pedido registrado
                          </span>
                          <div className="font-bold text-sm text-gray-900">
                            Orden #{ultimoPedido.id} · {ultimoPedido.cliente}
                          </div>
                        </div>
                        <button
                          onClick={() => setTicketOrder(ultimoPedido)}
                          className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Imprimir ticket
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        {estadoBadge(ultimoPedido.estado)}
                        <span className="font-bold text-[#1B4332]">
                          {formatL(ultimoPedido.total)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 3. PANTALLA DE COCINA ==================== */}
          {section === 'cocina' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Pantalla de cocina</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      PRO.EL.014 · PRO.EL.018
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Revisión de limpieza, control de masa (48 h) y comandas en preparación.
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-gray-200 shadow-xs">
                  <div>
                    <div className="text-[11px] text-gray-500">Masa lista (48 h)</div>
                    <div className="text-lg font-extrabold text-[#1B4332]">
                      {state.masaDisponible} porciones
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      updateState((prev) => ({
                        ...prev,
                        masaDisponible: prev.masaDisponible + 20,
                      }));
                      showToast('Se agregaron 20 porciones de masa lista');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold"
                  >
                    + Liberar lote (20)
                  </button>
                </div>
              </div>

              {/* Revisión rápida de limpieza antes de cocinar (Option 1 — sin temperatura) */}
              <div
                className={`rounded-2xl border p-4 shadow-xs transition ${
                  limpiezaCompleta
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-amber-50/70 border-amber-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="font-bold text-sm text-gray-900">
                      Revisión de limpieza antes de cocinar
                    </h2>
                    <p className="text-[11px] text-gray-600">
                      {limpiezaCompleta
                        ? `Verificado completo por ${state.limpiezaCocina.verificadoPor} a las ${state.limpiezaCocina.hora}`
                        : 'Marca las 3 casillas al iniciar el turno de cocina.'}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      limpiezaCompleta
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-200 text-amber-950'
                    }`}
                  >
                    {limpiezaCompleta ? 'Listo para cocinar' : 'Pendiente de revisar'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { key: 'mesas', label: 'Mesas desinfectadas' },
                    { key: 'utensilios', label: 'Utensilios limpios' },
                    { key: 'horno', label: 'Horno listo' },
                  ].map((chk) => {
                    const checked = Boolean(state.limpiezaCocina?.[chk.key]);
                    return (
                      <button
                        key={chk.key}
                        type="button"
                        onClick={() => toggleLimpieza(chk.key)}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${
                          checked
                            ? 'bg-white border-emerald-300 text-emerald-900'
                            : 'bg-white/80 border-amber-200 text-gray-700 hover:bg-white'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-400 shrink-0" />
                        )}
                        <span>{chk.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Kitchen Cards */}
              {state.pedidos.filter((p) => p.estado === 'en_cocina').length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
                  <ChefHat className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="font-bold text-gray-700">Sin pedidos pendientes en cocina</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Cuando Caja apruebe o registre un pedido, aparecerá aquí automáticamente.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {state.pedidos
                    .filter((p) => p.estado === 'en_cocina')
                    .map((p) => {
                      const mins = elapsedMinutes(p.creadoEn, nowTick);
                      const isLate = mins >= 15;
                      return (
                        <div
                          key={p.id}
                          className={`bg-white rounded-2xl border-2 p-5 shadow-xs flex flex-col justify-between gap-4 ${
                            isLate ? 'border-red-400' : 'border-gray-200'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <span className="text-lg font-extrabold text-gray-900">
                                  Orden #{p.id}
                                </span>
                                <div className="text-xs text-gray-500">{p.cliente}</div>
                              </div>
                              <span
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                                  isLate
                                    ? 'bg-red-100 text-red-700 animate-pulse'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                {mins} min
                              </span>
                            </div>

                            <div className="flex gap-1.5 flex-wrap">
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">
                                {p.canal}
                              </span>
                              {(p.canal === 'Escuela contado' || p.canal === 'Escuela crédito') && (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                                  Empaque individual
                                </span>
                              )}
                              {p.canal === 'Mayorista' && (
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                                  Lote precocinado / congelado
                                </span>
                              )}
                            </div>

                            <div className="bg-gray-50 rounded-xl p-3 space-y-1.5 border border-gray-100">
                              {(p.items || []).map((it, idx) => (
                                <div key={idx} className="text-sm font-bold text-gray-800">
                                  {it.cantidad}x {it.nombre}{' '}
                                  <span className="text-[#8B261D]">({it.tamano})</span>
                                </div>
                              ))}
                              {p.notas && (
                                <div className="text-xs text-amber-800 pt-1 border-t border-gray-200 font-medium">
                                  Nota: {p.notas}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <button
                              onClick={() => {
                                changeOrderStatus(p, 'listo');
                                showToast(`Orden #${p.id} marcada lista y enviada a Despacho`);
                              }}
                              className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Marcar listo
                            </button>
                            <button
                              onClick={() => {
                                setFallaModalOrder(p);
                                setFallaCausa(CAUSAS_FALLA_COCINA[0]);
                                setFallaNota('');
                              }}
                              className="w-full py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                            >
                              <Flag className="w-3.5 h-3.5" />
                              Reportar falla
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* ==================== 4. DESPACHO ==================== */}
          {section === 'despacho' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-gray-900">Despacho y envíos</h1>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                    LOG.EN.019
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Asigna un repartidor o transporte a cada pedido que sale de cocina.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
                  <h2 className="font-bold text-sm text-gray-900 flex items-center justify-between">
                    <span>Listos por asignar</span>
                    <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-800">
                      {listosCount}
                    </span>
                  </h2>

                  {state.pedidos.filter((p) => p.estado === 'listo').length === 0 ? (
                    <p className="text-xs text-gray-400 py-6 text-center">
                      No hay pedidos esperando motorista.
                    </p>
                  ) : (
                    state.pedidos
                      .filter((p) => p.estado === 'listo')
                      .map((p) => {
                        const chosen = assignSelect[p.id] || REPARTIDORES[0];
                        return (
                          <div
                            key={p.id}
                            className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-3"
                          >
                            <div>
                              <div className="font-bold text-sm text-gray-900">
                                Orden #{p.id} · {p.cliente}
                              </div>
                              <div className="text-xs text-gray-500">{p.direccion}</div>
                              <div className="text-[11px] text-gray-500 mt-0.5">
                                {p.canal} · {formatL(p.total)}
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <select
                                value={chosen}
                                onChange={(e) =>
                                  setAssignSelect((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
                                  }))
                                }
                                className="flex-1 px-2.5 py-2 text-xs rounded-xl border border-gray-300 bg-white"
                              >
                                {REPARTIDORES.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => {
                                  changeOrderStatus(p, 'en_camino', { motorista: chosen });
                                  showToast(`Orden #${p.id} asignada a ${chosen}`);
                                }}
                                className="px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold shrink-0"
                              >
                                Asignar
                              </button>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
                  <h2 className="font-bold text-sm text-gray-900 flex items-center justify-between">
                    <span>En camino</span>
                    <span className="px-2 py-0.5 text-xs rounded-full bg-indigo-100 text-indigo-800">
                      {enCaminoCount}
                    </span>
                  </h2>

                  {state.pedidos.filter((p) => p.estado === 'en_camino').length === 0 ? (
                    <p className="text-xs text-gray-400 py-6 text-center">
                      No hay pedidos en ruta en este momento.
                    </p>
                  ) : (
                    state.pedidos
                      .filter((p) => p.estado === 'en_camino')
                      .map((p) => (
                        <div
                          key={p.id}
                          className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-bold text-sm text-gray-900">
                              Orden #{p.id} · {p.cliente}
                            </div>
                            <div className="text-xs text-gray-600">{p.direccion}</div>
                            <div className="text-xs font-semibold text-indigo-700 mt-1">
                              Repartidor: {p.motorista}
                            </div>
                          </div>
                          <span className="font-bold text-xs text-gray-700 shrink-0">
                            {formatL(p.total)}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== 5. MOTORISTA ==================== */}
          {section === 'motorista' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Vista de motorista</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      LOG.EN.019
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Entregas asignadas, dirección de destino y confirmación de cobro.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-gray-200">
                  <span className="text-xs font-semibold text-gray-500">Soy:</span>
                  <select
                    value={motoristaActivo}
                    onChange={(e) => setMotoristaActivo(e.target.value)}
                    className="text-xs font-bold text-gray-900 bg-transparent focus:outline-none"
                  >
                    {REPARTIDORES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {state.pedidos.filter(
                (p) => p.estado === 'en_camino' && p.motorista === motoristaActivo
              ).length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
                  <Bike className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="font-bold text-gray-700">
                    No tienes entregas asignadas ahora ({motoristaActivo})
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.pedidos
                    .filter((p) => p.estado === 'en_camino' && p.motorista === motoristaActivo)
                    .map((p) => {
                      const cleanPhone = (p.telefono || WHATSAPP_EMPRESA).replace(/\D/g, '');
                      const target = cleanPhone.startsWith('504') ? cleanPhone : `504${cleanPhone}`;
                      const cobrarEnMano = p.metodoPago === 'Efectivo' || p.metodoPago === 'Tarjeta (POS)';
                      return (
                        <div
                          key={p.id}
                          className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="font-extrabold text-lg text-gray-900">
                                Orden #{p.id}
                              </span>
                              <div className="font-bold text-sm text-gray-800">{p.cliente}</div>
                              <div className="text-xs text-gray-500 mt-0.5">{p.direccion}</div>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                cobrarEnMano
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {cobrarEnMano ? `Cobrar ${formatL(p.total)}` : p.metodoPago}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <a
                              href={`tel:${p.telefono || TELEFONO_EMPRESA}`}
                              className="flex-1 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              Llamar
                            </a>
                            <a
                              href={`https://wa.me/${target}?text=${encodeURIComponent(`Hola ${p.cliente}, voy en camino con tu pedido #${p.id} de Arte y Pizza 🍕`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              WhatsApp
                            </a>
                          </div>

                          <button
                            onClick={() => {
                              changeOrderStatus(p, 'entregado');
                              showToast(`Orden #${p.id} entregada con éxito`);
                            }}
                            className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-sm flex items-center justify-center gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Marcar entregado
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* ==================== 6. MENÚ Y PROMOCIONES (LIVE LINKED WITH APP 1) ==================== */}
          {section === 'menu_promos' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Menú y Promociones</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      COM.MN.001
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Cada descuento, precio nuevo o producto agotado que cambies aquí se actualiza en
                    vivo en el Menú del Cliente (App 1) y en Caja.
                  </p>
                </div>

                <button
                  onClick={openNewProductModal}
                  className="px-4 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  Nuevo producto / promoción
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catalogo.map((item) => {
                  const baseMin = Math.min(...Object.values(item.precios || {}).map(Number));
                  const finalMin = precioConDescuento(baseMin, item.descuentoPct);
                  const agotado = item.disponible === false;

                  return (
                    <div
                      key={item.id}
                      className={`bg-white rounded-2xl border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                        agotado ? 'border-red-200 bg-red-50/20' : 'border-gray-200'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex gap-3">
                          <img
                            src={item.imagen}
                            alt={item.nombre}
                            onError={(e) => {
                              e.currentTarget.src = '/logo-arte-y-pizza.jpg';
                            }}
                            className="w-16 h-16 rounded-xl object-cover bg-gray-100 shrink-0 border border-gray-100"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                                {item.categoria}
                              </span>
                              {Number(item.descuentoPct) > 0 && (
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900">
                                  {item.descuentoPct}% DTO
                                </span>
                              )}
                            </div>
                            <h3 className="font-bold text-sm text-gray-900 mt-1 truncate">
                              {item.nombre}
                            </h3>
                            <div className="text-xs font-extrabold text-[#1B4332]">
                              {!item.esCombo && 'Desde '}
                              {formatL(finalMin)}
                              {Number(item.descuentoPct) > 0 && (
                                <span className="ml-1.5 text-gray-400 line-through font-normal">
                                  {formatL(baseMin)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quick Discount Buttons */}
                        <div>
                          <span className="text-[11px] font-semibold text-gray-500 block mb-1">
                            Descuento rápido en vivo:
                          </span>
                          <div className="flex gap-1 flex-wrap">
                            {[0, 10, 15, 20, 25, 30].map((pct) => (
                              <button
                                key={pct}
                                type="button"
                                onClick={() => {
                                  updateCatalogo((prev) =>
                                    prev.map((x) =>
                                      x.id === item.id ? { ...x, descuentoPct: pct } : x
                                    )
                                  );
                                  showToast(
                                    pct > 0
                                      ? `Descuento ${pct}% activado en "${item.nombre}"`
                                      : `Descuento retirado de "${item.nombre}"`
                                  );
                                }}
                                className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                                  Number(item.descuentoPct) === pct
                                    ? 'bg-[#FDE047] text-gray-900 border-amber-400'
                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                }`}
                              >
                                {pct === 0 ? 'Sin dto' : `${pct}%`}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-1.5 flex-wrap">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              updateCatalogo((prev) =>
                                prev.map((x) =>
                                  x.id === item.id ? { ...x, masVendido: !x.masVendido } : x
                                )
                              );
                            }}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 border ${
                              item.masVendido
                                ? 'bg-amber-50 text-amber-900 border-amber-300'
                                : 'bg-white text-gray-500 border-gray-200'
                            }`}
                          >
                            <Star className="w-3 h-3" />
                            Más vendido
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const nextDisp = item.disponible === false;
                              updateCatalogo((prev) =>
                                prev.map((x) =>
                                  x.id === item.id ? { ...x, disponible: nextDisp } : x
                                )
                              );
                              showToast(
                                nextDisp
                                  ? `"${item.nombre}" disponible nuevamente`
                                  : `"${item.nombre}" pausado como Agotado`,
                                nextDisp ? 'success' : 'warning'
                              );
                            }}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                              agotado
                                ? 'bg-red-100 text-red-700 border-red-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            {agotado ? 'Agotado' : 'Disponible'}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setIsNewItem(false);
                            setEditItem({ ...item, precios: { ...(item.precios || {}) } });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" />
                          Editar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== 7. CLIENTES ==================== */}
          {section === 'clientes' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Directorio de clientes</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      RPF-01 · Posventa
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Direcciones, RTN, condiciones de pago y notas de atención sin buscar chats viejos.
                  </p>
                </div>
                <button
                  onClick={() => setShowNuevoCliente(true)}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Nuevo cliente
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5 flex-wrap">
                  {['Todos', ...CANALES].map((t) => (
                    <button
                      key={t}
                      onClick={() => setClienteFiltro(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        clienteFiltro === t
                          ? 'bg-[#1B4332] text-white'
                          : 'bg-white border border-gray-200 text-gray-600'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={clienteBusqueda}
                  onChange={(e) => setClienteBusqueda(e.target.value)}
                  placeholder="Buscar por nombre o teléfono..."
                  className="px-3 py-1.5 text-xs rounded-xl border border-gray-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {state.clientes
                  .filter((c) => clienteFiltro === 'Todos' || c.tipo === clienteFiltro)
                  .filter((c) => {
                    const q = clienteBusqueda.trim().toLowerCase();
                    return (
                      !q ||
                      c.nombre.toLowerCase().includes(q) ||
                      c.telefono.toLowerCase().includes(q)
                    );
                  })
                  .map((c) => (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-sm text-gray-900">{c.nombre}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 shrink-0">
                            {c.tipo}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{c.telefono}</p>
                        <p className="text-xs text-gray-500">{c.direccion}</p>
                        <p className="text-[11px] font-semibold text-[#8B261D] mt-1.5">
                          Pago: {c.condicionPago}
                        </p>
                      </div>

                      <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => setPerfilCliente(c)}
                          className="flex-1 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700"
                        >
                          Perfil del cliente
                        </button>
                        {sesion.permisos.includes('caja') && (
                          <button
                            onClick={() => {
                              setCajaCliente(c.nombre);
                              setCajaTelefono(c.telefono);
                              setCajaDireccion(c.direccion);
                              setCajaRtn(c.rtn || '');
                              handleChangeCanalCaja(c.tipo);
                              setSection('caja');
                            }}
                            className="flex-1 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold"
                          >
                            Tomar pedido
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ==================== 8. INVENTARIO ==================== */}
          {section === 'inventario' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Inventario por zona</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      ABA.IN.001 · GPC-01
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Control en Bodega, Congelador y Estante de cajas con alertas de faltantes.
                  </p>
                </div>

                <button
                  onClick={() => setShowListaCompras(true)}
                  className="px-4 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <ClipboardList className="w-4 h-4" />
                  Lista de compras ({lowStockItems.length})
                </button>
              </div>

              <div className="flex gap-1.5 flex-wrap">
                {['Todas', 'Bodega (secos)', 'Congelador (fríos)', 'Estante de cajas'].map((z) => (
                  <button
                    key={z}
                    onClick={() => setZonaFiltro(z)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      zonaFiltro === z
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-white border border-gray-200 text-gray-600'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                      <tr>
                        <th className="p-3.5">Ingrediente / Material</th>
                        <th className="p-3.5">Zona</th>
                        <th className="p-3.5">Proveedor</th>
                        <th className="p-3.5">Existencia / Mínimo</th>
                        <th className="p-3.5">Vencimiento</th>
                        <th className="p-3.5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {state.inventario
                        .filter((i) => zonaFiltro === 'Todas' || i.zona === zonaFiltro)
                        .map((i) => {
                          const low = i.stock <= i.minimo;
                          return (
                            <tr key={i.id} className={low ? 'bg-red-50/40' : 'hover:bg-gray-50'}>
                              <td className="p-3.5 font-bold text-gray-900">
                                {i.nombre}
                                {low && (
                                  <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                                    Hace falta
                                  </span>
                                )}
                              </td>
                              <td className="p-3.5 text-gray-600">{i.zona}</td>
                              <td className="p-3.5 text-gray-600">{i.proveedor}</td>
                              <td className="p-3.5">
                                <span className={`font-extrabold ${low ? 'text-red-600' : 'text-gray-900'}`}>
                                  {i.stock} {i.unidad}
                                </span>{' '}
                                <span className="text-gray-400">/ mín. {i.minimo}</span>
                              </td>
                              <td className="p-3.5 text-gray-600">{i.vence}</td>
                              <td className="p-3.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    onClick={() =>
                                      updateState((prev) => ({
                                        ...prev,
                                        inventario: prev.inventario.map((x) =>
                                          x.id === i.id
                                            ? { ...x, stock: Math.max(0, x.stock - 1) }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEntradaModal(i);
                                      setEntradaCant('5');
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-semibold"
                                  >
                                    + Entrada
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 9. COBROS Y CRÉDITOS ==================== */}
          {section === 'cobros' && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-gray-900">Cobros y Créditos</h1>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                    FIN.FC.020
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Seguimiento de escuelas con convenio, mayoristas, PedidosYa y saldos de eventos.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                  <span className="text-xs text-gray-500">Total por cobrar</span>
                  <div className="text-2xl font-extrabold text-gray-900 mt-1">
                    {formatL(totalPorCobrar)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-red-200 shadow-xs">
                  <span className="text-xs text-red-600 font-semibold">Total atrasado</span>
                  <div className="text-2xl font-extrabold text-red-600 mt-1">
                    {formatL(totalAtrasado)}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs">
                  <span className="text-xs text-emerald-700 font-semibold">Cobrado esta semana</span>
                  <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                    {formatL(cobradoSemana)}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                      <tr>
                        <th className="p-3.5">Factura / Cliente</th>
                        <th className="p-3.5">Plazo</th>
                        <th className="p-3.5">Pendiente</th>
                        <th className="p-3.5">Estado</th>
                        <th className="p-3.5 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {state.cobros.map((c) => {
                        const saldo = Math.max(0, c.montoTotal - c.montoPagado);
                        const tel = (c.telefono || WHATSAPP_EMPRESA).replace(/\D/g, '');
                        const target = tel.startsWith('504') ? tel : `504${tel}`;
                        return (
                          <tr key={c.id} className="hover:bg-gray-50">
                            <td className="p-3.5">
                              <div className="font-bold text-gray-900">{c.cliente}</div>
                              <div className="text-[11px] text-gray-500 font-mono">{c.factura}</div>
                            </td>
                            <td className="p-3.5 text-gray-600">
                              <div>{c.tipo}</div>
                              <div className="text-[11px] text-gray-400">Vence: {c.vencimiento}</div>
                            </td>
                            <td className="p-3.5">
                              <div className="font-extrabold text-gray-900">{formatL(saldo)}</div>
                              {c.montoPagado > 0 && saldo > 0 && (
                                <div className="text-[10px] text-emerald-700">
                                  Abonado: {formatL(c.montoPagado)}
                                </div>
                              )}
                            </td>
                            <td className="p-3.5">
                              {c.estado === 'pagado' && (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                                  Pagado
                                </span>
                              )}
                              {c.estado === 'al_dia' && (
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                                  Al día
                                </span>
                              )}
                              {c.estado === 'por_vencer' && (
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                                  Por vencer
                                </span>
                              )}
                              {c.estado === 'vencido' && (
                                <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                                  Vencido ({c.diasAtraso} días)
                                </span>
                              )}
                            </td>
                            <td className="p-3.5 text-right">
                              {c.estado !== 'pagado' && (
                                <div className="inline-flex gap-1.5">
                                  <button
                                    onClick={() => {
                                      setPagoModal(c);
                                      setPagoMonto(String(saldo));
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-semibold"
                                  >
                                    Registrar pago
                                  </button>
                                  <a
                                    href={`https://wa.me/${target}?text=${encodeURIComponent(`Estimados ${c.cliente}, les saludamos cordialmente de Arte y Pizza (${TELEFONO_EMPRESA}). Les recordamos el saldo pendiente de ${formatL(saldo)} correspondiente a la factura ${c.factura} (vencimiento ${c.vencimiento}). Agradecemos su confirmación.`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold inline-flex items-center gap-1"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    Recordar
                                  </a>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== MODALS ==================== */}

      {/* Reportar Falla en Cocina Modal */}
      {fallaModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleGuardarFallaCocina}
            className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                <Flag className="w-4 h-4 text-amber-600" />
                Reportar falla — Orden #{fallaModalOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setFallaModalOrder(null)}
                className="p-1 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Se sumará automáticamente a la tabla de Causas de fallas del día en Resumen.
            </p>

            <div className="space-y-2">
              {CAUSAS_FALLA_COCINA.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFallaCausa(c)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${
                    fallaCausa === c
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={fallaNota}
              onChange={(e) => setFallaNota(e.target.value)}
              placeholder="Detalle breve (opcional)"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setFallaModalOrder(null)}
                className="flex-1 py-2 rounded-xl bg-gray-100 text-xs font-bold text-gray-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#8B261D] text-white text-xs font-bold"
              >
                Guardar falla
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit / Add Product Modal (Menú y Promociones) */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditProduct}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl max-h-[92vh] overflow-y-auto space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-gray-900">
                {isNewItem ? 'Nuevo producto / promoción' : 'Editar producto del menú'}
              </h3>
              <button type="button" onClick={() => setEditItem(null)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nombre *</label>
              <input
                type="text"
                required
                value={editItem.nombre}
                onChange={(e) => setEditItem({ ...editItem, nombre: e.target.value })}
                placeholder="Ej. Combo Pareja 2x1"
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Descripción</label>
              <textarea
                rows="2"
                value={editItem.descripcion}
                onChange={(e) => setEditItem({ ...editItem, descripcion: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Categoría</label>
                <select
                  value={editItem.categoria}
                  onChange={(e) => setEditItem({ ...editItem, categoria: e.target.value })}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-gray-300 bg-white"
                >
                  <option>Promos</option>
                  <option>Combos</option>
                  <option>Pizzas clásicas</option>
                  <option>Especiales</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Descuento (%)</label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  value={editItem.descuentoPct}
                  onChange={(e) => setEditItem({ ...editItem, descuentoPct: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="chk-combo"
                type="checkbox"
                checked={Boolean(editItem.esCombo)}
                onChange={(e) => setEditItem({ ...editItem, esCombo: e.target.checked })}
              />
              <label htmlFor="chk-combo" className="text-xs font-semibold text-gray-700">
                Es combo / promoción de precio único
              </label>
            </div>

            {editItem.esCombo ? (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Precio regular en Lempiras (L)
                </label>
                <input
                  type="number"
                  min="1"
                  value={editItem.precios?.Único || 250}
                  onChange={(e) =>
                    setEditItem({
                      ...editItem,
                      precios: { ...editItem.precios, Único: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
                />
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {['8"', '10"', '12"'].map((sz) => (
                  <div key={sz}>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Precio {sz} (L)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editItem.precios?.[sz] || 0}
                      onChange={(e) =>
                        setEditItem({
                          ...editItem,
                          precios: { ...editItem.precios, [sz]: Number(e.target.value) },
                        })
                      }
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-gray-300"
                    />
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Enlace de foto (opcional)
              </label>
              <input
                type="url"
                value={editItem.imagen || ''}
                onChange={(e) => setEditItem({ ...editItem, imagen: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditItem(null)}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 text-xs font-bold text-gray-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Guardar y publicar en vivo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QR & Cloud Connection Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#8B261D]" />
                Código QR y Conexión en vivo
              </h3>
              <button
                onClick={() => setShowQrModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  1. Enlace de Firebase Realtime Database
                </label>
                <input
                  type="url"
                  value={tempFbUrl}
                  onChange={(e) => setTempFbUrl(e.target.value)}
                  placeholder="https://arte-y-pizza-xxxxx-default-rtdb.firebaseio.com"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  2. Enlace público de la App 1 (Menú de Pedidos en Vercel)
                </label>
                <input
                  type="url"
                  value={tempApp1Url}
                  onChange={(e) => setTempApp1Url(e.target.value)}
                  placeholder="https://arte-y-pizza-menu.vercel.app"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
                />
              </div>

              <button
                onClick={handleSaveCloudSettings}
                className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold"
              >
                Guardar y generar código QR
              </button>
            </div>

            {connectedApp1Link ? (
              <div className="bg-[#F8F6F2] border border-stone-200 rounded-2xl p-4 text-center space-y-3">
                <p className="text-xs font-bold text-gray-800">
                  Escanea este QR desde el celular para abrir el Menú en vivo:
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(connectedApp1Link)}`}
                  alt="Código QR Menú Arte y Pizza"
                  className="w-48 h-48 mx-auto rounded-xl border border-stone-300 bg-white p-2"
                />
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-stone-200">
                    <span className="text-[11px] truncate flex-1 text-gray-600">
                      <strong>Clientes (App 1):</strong> {connectedApp1Link}
                    </span>
                    <button
                      onClick={() => copyText(connectedApp1Link, 'app1')}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold flex items-center gap-1"
                    >
                      {copiedKey === 'app1' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      Copiar
                    </button>
                  </div>

                  <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-stone-200">
                    <span className="text-[11px] truncate flex-1 text-gray-600">
                      <strong>Equipo (App 2):</strong> {connectedApp2Link}
                    </span>
                    <button
                      onClick={() => copyText(connectedApp2Link, 'app2')}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold flex items-center gap-1"
                    >
                      {copiedKey === 'app2' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      Copiar
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 text-center bg-gray-50 p-3 rounded-xl">
                Pega arriba el enlace de tu App 1 en Vercel para generar el código QR automáticamente.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Print Ticket Modal (with Official Logo & +504 9580-0389) */}
      {ticketOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-4">
            <div id="ticket-imprimible" className="font-mono text-xs space-y-2 text-gray-900">
              <div className="text-center border-b border-dashed border-gray-400 pb-2.5">
                <img
                  src="/logo-arte-y-pizza.jpg"
                  alt="Arte y Pizza"
                  className="w-16 h-16 object-contain mx-auto mb-1"
                />
                <div className="font-bold text-sm">ARTE Y PIZZA</div>
                <div>"El secreto del arte está en tu paladar"</div>
                <div>Tegucigalpa, Honduras · Tel: {TELEFONO_EMPRESA}</div>
              </div>
              <div className="space-y-0.5">
                <div>Orden: #{ticketOrder.id}</div>
                <div>Hora: {ticketOrder.hora}</div>
                <div>Cliente: {ticketOrder.cliente}</div>
                {ticketOrder.rtn && <div>RTN: {ticketOrder.rtn}</div>}
                <div>Canal: {ticketOrder.canal}</div>
                <div>Pago: {ticketOrder.metodoPago}</div>
              </div>
              <div className="border-t border-b border-dashed border-gray-400 py-2 space-y-1">
                {(ticketOrder.items || []).map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>
                      {it.cantidad}x {it.nombre} ({it.tamano})
                    </span>
                    <span>{formatL(it.precio * it.cantidad)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-0.5">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatL(ticketOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>ISV (15%):</span>
                  <span>{formatL(ticketOrder.isv)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm pt-1">
                  <span>TOTAL:</span>
                  <span>{formatL(ticketOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setTicketOrder(null)}
                className="flex-1 py-2 rounded-xl bg-gray-100 text-xs font-bold text-gray-700"
              >
                Cerrar
              </button>
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Perfil del cliente Modal */}
      {perfilCliente && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-base text-gray-900">{perfilCliente.nombre}</h3>
                <span className="text-xs text-emerald-700 font-semibold">{perfilCliente.tipo}</span>
              </div>
              <button
                onClick={() => setPerfilCliente(null)}
                className="p-1.5 rounded-full hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 text-xs space-y-1 text-gray-700">
              <div><strong>Teléfono:</strong> {perfilCliente.telefono}</div>
              <div><strong>Dirección:</strong> {perfilCliente.direccion}</div>
              <div><strong>RTN:</strong> {perfilCliente.rtn || 'No registrado'}</div>
              <div><strong>Condición de pago:</strong> {perfilCliente.condicionPago}</div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-gray-700">Notas de atención y seguimiento</div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {(perfilCliente.notas || []).map((n, i) => (
                  <div key={i} className="text-xs bg-amber-50 border border-amber-100 p-2 rounded-lg text-gray-700">
                    {n}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nuevaNota}
                  onChange={(e) => setNuevaNota(e.target.value)}
                  placeholder="Agregar preferencia, queja o cortesía..."
                  className="flex-1 px-3 py-2 text-xs rounded-xl border border-gray-300"
                />
                <button
                  onClick={() => {
                    if (!nuevaNota.trim()) return;
                    const noteText = `${nuevaNota.trim()} (${sesion.nombre})`;
                    updateState((prev) => ({
                      ...prev,
                      clientes: prev.clientes.map((c) =>
                        c.id === perfilCliente.id ? { ...c, notas: [noteText, ...(c.notas || [])] } : c
                      ),
                    }));
                    setPerfilCliente((prev) => ({
                      ...prev,
                      notas: [noteText, ...(prev.notas || [])],
                    }));
                    setNuevaNota('');
                    showToast('Nota guardada en el perfil del cliente');
                  }}
                  className="px-3 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nuevo Cliente Modal */}
      {showNuevoCliente && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">Registrar nuevo cliente</h3>
              <button onClick={() => setShowNuevoCliente(false)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={ncNombre}
              onChange={(e) => setNcNombre(e.target.value)}
              placeholder="Nombre o empresa *"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />
            <select
              value={ncTipo}
              onChange={(e) => setNcTipo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 bg-white"
            >
              {CANALES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="tel"
              value={ncTel}
              onChange={(e) => setNcTel(e.target.value)}
              placeholder="Teléfono *"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />
            <input
              type="text"
              value={ncDir}
              onChange={(e) => setNcDir(e.target.value)}
              placeholder="Dirección *"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />
            <input
              type="text"
              value={ncRtn}
              onChange={(e) => setNcRtn(e.target.value)}
              placeholder="RTN (opcional)"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />
            <input
              type="text"
              value={ncPago}
              onChange={(e) => setNcPago(e.target.value)}
              placeholder="Condición de pago"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />
            <button
              onClick={() => {
                if (!ncNombre.trim() || !ncTel.trim()) return;
                updateState((prev) => ({
                  ...prev,
                  clientes: [
                    {
                      id: `CL-${Date.now().toString().slice(-4)}`,
                      nombre: ncNombre.trim(),
                      tipo: ncTipo,
                      telefono: ncTel.trim(),
                      direccion: ncDir.trim() || 'Tegucigalpa',
                      rtn: ncRtn.trim(),
                      condicionPago: ncPago.trim() || 'Efectivo',
                      notas: [`Registrado por ${sesion.nombre}`],
                    },
                    ...prev.clientes,
                  ],
                }));
                setNcNombre('');
                setNcTel('');
                setNcDir('');
                setNcRtn('');
                setShowNuevoCliente(false);
                showToast('Cliente agregado al directorio');
              }}
              className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
            >
              Guardar cliente
            </button>
          </div>
        </div>
      )}

      {/* Registrar Entrada Inventario Modal */}
      {entradaModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-3">
            <h3 className="font-bold text-sm">Registrar entrada: {entradaModal.nombre}</h3>
            <p className="text-xs text-gray-500">Proveedor habitual: {entradaModal.proveedor}</p>
            <input
              type="number"
              min="1"
              value={entradaCant}
              onChange={(e) => setEntradaCant(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
            />
            <input
              type="text"
              value={entradaObs}
              onChange={(e) => setEntradaObs(e.target.value)}
              placeholder="Observación de recepción"
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setEntradaModal(null)}
                className="flex-1 py-2 rounded-xl bg-gray-100 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const qty = Math.max(1, parseInt(entradaCant, 10) || 0);
                  updateState((prev) => ({
                    ...prev,
                    inventario: prev.inventario.map((x) =>
                      x.id === entradaModal.id ? { ...x, stock: x.stock + qty } : x
                    ),
                  }));
                  setEntradaModal(null);
                  showToast(`+${qty} ${entradaModal.unidad} ingresados por ${sesion.nombre}`);
                }}
                className="flex-1 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Confirmar entrada
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Compras Modal */}
      {showListaCompras && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">Lista de compras urgente</h3>
              <button onClick={() => setShowListaCompras(false)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl">
                ¡Todo el inventario está por encima del mínimo!
              </p>
            ) : (
              <div className="space-y-2">
                {lowStockItems.map((i) => (
                  <div
                    key={i.id}
                    className="p-3 rounded-xl bg-red-50/70 border border-red-100 flex justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-gray-900">{i.nombre}</div>
                      <div className="text-gray-500">Proveedor: {i.proveedor}</div>
                    </div>
                    <div className="text-right font-bold text-red-700">
                      Quedan {i.stock} / mín. {i.minimo}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => {
                const txt =
                  'Lista de compras Arte y Pizza:\n' +
                  lowStockItems
                    .map((i) => `• ${i.nombre} (${i.proveedor}) — Actual: ${i.stock}, Mínimo: ${i.minimo}`)
                    .join('\n');
                copyText(txt, 'compras');
                showToast('Lista de compras copiada');
              }}
              className="w-full py-2.5 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
            >
              Copiar lista para WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* Registrar Pago Modal */}
      {pagoModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-3">
            <h3 className="font-bold text-sm">Registrar pago — {pagoModal.cliente}</h3>
            <p className="text-xs text-gray-500">
              Saldo pendiente: {formatL(pagoModal.montoTotal - pagoModal.montoPagado)}
            </p>
            <input
              type="number"
              step="0.01"
              value={pagoMonto}
              onChange={(e) => setPagoMonto(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300"
            />
            <select
              value={pagoMetodo}
              onChange={(e) => setPagoMetodo(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 bg-white"
            >
              <option>Transferencia bancaria</option>
              <option>Efectivo</option>
              <option>Cheque / Depósito</option>
            </select>
            <div className="flex gap-2">
              <button
                onClick={() => setPagoModal(null)}
                className="flex-1 py-2 rounded-xl bg-gray-100 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const abono = Math.max(0, parseFloat(pagoMonto) || 0);
                  if (abono <= 0) return;
                  updateState((prev) => ({
                    ...prev,
                    cobros: prev.cobros.map((c) => {
                      if (c.id !== pagoModal.id) return c;
                      const nuevoPagado = Math.min(c.montoTotal, c.montoPagado + abono);
                      const liquidado = nuevoPagado >= c.montoTotal - 0.01;
                      return {
                        ...c,
                        montoPagado: nuevoPagado,
                        estado: liquidado ? 'pagado' : c.estado,
                      };
                    }),
                  }));
                  setPagoModal(null);
                  showToast(`Pago de ${formatL(abono)} registrado por ${sesion.nombre}`);
                }}
                className="flex-1 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Confirmar pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
