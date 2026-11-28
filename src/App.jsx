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
  Pizza,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  ClipboardList,
  ShoppingBag,
  Sparkles,
  DollarSign,
  Calendar,
} from 'lucide-react';

const LS_STATE_KEY = 'arte_y_pizza_sistema_estado_v2';
const LS_ONLINE_KEY = 'arte_y_pizza_pedidos_online_v2';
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
    permisos: ['resumen', 'caja', 'despacho', 'clientes'],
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

const MENU_PIZZAS = [
  { id: 'margarita', nombre: 'Margarita Artesanal', precios: { '8"': 145, '10"': 210, '12"': 285 } },
  { id: 'pepperoni', nombre: 'Pepperoni de la Casa', precios: { '8"': 165, '10"': 235, '12"': 315 } },
  { id: 'suprema', nombre: 'Suprema Arte y Pizza', precios: { '8"': 185, '10"': 265, '12"': 350 } },
  { id: 'pollo_hongos', nombre: 'Pollo y Hongos', precios: { '8"': 175, '10"': 250, '12"': 330 } },
  { id: 'cuatro_quesos', nombre: 'Cuatro Quesos', precios: { '8"': 170, '10"': 245, '12"': 325 } },
  { id: 'saludable', nombre: 'Especial Saludable', precios: { '8"': 155, '10"': 220, '12"': 295 } },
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

function createInitialState() {
  const now = Date.now();
  return {
    updatedAt: now,
    nextOrderNum: 109,
    masaDisponible: 64,
    lotesMasa: [
      { id: 'M-401', fechaAmasado: 'Hace 48 h', porciones: 40, estado: 'Lista para usar (PEPS)' },
      { id: 'M-402', fechaAmasado: 'Hace 24 h', porciones: 50, estado: 'En reposo (lista mañana)' },
    ],
    pedidos: [
      {
        id: 105,
        cliente: 'María José Pineda',
        telefono: '+504 9812-4410',
        direccion: 'Col. Lomas del Guijarro, Casa 14',
        canal: 'Particular',
        metodoPago: 'Transferencia bancaria',
        esCredito: false,
        items: [
          { nombre: 'Pepperoni de la Casa', tamano: '12"', cantidad: 1, precio: 315 },
          { nombre: 'Margarita Artesanal', tamano: '10"', cantidad: 1, precio: 210 },
        ],
        subtotal: 525,
        isv: 78.75,
        total: 603.75,
        estado: 'entregado',
        motorista: 'Carlos Hernández (Moto 1)',
        hora: '11:15 AM',
        creadoEn: now - 75 * 60000,
        registradoPor: 'Valeria Reyes',
      },
      {
        id: 106,
        cliente: 'Escuela Bilingüe Del Valle',
        telefono: '+504 2235-8800',
        direccion: 'Col. Florencia Norte, Portón 2',
        canal: 'Escuela crédito',
        metodoPago: 'Crédito (1 semana)',
        esCredito: true,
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
        telefono: '+504 9754-3012',
        direccion: 'Col. Tepeyac, Edificio Plaza',
        canal: 'PedidosYa',
        metodoPago: 'Pago en plataforma (2 sem)',
        esCredito: true,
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
        telefono: '+504 9941-2209',
        direccion: 'Res. Las Uvas, Bloque C',
        canal: 'Particular',
        metodoPago: 'Efectivo',
        esCredito: false,
        items: [
          { nombre: 'Cuatro Quesos', tamano: '10"', cantidad: 1, precio: 245 },
          { nombre: 'Pollo y Hongos', tamano: '10"', cantidad: 1, precio: 250 },
        ],
        subtotal: 495,
        isv: 74.25,
        total: 569.25,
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
        telefono: '+504 9910-5500',
        direccion: 'Bodega Central, salida a SPS (50 puntos)',
        rtn: '08019015442108',
        condicionPago: 'Crédito (2-6 semanas)',
        notas: ['Lote habitual ~220 cajas surtidas (8", 10", 12"). Programar 3 días antes.'],
      },
      {
        id: 'CL-02',
        nombre: 'Escuela Bilingüe Del Valle',
        tipo: 'Escuela crédito',
        telefono: '+504 2235-8800',
        direccion: 'Col. Florencia Norte, Portón 2',
        rtn: '08019008112233',
        condicionPago: 'Crédito (1 semana)',
        notas: ['Pizzas saludables empacadas por pieza individual para los niños.'],
      },
      {
        id: 'CL-03',
        nombre: 'Instituto San Ángel',
        tipo: 'Escuela contado',
        telefono: '+504 2231-9045',
        direccion: 'Blvd. Morazán, contiguo a parqueo sur',
        rtn: '08019011998877',
        condicionPago: 'Contado (Transferencia)',
        notas: ['Pide los viernes de actividades escolares.'],
      },
      {
        id: 'CL-04',
        nombre: 'Hotel Plaza Colonial Comayagua',
        tipo: 'Mayorista',
        telefono: '+504 9765-4321',
        direccion: 'Centro Histórico, Comayagua',
        rtn: '03019014778899',
        condicionPago: 'Crédito (2-6 semanas)',
        notas: ['Envío por camión refrigerado los jueves.'],
      },
      {
        id: 'CL-05',
        nombre: 'Eventos Elegantes HN (Boda Familia Soto)',
        tipo: 'Evento en vivo',
        telefono: '+504 9882-6611',
        direccion: 'Hacienda El Trapiche, Tegucigalpa',
        rtn: '',
        condicionPago: 'Anticipo 50% + Saldo',
        notas: ['Menú temático en colores dorado y verde oliva. Estación en vivo para 120 invitados.'],
      },
      {
        id: 'CL-06',
        nombre: 'Plataforma PedidosYa',
        tipo: 'PedidosYa',
        telefono: '+504 2200-0000',
        direccion: 'Recolección en cocina por repartidor app',
        rtn: '08019020123456',
        condicionPago: 'Liquidación cada 2 semanas',
        notas: ['No cobrar con terminal POS en local.'],
      },
      {
        id: 'CL-07',
        nombre: 'María José Pineda',
        tipo: 'Particular',
        telefono: '+504 9812-4410',
        direccion: 'Col. Lomas del Guijarro, Casa 14',
        rtn: '',
        condicionPago: 'Contado',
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
        telefono: '50499105500',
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
        telefono: '50422358800',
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
        telefono: '50422000000',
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
        telefono: '50497654321',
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
        telefono: '50498826611',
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
    telefono: '+504 9933-7744',
    direccion: 'Col. Miramontes, 3ra calle, Casa 22',
    rtn: '',
    metodoPago: 'Transferencia bancaria',
    referenciaPago: 'BAC-884129',
    notas: 'Sin cebolla por favor',
    items: [
      { nombre: 'Pepperoni de la Casa', tamano: '12"', cantidad: 1, precio: 315 },
      { nombre: 'Margarita Artesanal', tamano: '10"', cantidad: 1, precio: 210 },
    ],
    subtotal: 525,
    isv: 78.75,
    total: 603.75,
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
      const saved = JSON.parse(localStorage.getItem(LS_SESSION_KEY) || 'null');
      return saved || null;
    } catch {
      return null;
    }
  });
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showDemoCreds, setShowDemoCreds] = useState(false);

  // Navigation & mobile sidebar
  const [section, setSection] = useState('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core state
  const [state, setState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_STATE_KEY) || 'null');
      if (saved && saved.pedidos && saved.inventario) return saved;
    } catch {}
    return createInitialState();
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

  // Live clock & timers
  const [nowTick, setNowTick] = useState(Date.now());
  const [toast, setToast] = useState(null);
  const lastRemoteUpdateRef = useRef(state.updatedAt || 0);
  const prevPendingCountRef = useRef(0);

  // Section-specific local UI states
  // Resumen
  const [resumenFiltro, setResumenFiltro] = useState('todos');
  const [resumenBusqueda, setResumenBusqueda] = useState('');

  // Caja
  const [cajaSizes, setCajaSizes] = useState(() => {
    const m = {};
    MENU_PIZZAS.forEach((p) => (m[p.id] = '10"'));
    return m;
  });
  const [cajaCart, setCajaCart] = useState({});
  const [cajaCliente, setCajaCliente] = useState('');
  const [cajaTelefono, setCajaTelefono] = useState('');
  const [cajaDireccion, setCajaDireccion] = useState('');
  const [cajaRtn, setCajaRtn] = useState('');
  const [cajaCanal, setCajaCanal] = useState('Particular');
  const [cajaPago, setCajaPago] = useState('Efectivo');
  const [cajaError, setCajaError] = useState('');
  const [ticketOrder, setTicketOrder] = useState(null);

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
  const [ncPago, setNcPago] = useState('Contado');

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

  // Ensure active section is allowed for logged-in user
  useEffect(() => {
    if (sesion && !sesion.permisos.includes(section)) {
      setSection(sesion.permisos[0]);
    }
    if (sesion?.usuario === 'motorista') {
      setMotoristaActivo('Carlos Hernández (Moto 1)');
    }
  }, [sesion, section]);

  // Clock tick every 15s
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  // Persist internal state locally + Firebase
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

  // Sync online order status back to App 1 (Firebase + local)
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

  // Poll Firebase for online orders & teammate state updates
  const pollCloud = useCallback(async () => {
    if (fbUrl) {
      try {
        const [resOnline, resSys] = await Promise.all([
          fetch(`${fbUrl}/pedidos_online.json`),
          fetch(`${fbUrl}/sistema_estado_v2.json`),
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
            setState(remoteSys);
            try {
              localStorage.setItem(LS_STATE_KEY, JSON.stringify(remoteSys));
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
      if (e.key === LS_ONLINE_KEY || e.key === LS_STATE_KEY) pollCloud();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(interval);
      if (bc) bc.close();
      window.removeEventListener('storage', onStorage);
    };
  }, [pollCloud]);

  // Notify when a new online order arrives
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
    showToast('Datos de demostración reiniciados');
  };

  // Helpers for order workflow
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
  }) => {
    const esCredito =
      canal === 'Escuela crédito' ||
      canal === 'Mayorista' ||
      canal === 'PedidosYa' ||
      metodoPago.toLowerCase().includes('crédito') ||
      metodoPago.toLowerCase().includes('plataforma');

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
        items,
        subtotal,
        isv,
        total,
        notas,
        estado: 'en_cocina',
        motorista: '',
        hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
        creadoEn: Date.now(),
        registradoPor: sesion?.nombre || 'Caja',
      };

      // Decrement boxes & dough portions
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

      // Add to Cobros y Créditos if credit / PedidosYa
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
            telefono: (telefono || '').replace(/\D/g, ''),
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
    });
    syncOnlineOrderUpdate(o.id, {
      estado: 'en_cocina',
      numeroInterno: num,
      aprobadoPor: sesion?.nombre || 'Caja',
    });
    showToast(`Pedido ${o.id} aprobado como Orden #${num} y enviado a Cocina`);
  };

  const handlePedirCorreccionOnline = (o) => {
    syncOnlineOrderUpdate(o.id, { estado: 'correccion' });
    const cleanPhone = (o.telefono || '').replace(/\D/g, '');
    const msg = `Hola ${o.cliente}, te escribimos de *Arte y Pizza* respecto a tu pedido *${o.id}*. Para poder pasarlo a cocina necesitamos confirmar un dato de tu entrega o comprobante de pago. ¡Gracias!`;
    window.open(
      `https://wa.me/${cleanPhone.startsWith('504') ? cleanPhone : '504' + cleanPhone}?text=${encodeURIComponent(msg)}`,
      '_blank'
    );
    showToast(`Pedido ${o.id} marcado en corrección`);
  };

  const handleCancelarOnline = (o) => {
    syncOnlineOrderUpdate(o.id, { estado: 'cancelado' });
    showToast(`Pedido en línea ${o.id} cancelado`, 'warning');
  };

  const handleSimularPedidoPlanB = () => {
    const id = `WEB-${Math.floor(200 + Math.random() * 799)}`;
    const demo = {
      id,
      tipoSolicitud: 'normal',
      canal: 'Particular',
      cliente: 'Ing. Roberto Zelaya (Prueba en vivo)',
      telefono: '+504 9921-6543',
      direccion: 'Col. Humuya, 2da avenida, Casa 8',
      rtn: '',
      metodoPago: 'Transferencia bancaria',
      referenciaPago: 'FICOHSA-44219',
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

  // Caja manual order cart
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

  const updateCajaCart = (pizza, tamano, delta) => {
    const key = `${pizza.id}__${tamano}`;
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
          pizzaId: pizza.id,
          nombre: pizza.nombre,
          tamano,
          precio: pizza.precios[tamano],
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
      setCajaError('Agrega al menos una pizza del menú antes de enviar a cocina.');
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
    showToast(`Orden #${num} registrada y enviada a Pantalla de cocina`);
  };

  // Order status transitions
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

  // Counts for badges
  const enCocinaCount = state.pedidos.filter((p) => p.estado === 'en_cocina').length;
  const listosCount = state.pedidos.filter((p) => p.estado === 'listo').length;
  const enCaminoCount = state.pedidos.filter((p) => p.estado === 'en_camino').length;
  const lowStockItems = state.inventario.filter((i) => i.stock <= i.minimo);
  const cobrosVencidosCount = state.cobros.filter((c) => c.estado === 'vencido').length;

  // Resumen metrics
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
    showToast('Configuración de conexión guardada');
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
          <div className="bg-[#1B4332] px-6 py-7 text-center text-white">
            <div className="w-14 h-14 rounded-2xl bg-[#8B261D] mx-auto flex items-center justify-center shadow-lg border border-white/20 mb-3">
              <Pizza className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">Sistema de Arte y Pizza</h1>
            <p className="text-xs text-emerald-100/80 italic mt-1">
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

            {/* Discreet demo credentials drawer */}
            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowDemoCreds(!showDemoCreds)}
                className="w-full text-xs text-gray-500 hover:text-[#1B4332] flex items-center justify-center gap-1 py-1 font-medium"
              >
                <span>Ver accesos de demostración (para ensayos)</span>
                {showDemoCreds ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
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

  // ==================== SIDEBAR MENU DEFINITION ====================
  const navOperacion = [
    { id: 'resumen', label: 'Resumen', icon: LayoutDashboard, badge: 0 },
    { id: 'caja', label: 'Caja', icon: ShoppingCart, badge: pendingOnline.length },
    { id: 'cocina', label: 'Pantalla de cocina', icon: ChefHat, badge: enCocinaCount },
    { id: 'despacho', label: 'Despacho', icon: Truck, badge: listosCount },
    { id: 'motorista', label: 'Motorista', icon: Bike, badge: enCaminoCount },
  ].filter((item) => sesion.permisos.includes(item.id));

  const navControl = [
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
            <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-[#D94E41] text-white min-w-[20px] text-center">
              {item.badge}
            </span>
          )}
        </button>
      );
    });

  const ultimoPedido = state.pedidos[0] || null;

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

      {/* Mobile Sidebar Overlay */}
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
          {/* Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#8B261D] flex items-center justify-center border border-white/20 shrink-0">
                <Pizza className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-extrabold text-sm leading-tight">Arte y Pizza</div>
                <div className="text-[10px] text-emerald-200/80">Sistema operativo</div>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Connection pill */}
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

          {/* Group 1: Operación diaria */}
          {navOperacion.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-200/60 mb-1.5">
                Operación diaria
              </div>
              {renderNavItems(navOperacion)}
            </div>
          )}

          {/* Group 2: Control del negocio */}
          {navControl.length > 0 && (
            <div className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-emerald-200/60 mb-1.5">
                Control del negocio
              </div>
              {renderNavItems(navControl)}
            </div>
          )}
        </div>

        {/* Bottom tools & user */}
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl bg-gray-100 text-gray-700"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-[#1B4332]">Sistema de Arte y Pizza</span>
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
                    Vista general de pedidos activos, ventas del día y cuentas pendientes.
                  </p>
                </div>
                <div className="text-xs font-medium text-gray-500 bg-white px-3 py-1.5 rounded-xl border border-gray-200">
                  {new Date(nowTick).toLocaleDateString('es-HN', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
                  })}
                </div>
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

              {/* Top Pizzas + Table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
                  <h2 className="font-bold text-gray-900 text-sm">Pizzas más vendidas hoy</h2>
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
                        className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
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
                    {pendingOnline.map((o) => (
                      <div
                        key={o.id}
                        className="p-4 rounded-xl border border-stone-200 bg-[#FBF9F6] space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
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
                    ))}
                  </div>
                )}
              </div>

              {/* MAIN POS GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left: Menu */}
                <div className="lg:col-span-7 space-y-3">
                  <h2 className="font-bold text-gray-800 text-sm">Menú rápido (8", 10" y 12")</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {MENU_PIZZAS.map((p) => {
                      const sz = cajaSizes[p.id] || '10"';
                      const qty = cajaCart[`${p.id}__${sz}`]?.cantidad || 0;
                      return (
                        <div
                          key={p.id}
                          className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="font-bold text-sm text-gray-900">{p.nombre}</div>
                            <div className="grid grid-cols-3 gap-1.5 mt-2">
                              {['8"', '10"', '12"'].map((t) => (
                                <button
                                  key={t}
                                  type="button"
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
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <span className="font-extrabold text-sm text-gray-900">
                              {formatL(p.precios[sz])}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateCajaCart(p, sz, -1)}
                                className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-bold">{qty}</span>
                              <button
                                type="button"
                                onClick={() => updateCajaCart(p, sz, 1)}
                                className="w-7 h-7 rounded-lg bg-[#8B261D] hover:bg-[#731F17] text-white flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Order Form + Last Order Tracker */}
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
                            setCajaCanal(cl.tipo);
                            setCajaPago(cl.condicionPago);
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
                        onChange={(e) => setCajaCanal(e.target.value)}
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
                        onChange={(e) => setCajaPago(e.target.value)}
                        className="px-2.5 py-2 text-xs rounded-xl border border-gray-300 bg-white"
                      >
                        <option>Efectivo</option>
                        <option>Transferencia bancaria</option>
                        <option>Tarjeta (POS)</option>
                        <option>Crédito (1 semana)</option>
                        <option>Crédito (2-6 semanas)</option>
                        <option>Pago en plataforma (2 sem)</option>
                      </select>
                    </div>

                    {/* Cart Summary */}
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 space-y-1 text-xs">
                      {cajaCartItems.length === 0 ? (
                        <div className="text-gray-400 text-center py-2">
                          Agrega pizzas del menú de la izquierda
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

                  {/* Last Order Tracker */}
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
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-gray-900">Pantalla de cocina</h1>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-gray-200 text-gray-600">
                      PRO.EL.014 · PRO.EL.018
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Control de masa fermentada (48 horas) y comandas en preparación.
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
                              {p.canal === 'Mayorista' && (
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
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
                                <div className="text-xs text-amber-800 pt-1 border-t border-gray-200">
                                  Nota: {p.notas}
                                </div>
                              )}
                            </div>
                          </div>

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
                {/* Col 1: Por asignar */}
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
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-bold text-sm text-gray-900">
                                  Orden #{p.id} · {p.cliente}
                                </div>
                                <div className="text-xs text-gray-500">{p.direccion}</div>
                                <div className="text-[11px] text-gray-500 mt-0.5">
                                  {p.canal} · {formatL(p.total)}
                                </div>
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

                {/* Col 2: En camino */}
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
                      const cleanPhone = (p.telefono || '').replace(/\D/g, '');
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
                              href={`tel:${p.telefono}`}
                              className="flex-1 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              Llamar
                            </a>
                            <a
                              href={`https://wa.me/${cleanPhone.startsWith('504') ? cleanPhone : '504' + cleanPhone}?text=${encodeURIComponent(`Hola ${p.cliente}, voy en camino con tu pedido #${p.id} de Arte y Pizza 🍕`)}`}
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

          {/* ==================== 6. CLIENTES ==================== */}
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
                              setCajaCanal(c.tipo);
                              setCajaPago(c.condicionPago);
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

          {/* ==================== 7. INVENTARIO ==================== */}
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

          {/* ==================== 8. COBROS Y CRÉDITOS ==================== */}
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
                                    href={`https://wa.me/${c.telefono}?text=${encodeURIComponent(`Estimados ${c.cliente}, les saludamos cordialmente de Arte y Pizza. Les recordamos el saldo pendiente de ${formatL(saldo)} correspondiente a la factura ${c.factura} (vencimiento ${c.vencimiento}). Agradecemos su confirmación.`)}`}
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
                  Escanea este QR desde el celular para pedir en vivo:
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

      {/* Print Ticket Modal */}
      {ticketOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-4">
            <div id="ticket-imprimible" className="font-mono text-xs space-y-2 text-gray-900">
              <div className="text-center border-b border-dashed border-gray-400 pb-2">
                <div className="font-bold text-sm">ARTE Y PIZZA</div>
                <div>"El secreto del arte está en tu paladar"</div>
                <div>Tegucigalpa, Honduras</div>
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
              placeholder="Condición de pago (ej. Contado / Crédito 1 semana)"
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
                      condicionPago: ncPago.trim() || 'Contado',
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
