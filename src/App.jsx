import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Tag,
  ChefHat,
  Truck,
  Navigation,
  Users,
  Package,
  CreditCard,
  Wifi,
  WifiOff,
  Settings,
  RefreshCw,
  LogOut,
  UserCheck,
  CheckCircle2,
  X,
  Lock,
  Database,
  Calendar,
  History,
  Sliders,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import {
  DEFAULT_FIREBASE_URL,
  TELEFONO_VISIBLE,
  LS_KEYS,
  CHANNEL_NAME,
  ROLES_DEMO,
  DEFAULT_CATALOGO,
  DEFAULT_INVENTARIO,
  DEFAULT_CONFIG_SISTEMA,
  DEFAULT_CONFIG_TIENDA,
  DEFAULT_CUPONES,
  OPCIONES_REGALIA,
  cleanDbUrl,
  calcularCajasPorOrden,
  evaluarCartera,
  buildSimulationPayload,
} from './data/initialData';
import MenuPromosView from './components/MenuPromosView';
import CajaView from './components/CajaView';
import CocinaView from './components/CocinaView';
import { DespachoView, MotoristaView } from './components/DespachoMotoristaView';
import {
  ClientesView,
  InventarioView,
  CobrosView,
} from './components/ClientesInventarioCobrosView';
import ResumenView from './components/ResumenView';
import AgendaView from './components/AgendaView';
import { HistorialView, AdminView } from './components/AdminHistorialView';

const NAV_GROUPS = [
  {
    id: 'principal',
    title: 'Principal',
    items: [
      { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
    ],
  },
  {
    id: 'operacion',
    title: 'Operación diaria (BPM)',
    items: [
      { id: 'caja', label: 'Caja', icon: ShoppingCart },
      { id: 'agenda', label: 'Agenda', icon: Calendar },
      { id: 'cocina', label: 'Cocina', icon: ChefHat },
      { id: 'despacho', label: 'Despacho', icon: Truck },
      { id: 'motorista', label: 'Motorista', icon: Navigation },
    ],
  },
  {
    id: 'comercial',
    title: 'Comercial y Gestión (CRM)',
    items: [
      { id: 'clientes', label: 'Clientes', icon: Users },
      { id: 'menu_promos', label: 'Menú y Promos', icon: Tag },
      { id: 'inventario', label: 'Inventario', icon: Package },
      { id: 'cobros', label: 'Cobros', icon: CreditCard },
    ],
  },
  {
    id: 'control',
    title: 'Control',
    items: [
      { id: 'historial', label: 'Historial', icon: History },
      { id: 'admin', label: 'Admin', icon: Sliders },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const FB_NODES = {
  ORDERS_ONLINE: 'pedidos_online',
  ORDERS_INTERNAL: 'ordenes_internas',
  CATALOGO: 'catalogo_menu_v3',
  CLIENTES: 'clientes',
  INVENTARIO: 'inventario',
  COBRANZA: 'cobranza',
  FALLAS: 'fallas',
  ENCUESTAS: 'encuestas_v3',
  RECLAMOS: 'reclamos_crm',
  LIMPIEZA: 'limpieza_turno',
  CIERRES: 'cierres_caja',
  CONFIG_SISTEMA: 'config_sistema',
  CONFIG_TIENDA: 'config_tienda',
  CUPONES: 'cupones',
};

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function playBellTone() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {}
}

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === 'object') return Object.values(val).filter(Boolean);
  return [];
}

function mergeConfig(remote) {
  if (!remote || typeof remote !== 'object') return { ...DEFAULT_CONFIG_SISTEMA };
  const baseUsers = ROLES_DEMO.map((defRole) => {
    const found = (toArray(remote.usuarios) || []).find((u) => u.id === defRole.id);
    if (!found) return { ...defRole };
    return {
      ...defRole,
      nombre: found.nombre || defRole.nombre,
      clave: found.clave || defRole.clave,
    };
  });
  const remoteDrivers = toArray(remote.motoristas);
  return {
    capacidadDiaria: Number(remote.capacidadDiaria || DEFAULT_CONFIG_SISTEMA.capacidadDiaria),
    accesoRapidoDemo:
      remote.accesoRapidoDemo !== undefined
        ? Boolean(remote.accesoRapidoDemo)
        : DEFAULT_CONFIG_SISTEMA.accesoRapidoDemo,
    modoSistema: remote.modoSistema === 'simulacion' ? 'simulacion' : 'empresa',
    motoristas: remoteDrivers.length ? remoteDrivers : [...DEFAULT_CONFIG_SISTEMA.motoristas],
    usuarios: baseUsers,
  };
}

export default function App() {
  const [configSistema, setConfigSistema] = useState(() =>
    mergeConfig(loadLS(LS_KEYS.CONFIG_SISTEMA, DEFAULT_CONFIG_SISTEMA))
  );
  const [activeRoleId, setActiveRoleId] = useState('gerencia');
  const [activeTab, setActiveTab] = useState('resumen');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [fbUrl, setFbUrl] = useState(() => {
    try {
      const saved = cleanDbUrl(localStorage.getItem(LS_KEYS.FB_URL) || '');
      return saved || DEFAULT_FIREBASE_URL;
    } catch {
      return DEFAULT_FIREBASE_URL;
    }
  });
  const [menuPublicUrl, setMenuPublicUrl] = useState(() => {
    try {
      return localStorage.getItem(LS_KEYS.MENU_URL) || '';
    } catch {
      return '';
    }
  });
  const [showConfig, setShowConfig] = useState(false);
  const [tempFbUrl, setTempFbUrl] = useState(fbUrl);
  const [syncOk, setSyncOk] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState('');
  const [sonidoActivo, setSonidoActivo] = useState(true);

  // Operational states start BLANK by default (Modo Empresa) unless Firebase has live records
  const [catalogo, setCatalogo] = useState(() => loadLS(LS_KEYS.CATALOGO, DEFAULT_CATALOGO));
  const [pedidosOnline, setPedidosOnline] = useState(() => loadLS(LS_KEYS.ORDERS_ONLINE, []));
  const [ordenesInternas, setOrdenesInternas] = useState(() => loadLS(LS_KEYS.ORDERS_INTERNAL, []));
  const [clientes, setClientes] = useState(() => loadLS(LS_KEYS.CLIENTES, []));
  const [inventario, setInventario] = useState(() =>
    loadLS(LS_KEYS.INVENTARIO, DEFAULT_INVENTARIO)
  );
  const [cobranza, setCobranza] = useState(() => loadLS(LS_KEYS.COBRANZA, []));
  const [fallas, setFallas] = useState(() => loadLS(LS_KEYS.FALLAS, []));
  const [encuestas, setEncuestas] = useState(() => loadLS(LS_KEYS.ENCUESTAS, []));
  const [reclamos, setReclamos] = useState(() => loadLS(LS_KEYS.RECLAMOS, []));
  const [limpieza, setLimpieza] = useState(() =>
    loadLS(LS_KEYS.LIMPIEZA, { mesas: false, utensilios: false, horno: false })
  );
  const [cierresCaja, setCierresCaja] = useState(() => loadLS(LS_KEYS.CIERRES, []));
  const [configTienda, setConfigTienda] = useState(() =>
    loadLS(LS_KEYS.CONFIG_TIENDA, DEFAULT_CONFIG_TIENDA)
  );
  const [cupones, setCupones] = useState(() => loadLS(LS_KEYS.CUPONES, DEFAULT_CUPONES));

  const [toast, setToast] = useState(null);
  const prevOnlineCountRef = useRef(0);
  const initializedRef = useRef(false);
  const lastWriteTsRef = useRef(0);

  const activeRole = useMemo(() => {
    const list = configSistema.usuarios || ROLES_DEMO;
    return list.find((u) => u.id === activeRoleId) || list[0];
  }, [configSistema.usuarios, activeRoleId]);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3800);
  }, []);

  // Mirror localStorage caches
  useEffect(() => saveLS(LS_KEYS.CONFIG_SISTEMA, configSistema), [configSistema]);
  useEffect(() => saveLS(LS_KEYS.ORDERS_INTERNAL, ordenesInternas), [ordenesInternas]);
  useEffect(() => saveLS(LS_KEYS.CLIENTES, clientes), [clientes]);
  useEffect(() => saveLS(LS_KEYS.INVENTARIO, inventario), [inventario]);
  useEffect(() => saveLS(LS_KEYS.COBRANZA, cobranza), [cobranza]);
  useEffect(() => saveLS(LS_KEYS.FALLAS, fallas), [fallas]);
  useEffect(() => saveLS(LS_KEYS.ENCUESTAS, encuestas), [encuestas]);
  useEffect(() => saveLS(LS_KEYS.RECLAMOS, reclamos), [reclamos]);
  useEffect(() => saveLS(LS_KEYS.LIMPIEZA, limpieza), [limpieza]);
  useEffect(() => saveLS(LS_KEYS.CIERRES, cierresCaja), [cierresCaja]);
  useEffect(() => saveLS(LS_KEYS.CONFIG_TIENDA, configTienda), [configTienda]);
  useEffect(() => saveLS(LS_KEYS.CUPONES, cupones), [cupones]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (showRoleModal) setShowRoleModal(false);
        else if (showConfig) setShowConfig(false);
        else if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showRoleModal, showConfig, mobileMenuOpen]);

  const broadcastChange = useCallback((type = 'update') => {
    try {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage({ type });
      bc.close();
    } catch {}
  }, []);

  const pushFirebaseNode = useCallback(
    async (nodeName, payload) => {
      lastWriteTsRef.current = Date.now();
      broadcastChange(nodeName);
      if (!fbUrl) return;
      try {
        const res = await fetch(`${fbUrl}/${nodeName}.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setSyncOk(true);
          setLastSyncTime(
            new Date().toLocaleTimeString('es-HN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })
          );
        }
      } catch {
        setSyncOk(false);
      }
    },
    [fbUrl, broadcastChange]
  );

  // Cloud-backed updaters
  const updateOrdenesInternas = useCallback(
    (updater) => {
      setOrdenesInternas((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.ORDERS_INTERNAL, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateClientes = useCallback(
    (updater) => {
      setClientes((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.CLIENTES, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateInventario = useCallback(
    (updater) => {
      setInventario((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.INVENTARIO, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateCobranza = useCallback(
    (updater) => {
      setCobranza((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.COBRANZA, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateFallas = useCallback(
    (updater) => {
      setFallas((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.FALLAS, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateReclamos = useCallback(
    (updater) => {
      setReclamos((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.RECLAMOS, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateCierresCaja = useCallback(
    (updater) => {
      setCierresCaja((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.CIERRES, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  const updateLimpieza = useCallback(
    (updater) => {
      setLimpieza((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        pushFirebaseNode(FB_NODES.LIMPIEZA, next);
        return next;
      });
    },
    [pushFirebaseNode]
  );

  // Full 100% Firebase sync WITHOUT fake auto-seeding (respects blank Modo Empresa!)
  const syncFromFirebase = useCallback(async () => {
    if (!fbUrl) return;
    const recentlyWrote = Date.now() - lastWriteTsRef.current < 1800;

    try {
      const res = await fetch(`${fbUrl}/.json`, { cache: 'no-store' });
      if (!res.ok) {
        setSyncOk(false);
        return;
      }
      const root = (await res.json()) || {};
      setSyncOk(true);
      setLastSyncTime(
        new Date().toLocaleTimeString('es-HN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );

      // 1. Online Orders from App 1
      const onlineList = toArray(root[FB_NODES.ORDERS_ONLINE]);
      onlineList.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
      const pendingCount = onlineList.filter((o) => o.estado === 'por_revisar').length;
      if (initializedRef.current && pendingCount > prevOnlineCountRef.current) {
        if (sonidoActivo) playBellTone();
        showToast('¡Nuevo pedido recibido desde el Menú del cliente!');
      }
      prevOnlineCountRef.current = pendingCount;
      initializedRef.current = true;
      setPedidosOnline(onlineList);
      saveLS(LS_KEYS.ORDERS_ONLINE, onlineList);

      if (recentlyWrote) return;

      // 2. Config Sistema, Tienda & Cupones
      if (root[FB_NODES.CONFIG_SISTEMA]) {
        setConfigSistema(mergeConfig(root[FB_NODES.CONFIG_SISTEMA]));
      }
      if (root[FB_NODES.CONFIG_TIENDA] && typeof root[FB_NODES.CONFIG_TIENDA] === 'object') {
        setConfigTienda({ ...DEFAULT_CONFIG_TIENDA, ...root[FB_NODES.CONFIG_TIENDA] });
      }
      if (root[FB_NODES.CUPONES] !== undefined) {
        setCupones(toArray(root[FB_NODES.CUPONES]));
      }

      // 3. Catalog (preserve starter menu only if Firebase catalog is completely empty)
      const remoteCat = toArray(root[FB_NODES.CATALOGO]);
      if (remoteCat.length > 0) {
        setCatalogo(remoteCat);
        saveLS(LS_KEYS.CATALOGO, remoteCat);
      }

      // 4. Surveys from App 1 (strict mirror of Firebase — stays empty in Modo Empresa!)
      const remoteEnc = toArray(root[FB_NODES.ENCUESTAS]);
      remoteEnc.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
      setEncuestas(remoteEnc);

      // 5. Internal operational collections (strict mirror — NO fake re-seeding!)
      setOrdenesInternas(toArray(root[FB_NODES.ORDERS_INTERNAL]));
      setClientes(toArray(root[FB_NODES.CLIENTES]));
      setCobranza(toArray(root[FB_NODES.COBRANZA]));
      setFallas(toArray(root[FB_NODES.FALLAS]));
      setCierresCaja(toArray(root[FB_NODES.CIERRES]));

      // Inventory: if node exists use it; if brand new untouched DB without config_sistema, keep starter insumos
      if (root[FB_NODES.INVENTARIO] !== undefined) {
        setInventario(toArray(root[FB_NODES.INVENTARIO]));
      } else if (!root[FB_NODES.CONFIG_SISTEMA]) {
        setInventario(DEFAULT_INVENTARIO);
      } else {
        setInventario([]);
      }

      // Limpieza
      if (root[FB_NODES.LIMPIEZA] && typeof root[FB_NODES.LIMPIEZA] === 'object') {
        setLimpieza(root[FB_NODES.LIMPIEZA]);
      } else {
        setLimpieza({ mesas: false, utensilios: false, horno: false });
      }

      // Reclamos CRM + automatic ticket generation for any 1-3 star survey
      const remoteRec = toArray(root[FB_NODES.RECLAMOS]);
      const existingOrderIds = new Set(remoteRec.map((r) => r.orderId));
      const newTickets = [];

      remoteEnc.forEach((enc) => {
        if (enc && enc.orderId && Number(enc.estrellas) <= 3 && !existingOrderIds.has(enc.orderId)) {
          existingOrderIds.add(enc.orderId);
          newTickets.push({
            id: `REC-${enc.orderId}`,
            orderId: enc.orderId,
            cliente: enc.cliente || 'Cliente Menú Web',
            estrellas: Number(enc.estrellas),
            comentario: enc.comentario || 'Calificación baja recibida desde encuesta posventa.',
            fecha: enc.fecha || new Date().toLocaleDateString('es-HN'),
            hora:
              enc.hora ||
              new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
            estado: 'Pendiente',
            regalia: '',
            notasResolucion: '',
            atendidoPor: '',
            creadoEn: enc.creadoEn || Date.now(),
          });
        }
      });

      if (newTickets.length > 0) {
        const combined = [...newTickets, ...remoteRec];
        setReclamos(combined);
        pushFirebaseNode(FB_NODES.RECLAMOS, combined);
        showToast(
          `Nuevo reclamo CRM automático por calificación baja (${newTickets[0].estrellas} ★)`,
          'warning'
        );
      } else {
        setReclamos(remoteRec);
      }
    } catch {
      setSyncOk(false);
    }
  }, [fbUrl, sonidoActivo, showToast, pushFirebaseNode]);

  useEffect(() => {
    syncFromFirebase();
    const interval = setInterval(syncFromFirebase, 2500);

    let bc = null;
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = () => syncFromFirebase();
    } catch {}

    return () => {
      clearInterval(interval);
      if (bc) bc.close();
    };
  }, [syncFromFirebase]);

  const patchOnlineOrder = useCallback(
    async (onlineId, patch) => {
      if (!onlineId) return;
      lastWriteTsRef.current = Date.now();
      setPedidosOnline((prev) => {
        const next = prev.map((o) => (o.id === onlineId ? { ...o, ...patch } : o));
        saveLS(LS_KEYS.ORDERS_ONLINE, next);
        return next;
      });
      broadcastChange('order_status');
      if (fbUrl) {
        try {
          await fetch(`${fbUrl}/${FB_NODES.ORDERS_ONLINE}/${onlineId}.json`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch),
          });
        } catch {}
      }
    },
    [fbUrl, broadcastChange]
  );

  const handleSaveCatalogo = useCallback(
    async (nextCatalogo, toastMsg) => {
      lastWriteTsRef.current = Date.now();
      setCatalogo(nextCatalogo);
      saveLS(LS_KEYS.CATALOGO, nextCatalogo);
      broadcastChange('catalogo_update');
      if (fbUrl) {
        try {
          const res = await fetch(`${fbUrl}/${FB_NODES.CATALOGO}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextCatalogo),
          });
          setSyncOk(res.ok);
        } catch {
          setSyncOk(false);
        }
      }
      if (toastMsg) showToast(toastMsg);
    },
    [fbUrl, broadcastChange, showToast]
  );

  const handleSaveConfigTienda = useCallback(
    async (nextTienda) => {
      const merged = { ...DEFAULT_CONFIG_TIENDA, ...nextTienda };
      setConfigTienda(merged);
      await pushFirebaseNode(FB_NODES.CONFIG_TIENDA, merged);
      showToast('Configuración de tienda, envío y banner publicada en vivo');
    },
    [pushFirebaseNode, showToast]
  );

  const handleSaveCupones = useCallback(
    async (nextCupones, toastMsg) => {
      setCupones(nextCupones);
      await pushFirebaseNode(FB_NODES.CUPONES, nextCupones);
      if (toastMsg) showToast(toastMsg);
    },
    [pushFirebaseNode, showToast]
  );

  const nextOrderNumber = useMemo(() => {
    const maxNum = (ordenesInternas || []).reduce(
      (max, o) => Math.max(max, Number(o.numero || 100)),
      100
    );
    return maxNum + 1;
  }, [ordenesInternas]);

  const maybeAddCobranza = useCallback(
    (orden) => {
      const canal = (orden.canal || '').toLowerCase();
      const metodo = (orden.metodoPago || '').toLowerCase();
      if (
        canal.includes('crédito') ||
        canal.includes('mayorista') ||
        canal.includes('pedidosya') ||
        metodo.includes('crédito')
      ) {
        const diasPlazo = canal.includes('mayorista') ? 21 : canal.includes('pedidosya') ? 14 : 7;
        const dueDate = new Date(Date.now() + diasPlazo * 86400000);
        const plazo = canal.includes('mayorista')
          ? '2 a 6 semanas'
          : canal.includes('pedidosya')
          ? '2 semanas'
          : '1 semana';
        const totalNum = Number(orden.total || 0);
        updateCobranza((prev) => [
          {
            id: `CXC-${Date.now()}`,
            cliente: orden.cliente,
            canal: orden.canal,
            telefono: orden.telefono || '',
            factura: `ORD-${orden.numero}`,
            monto: totalNum,
            montoOriginal: totalNum,
            abonos: [],
            plazo,
            fechaVencimiento: dueDate.toISOString().slice(0, 10),
            vencimiento: dueDate.toLocaleDateString('es-HN'),
            estado: canal.includes('pedidosya') ? 'Por liquidar' : 'Pendiente',
          },
          ...prev,
        ]);
      }
    },
    [updateCobranza]
  );

  // ==================== ADMIN: SIMULATION VS BLANK MODE ====================
  const handleSaveConfigSistema = async (nextConfig) => {
    const merged = mergeConfig(nextConfig);
    setConfigSistema(merged);
    await pushFirebaseNode(FB_NODES.CONFIG_SISTEMA, merged);
    showToast('Configuración guardada y sincronizada en Firebase');
  };

  const handleCargarSimulacion = async () => {
    const sim = buildSimulationPayload();
    const onlineObj = {};
    sim.pedidosOnline.forEach((o) => {
      onlineObj[o.id] = o;
    });
    const encObj = {};
    sim.encuestas.forEach((e) => {
      encObj[e.orderId] = e;
    });

    const nextConfig = { ...configSistema, modoSistema: 'simulacion' };
    lastWriteTsRef.current = Date.now();

    setPedidosOnline(sim.pedidosOnline);
    saveLS(LS_KEYS.ORDERS_ONLINE, sim.pedidosOnline);
    setOrdenesInternas(sim.ordenesInternas);
    setClientes(sim.clientes);
    setInventario(sim.inventario);
    setCobranza(sim.cobranza);
    setFallas(sim.fallas);
    setEncuestas(sim.encuestas);
    setReclamos(sim.reclamos);
    setLimpieza(sim.limpieza);
    setCierresCaja(sim.cierresCaja);
    setConfigSistema(nextConfig);

    await Promise.all([
      pushFirebaseNode(FB_NODES.ORDERS_ONLINE, onlineObj),
      pushFirebaseNode(FB_NODES.ORDERS_INTERNAL, sim.ordenesInternas),
      pushFirebaseNode(FB_NODES.CLIENTES, sim.clientes),
      pushFirebaseNode(FB_NODES.INVENTARIO, sim.inventario),
      pushFirebaseNode(FB_NODES.COBRANZA, sim.cobranza),
      pushFirebaseNode(FB_NODES.FALLAS, sim.fallas),
      pushFirebaseNode(FB_NODES.ENCUESTAS, encObj),
      pushFirebaseNode(FB_NODES.RECLAMOS, sim.reclamos),
      pushFirebaseNode(FB_NODES.LIMPIEZA, sim.limpieza),
      pushFirebaseNode(FB_NODES.CIERRES, sim.cierresCaja),
      pushFirebaseNode(FB_NODES.CONFIG_SISTEMA, nextConfig),
    ]);
    showToast('Simulación de clase cargada en Firebase (lista para exponer)');
  };

  const handleDejarEnBlanco = async () => {
    const nextConfig = { ...configSistema, modoSistema: 'empresa' };
    const cleanLimpieza = { mesas: false, utensilios: false, horno: false };
    lastWriteTsRef.current = Date.now();

    setPedidosOnline([]);
    saveLS(LS_KEYS.ORDERS_ONLINE, []);
    setOrdenesInternas([]);
    setClientes([]);
    setCobranza([]);
    setFallas([]);
    setEncuestas([]);
    setReclamos([]);
    setCierresCaja([]);
    setLimpieza(cleanLimpieza);
    setConfigSistema(nextConfig);

    await Promise.all([
      pushFirebaseNode(FB_NODES.ORDERS_ONLINE, null),
      pushFirebaseNode(FB_NODES.ORDERS_INTERNAL, []),
      pushFirebaseNode(FB_NODES.CLIENTES, []),
      pushFirebaseNode(FB_NODES.COBRANZA, []),
      pushFirebaseNode(FB_NODES.FALLAS, []),
      pushFirebaseNode(FB_NODES.ENCUESTAS, null),
      pushFirebaseNode(FB_NODES.RECLAMOS, []),
      pushFirebaseNode(FB_NODES.CIERRES, []),
      pushFirebaseNode(FB_NODES.LIMPIEZA, cleanLimpieza),
      pushFirebaseNode(FB_NODES.CONFIG_SISTEMA, nextConfig),
    ]);
    showToast('Sistema dejado en blanco en Firebase (Modo Empresa listo)');
  };

  // ==================== OPERATIONAL HANDLERS ====================
  const handleAprobarOnline = async (order, refValidada) => {
    const num = nextOrderNumber;
    const now = new Date();
    const internalOrder = {
      id: `ORD-${num}`,
      numero: num,
      onlineId: order.id,
      canal: order.canal || 'Particular',
      modalidadEntrega: order.modalidadEntrega || 'domicilio',
      esProgramado: Boolean(order.esProgramado),
      fechaProgramada: order.fechaProgramada || '',
      horaProgramada: order.horaProgramada || '',
      cliente: order.cliente,
      telefono: order.telefono || '',
      direccion: order.direccion || '',
      ubicacionGps: order.ubicacionGps || '',
      envio: Number(order.envio || 0),
      cuponCodigo: order.cuponCodigo || '',
      descuentoCupon: Number(order.descuentoCupon || 0),
      rtn: order.rtn || '',
      metodoPago: order.metodoPago || 'Efectivo',
      referenciaPago: refValidada || order.referenciaPago || '',
      pagoVerificado: true,
      notas: order.notas || '',
      items: order.items || [],
      subtotal: Number(order.subtotal || 0),
      isv: Number(order.isv || 0),
      total: Number(order.total || 0),
      estado: 'en_cocina',
      creadoEn: Date.now(),
      cajasDescontadas: false,
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: now.toLocaleDateString('es-HN'),
      motorista: '',
    };

    updateOrdenesInternas((prev) => [internalOrder, ...prev]);
    maybeAddCobranza(internalOrder);
    await patchOnlineOrder(order.id, {
      estado: 'en_cocina',
      numeroInterno: num,
      referenciaPago: refValidada || order.referenciaPago || '',
    });
    showToast(`Pedido ${order.id} aprobado como Orden #${num} y guardado en Firebase`);
  };

  const handleCorregirOnline = async (order) => {
    await patchOnlineOrder(order.id, { estado: 'correccion' });
    showToast(`Pedido ${order.id} marcado "En corrección" (notificado al cliente)`, 'warning');
  };

  const handleCancelarOnline = async (order, motivo) => {
    await patchOnlineOrder(order.id, {
      estado: 'cancelado',
      motivoCancelacion: motivo,
    });
    showToast(`Pedido ${order.id} cancelado (${motivo})`, 'warning');
  };

  const handleCrearOrdenManual = (data) => {
    const num = nextOrderNumber;
    const now = new Date();
    const internalOrder = {
      ...data,
      id: `ORD-${num}`,
      numero: num,
      onlineId: null,
      estado: 'en_cocina',
      creadoEn: Date.now(),
      cajasDescontadas: false,
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: now.toLocaleDateString('es-HN'),
      motorista: '',
    };
    updateOrdenesInternas((prev) => [internalOrder, ...prev]);
    maybeAddCobranza(internalOrder);
    showToast(`Orden #${num} facturada y sincronizada en Firebase`);
  };

  const handleCancelarInterna = async (orderId, motivo) => {
    const target = ordenesInternas.find((o) => o.id === orderId);
    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, estado: 'cancelado', motivoCancelacion: motivo } : o
      )
    );
    if (target?.onlineId) {
      await patchOnlineOrder(target.onlineId, {
        estado: 'cancelado',
        motivoCancelacion: motivo,
      });
    }
    showToast(`Orden cancelada (${motivo})`, 'warning');
  };

  const handleToggleLimpieza = (key, val) => {
    updateLimpieza((prev) => ({ ...prev, [key]: val }));
  };

  const handleMarcarListo = async (orden) => {
    const nowMs = Date.now();
    const tiempoCocinaMin = orden.creadoEn
      ? Math.max(1, Math.round((nowMs - orden.creadoEn) / 60000))
      : 10;

    let descuentoTxt = '';
    if (!orden.cajasDescontadas) {
      const { cajas8, cajas1012 } = calcularCajasPorOrden(orden.items);
      if (cajas8 > 0 || cajas1012 > 0) {
        updateInventario((prev) =>
          prev.map((inv) => {
            if (inv.id === 'inv_5' && cajas8 > 0) {
              return { ...inv, stock: Math.max(0, Number(inv.stock) - cajas8) };
            }
            if (inv.id === 'inv_6' && cajas1012 > 0) {
              return { ...inv, stock: Math.max(0, Number(inv.stock) - cajas1012) };
            }
            return inv;
          })
        );
        const parts = [];
        if (cajas8 > 0) parts.push(`-${cajas8} caja(s) 8"`);
        if (cajas1012 > 0) parts.push(`-${cajas1012} caja(s) 10"/12"`);
        descuentoTxt = ` · Inventario: ${parts.join(', ')}`;
      }
    }

    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id
          ? {
              ...o,
              estado: 'listo',
              listoEn: nowMs,
              tiempoCocinaMin,
              cajasDescontadas: true,
            }
          : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'listo' });
    }
    showToast(`Orden #${orden.numero} lista (${tiempoCocinaMin} min en cocina)${descuentoTxt}`);
  };

  const handleReportarFalla = (fallaData) => {
    const now = new Date();
    const entry = {
      id: `FAL-${Date.now()}`,
      fecha: now.toLocaleDateString('es-HN'),
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      ...fallaData,
    };
    updateFallas((prev) => [entry, ...prev]);
    showToast(`Falla registrada en Firebase: ${fallaData.causa}`, 'warning');
  };

  const handleAsignarMotorista = async (orden, motorista) => {
    const nowMs = Date.now();
    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id
          ? { ...o, estado: 'en_camino', motorista, despachadoEn: nowMs }
          : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'en_camino', motorista });
    }
    showToast(`Orden #${orden.numero} despachada con ${motorista}`);
  };

  const handleEntregarEnLocal = async (orden) => {
    const nowMs = Date.now();
    const tiempoEntregaMin = orden.listoEn
      ? Math.max(1, Math.round((nowMs - orden.listoEn) / 60000))
      : 2;
    const tiempoTotalMin = orden.creadoEn
      ? Math.max(1, Math.round((nowMs - orden.creadoEn) / 60000))
      : tiempoEntregaMin;

    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id
          ? {
              ...o,
              estado: 'entregado',
              entregadoEn: nowMs,
              tiempoEntregaMin,
              tiempoTotalMin,
              recibioPor: `${orden.cliente} (En local)`,
            }
          : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'entregado' });
    }
    showToast(`Orden #${orden.numero} entregada en mostrador (ciclo: ${tiempoTotalMin} min)`);
  };

  const handleConfirmarEntrega = async (orden, { recibioPor, efectivoCobrado }) => {
    const nowMs = Date.now();
    const baseEntrega = orden.despachadoEn || orden.listoEn || orden.creadoEn;
    const tiempoEntregaMin = baseEntrega
      ? Math.max(1, Math.round((nowMs - baseEntrega) / 60000))
      : 15;
    const tiempoTotalMin = orden.creadoEn
      ? Math.max(1, Math.round((nowMs - orden.creadoEn) / 60000))
      : tiempoEntregaMin;

    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id
          ? {
              ...o,
              estado: 'entregado',
              entregadoEn: nowMs,
              tiempoEntregaMin,
              tiempoTotalMin,
              recibioPor,
              efectivoCobrado,
            }
          : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'entregado' });
    }
    showToast(
      `Orden #${orden.numero} cerrada · Recibió: ${recibioPor} (ciclo: ${tiempoTotalMin} min)`
    );
  };

  // Clientes CRUD
  const handleAgregarCliente = (cli) => {
    updateClientes((prev) => [cli, ...prev]);
    showToast(`Cliente "${cli.nombre}" guardado en Firebase`);
  };
  const handleEditarCliente = (cli) => {
    updateClientes((prev) => prev.map((c) => (c.id === cli.id ? cli : c)));
    showToast(`Cliente "${cli.nombre}" actualizado`);
  };
  const handleEliminarCliente = (cliId) => {
    updateClientes((prev) => prev.filter((c) => c.id !== cliId));
    showToast('Cliente eliminado del directorio', 'warning');
  };

  // Inventario CRUD
  const handleAgregarInsumo = (item) => {
    updateInventario((prev) => [item, ...prev]);
    showToast(`Insumo "${item.nombre}" agregado al inventario`);
  };
  const handleEditarInsumo = (item) => {
    updateInventario((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    showToast(`Insumo "${item.nombre}" actualizado`);
  };
  const handleEliminarInsumo = (itemId) => {
    updateInventario((prev) => prev.filter((i) => i.id !== itemId));
    showToast('Insumo eliminado del inventario', 'warning');
  };
  const handleEntradaInsumo = (item, { cantidad, buenEstado, motivoRechazo }) => {
    if (buenEstado) {
      updateInventario((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, stock: Number(i.stock) + Number(cantidad) } : i
        )
      );
      showToast(`+${cantidad} ${item.unidad} sumados a ${item.nombre} en Firebase`);
    } else {
      handleReportarFalla({
        orden: 'Inventario',
        causa: 'Insumo rechazado al proveedor',
        detalle: `${item.nombre} (${cantidad} ${item.unidad}) devuelto a ${item.proveedor}: ${motivoRechazo}`,
        puesto: activeRole.puesto,
      });
    }
  };
  const handleSalidaInsumo = (item) => {
    updateInventario((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, stock: Math.max(0, Number(i.stock) - 1) } : i
      )
    );
  };

  // Cobros CRUD + Abonos parciales
  const handleAgregarCobranza = (cxc) => {
    updateCobranza((prev) => [cxc, ...prev]);
    showToast(`Cuenta de ${cxc.cliente} registrada en Firebase`);
  };
  const handleMarcarPagado = (cxcId) => {
    updateCobranza((prev) =>
      prev.map((c) =>
        c.id === cxcId
          ? {
              ...c,
              montoOriginal: c.montoOriginal || c.monto,
              monto: 0,
              estado: 'Pagado',
            }
          : c
      )
    );
    showToast('Pago total registrado en Firebase');
  };
  const handleRegistrarAbono = (cxcId, { monto, referencia }) => {
    const fechaHoy = new Date().toLocaleDateString('es-HN');
    updateCobranza((prev) =>
      prev.map((c) => {
        if (c.id !== cxcId) return c;
        const saldoNuevo = Math.max(0, +(Number(c.monto || 0) - Number(monto || 0)).toFixed(2));
        const abonoEntry = {
          id: `AB-${Date.now()}`,
          fecha: fechaHoy,
          monto: Number(monto),
          referencia: referencia || '',
        };
        return {
          ...c,
          montoOriginal: c.montoOriginal || c.monto,
          monto: saldoNuevo,
          abonos: [abonoEntry, ...(c.abonos || [])],
          estado: saldoNuevo === 0 ? 'Pagado' : c.estado,
        };
      })
    );
    showToast('Abono registrado y saldo actualizado en Firebase');
  };
  const handleEliminarCobranza = (cxcId) => {
    updateCobranza((prev) => prev.filter((c) => c.id !== cxcId));
    showToast('Registro de cobranza eliminado', 'warning');
  };

  const handleRegistrarCierreCaja = (cierre) => {
    updateCierresCaja((prev) => [cierre, ...prev]);
    showToast('Cierre y arqueo de caja guardado en Firebase');
  };

  const handleToggleAnticipoEvento = (orderId) => {
    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, eventoAnticipoPagado: !o.eventoAnticipoPagado } : o
      )
    );
    showToast('Estado de anticipo 50 % actualizado en Firebase');
  };

  // CRM Reclamos
  const handleActualizarReclamo = (recId, patch) => {
    updateReclamos((prev) =>
      prev.map((r) =>
        r.id === recId
          ? {
              ...r,
              ...patch,
              atendidoPor: activeRole.puesto,
              fechaCierre:
                patch.estado === 'Resuelto'
                  ? new Date().toLocaleDateString('es-HN')
                  : r.fechaCierre || '',
            }
          : r
      )
    );
    showToast('Seguimiento de reclamo/regalía guardado en Firebase');
  };

  const handleCrearReclamoManual = ({ cliente, orderId, estrellas, comentario, regalia }) => {
    const now = new Date();
    const rec = {
      id: `REC-${Date.now()}`,
      orderId,
      cliente,
      estrellas,
      comentario,
      fecha: now.toLocaleDateString('es-HN'),
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      estado: 'Pendiente',
      regalia: regalia || OPCIONES_REGALIA[0],
      notasResolucion: '',
      atendidoPor: activeRole.puesto,
      creadoEn: Date.now(),
    };
    updateReclamos((prev) => [rec, ...prev]);
    showToast(`Ticket CRM creado para ${cliente}`);
  };

  // Role switching (uses dynamic configSistema.usuarios + accesoRapidoDemo)
  const selectRoleQuick = (role) => {
    setActiveRoleId(role.id);
    setActiveTab(role.defaultTab);
    setShowRoleModal(false);
    setLoginError('');
    showToast(`Puesto activo: ${role.puesto}`);
  };

  const handleLoginForm = (e) => {
    e.preventDefault();
    const u = loginUser.trim().toLowerCase();
    const usersList = configSistema.usuarios || ROLES_DEMO;
    const found = usersList.find((r) => r.usuario === u && r.clave === loginPass.trim());
    if (!found) {
      setLoginError('Usuario o contraseña incorrecta');
      return;
    }
    setLoginUser('');
    setLoginPass('');
    selectRoleQuick(found);
  };

  const handleSaveConfig = () => {
    const cleaned = cleanDbUrl(tempFbUrl) || DEFAULT_FIREBASE_URL;
    setFbUrl(cleaned);
    try {
      localStorage.setItem(LS_KEYS.FB_URL, cleaned);
    } catch {}
    setShowConfig(false);
    showToast('Conexión Firebase actualizada');
  };

  const handleChangeMenuPublicUrl = (url) => {
    setMenuPublicUrl(url);
    try {
      localStorage.setItem(LS_KEYS.MENU_URL, url);
    } catch {}
  };

  const badges = useMemo(() => {
    const onlinePending = pedidosOnline.filter((o) =>
      ['por_revisar', 'correccion'].includes(o.estado)
    ).length;
    const cocinaCount = ordenesInternas.filter((o) => o.estado === 'en_cocina').length;
    const despachoCount = ordenesInternas.filter((o) => o.estado === 'listo').length;
    const motoristaCount = ordenesInternas.filter((o) => o.estado === 'en_camino').length;
    const reclamosPend = reclamos.filter((r) => r.estado !== 'Resuelto').length;
    const agendaCount = ordenesInternas.filter(
      (o) => o.estado !== 'cancelado' && o.esProgramado
    ).length;
    const vencidasCount = cobranza.filter(
      (c) => c.estado !== 'Pagado' && evaluarCartera(c).nivel === 'vencida'
    ).length;
    return {
      resumen: reclamosPend,
      caja: onlinePending,
      agenda: agendaCount,
      cocina: cocinaCount,
      despacho: despachoCount,
      motorista: motoristaCount,
      cobros: vencidasCount,
    };
  }, [pedidosOnline, ordenesInternas, reclamos, cobranza]);

  const allowedNavGroups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => activeRole.tabs.includes(item.id)),
      })).filter((group) => group.items.length > 0),
    [activeRole]
  );

  const currentNavItem = useMemo(
    () => NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0],
    [activeTab]
  );

  const esSimulacion = configSistema.modoSistema === 'simulacion';

  const renderNavGroups = (collapsed = false, closeMobile = false) => (
    <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
      {allowedNavGroups.map((group) => (
        <div key={group.id} className="space-y-1">
          {!collapsed ? (
            <div className="px-3 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-200/65">
              {group.title}
            </div>
          ) : (
            <div className="mx-2 my-1 border-t border-white/10" />
          )}
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const count = badges[item.id] || 0;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => {
                  setActiveTab(item.id);
                  if (closeMobile) setMobileMenuOpen(false);
                }}
                className={`relative w-full flex items-center ${
                  collapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
                } rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-white text-[#1B4332] shadow-sm'
                    : 'text-emerald-50/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className={`flex items-center ${collapsed ? '' : 'gap-2.5 min-w-0'}`}>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#8B261D]' : 'text-emerald-200/85'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {count > 0 &&
                  (collapsed ? (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#8B261D] text-white text-[9px] font-black flex items-center justify-center">
                      {count}
                    </span>
                  ) : (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                        active ? 'bg-[#8B261D] text-white' : 'bg-[#8B261D] text-white'
                      }`}
                    >
                      {count}
                    </span>
                  ))}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const CurrentIcon = currentNavItem.icon;

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-gray-900 flex">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-bold flex items-center gap-2 ${
            toast.type === 'warning' ? 'bg-amber-600 text-white' : 'bg-[#1B4332] text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ==================== DESKTOP COLLAPSIBLE SIDEBAR ==================== */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen shrink-0 bg-[#163829] text-white border-r border-emerald-950/40 transition-all duration-200 z-30 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`px-3.5 py-3.5 border-b border-white/10 flex items-center ${
            sidebarCollapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logo-arte-y-pizza.jpg"
              alt="Arte y Pizza"
              className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shrink-0 shadow-sm"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0 leading-tight">
                <div className="font-black text-sm text-white truncate">Arte y Pizza</div>
                <div className="text-[10px] text-emerald-200/80 truncate">{TELEFONO_VISIBLE}</div>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              title="Plegar menú lateral"
              className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {sidebarCollapsed && (
          <div className="px-2.5 pt-2.5 flex justify-center">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Expandir menú lateral"
              className="p-2 rounded-xl text-emerald-200 hover:text-white hover:bg-white/10"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Grouped Navigation */}
        {renderNavGroups(sidebarCollapsed, false)}

        {/* Sidebar Footer: Active User + Switch */}
        <div className="p-2.5 border-t border-white/10 bg-black/15">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => {
                setLoginError('');
                setShowRoleModal(true);
              }}
              title={`Puesto activo: ${activeRole.puesto} — Cambiar usuario`}
              className="w-full p-2.5 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white flex items-center justify-center transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <div className="space-y-2">
              <div className="px-2.5 py-2 rounded-xl bg-white/10 flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <div className="min-w-0 leading-tight">
                  <div className="text-[11px] font-extrabold text-white truncate">
                    {activeRole.nombre}
                  </div>
                  <div className="text-[10px] text-emerald-200/80 truncate">
                    {activeRole.puesto}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLoginError('');
                  setShowRoleModal(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cambiar usuario
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ==================== MOBILE SLIDE-OVER SIDEBAR ==================== */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 lg:hidden flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-[#163829] text-white flex flex-col shadow-2xl"
          >
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo-arte-y-pizza.jpg"
                  alt="Arte y Pizza"
                  className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shrink-0"
                />
                <div className="leading-tight">
                  <div className="font-black text-sm text-white">Arte y Pizza</div>
                  <div className="text-[10px] text-emerald-200/80">{TELEFONO_VISIBLE}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-emerald-200 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNavGroups(false, true)}

            <div className="p-3 border-t border-white/10 bg-black/15 space-y-2">
              <div className="text-xs leading-tight px-1">
                <div className="font-extrabold text-white">{activeRole.nombre}</div>
                <div className="text-[11px] text-emerald-200/80">{activeRole.puesto}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLoginError('');
                  setShowRoleModal(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cambiar usuario
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ==================== RIGHT WORKSPACE (COMPACT HEADER + CONTENT) ==================== */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white border-b border-stone-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800"
                title="Abrir menú"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-[#1B4332] flex items-center justify-center shrink-0">
                <CurrentIcon className="w-4 h-4" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-black text-base text-gray-900 leading-tight truncate">
                    {currentNavItem.label}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      syncOk
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {syncOk ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {syncOk ? 'En vivo · Firebase 100%' : 'Conectando...'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      esSimulacion
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-stone-100 text-stone-700 border border-stone-200'
                    }`}
                  >
                    {esSimulacion ? 'Simulación de clase' : 'Modo Empresa'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 truncate hidden sm:block">
                  Sistema Arte y Pizza · "El secreto del arte está en tu paladar"
                  {lastSyncTime ? ` · Sync: ${lastSyncTime}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLoginError('');
                  setShowRoleModal(true);
                }}
                className="lg:hidden px-2.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-extrabold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Usuario
              </button>

              <button
                type="button"
                onClick={syncFromFirebase}
                title="Sincronizar ahora con Firebase"
                className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-700"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setTempFbUrl(fbUrl);
                  setShowConfig(true);
                }}
                title="Base de datos Firebase (100% en la nube)"
                className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-700"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 pt-5 pb-12">
        {activeTab === 'resumen' && (
          <ResumenView
            ordenesInternas={ordenesInternas}
            pedidosOnline={pedidosOnline}
            fallas={fallas}
            encuestas={encuestas}
            reclamos={reclamos}
            inventario={inventario}
            cobranza={cobranza}
            onNavigateTab={(tab) => {
              if (activeRole.tabs.includes(tab)) setActiveTab(tab);
            }}
            onActualizarReclamo={handleActualizarReclamo}
            onCrearReclamoManual={handleCrearReclamoManual}
            showToast={showToast}
          />
        )}

        {activeTab === 'caja' && (
          <CajaView
            catalogo={catalogo}
            clientes={clientes}
            cobranza={cobranza}
            cierresCaja={cierresCaja}
            activeRole={activeRole}
            pedidosOnline={pedidosOnline}
            ordenesInternas={ordenesInternas}
            sonidoActivo={sonidoActivo}
            onToggleSonido={() => setSonidoActivo((s) => !s)}
            onAprobarOnline={handleAprobarOnline}
            onCorregirOnline={handleCorregirOnline}
            onCancelarOnline={handleCancelarOnline}
            onCrearOrdenManual={handleCrearOrdenManual}
            onCancelarInterna={handleCancelarInterna}
            onRegistrarCierreCaja={handleRegistrarCierreCaja}
            showToast={showToast}
          />
        )}

        {activeTab === 'agenda' && (
          <AgendaView
            ordenesInternas={ordenesInternas}
            clientes={clientes}
            capacidadDiaria={configSistema.capacidadDiaria}
            onCrearProgramado={handleCrearOrdenManual}
            onToggleAnticipoEvento={handleToggleAnticipoEvento}
            showToast={showToast}
          />
        )}

        {activeTab === 'menu_promos' && (
          <MenuPromosView
            catalogo={catalogo}
            configTienda={configTienda}
            cupones={cupones}
            onSaveCatalogo={handleSaveCatalogo}
            onSaveConfigTienda={handleSaveConfigTienda}
            onSaveCupones={handleSaveCupones}
            menuPublicUrl={menuPublicUrl}
            onChangeMenuPublicUrl={handleChangeMenuPublicUrl}
            showToast={showToast}
          />
        )}

        {activeTab === 'cocina' && (
          <CocinaView
            ordenesInternas={ordenesInternas}
            limpieza={limpieza}
            onToggleLimpieza={handleToggleLimpieza}
            onMarcarListo={handleMarcarListo}
            onReportarFalla={handleReportarFalla}
          />
        )}

        {activeTab === 'despacho' && (
          <DespachoView
            ordenesInternas={ordenesInternas}
            motoristas={configSistema.motoristas}
            onAsignarMotorista={handleAsignarMotorista}
            onEntregarEnLocal={handleEntregarEnLocal}
          />
        )}

        {activeTab === 'motorista' && (
          <MotoristaView
            ordenesInternas={ordenesInternas}
            onConfirmarEntrega={handleConfirmarEntrega}
          />
        )}

        {activeTab === 'clientes' && (
          <ClientesView
            clientes={clientes}
            ordenesInternas={ordenesInternas}
            onAgregarCliente={handleAgregarCliente}
            onEditarCliente={handleEditarCliente}
            onEliminarCliente={handleEliminarCliente}
            showToast={showToast}
          />
        )}

        {activeTab === 'inventario' && (
          <InventarioView
            inventario={inventario}
            onEntradaInsumo={handleEntradaInsumo}
            onSalidaInsumo={handleSalidaInsumo}
            onAgregarInsumo={handleAgregarInsumo}
            onEditarInsumo={handleEditarInsumo}
            onEliminarInsumo={handleEliminarInsumo}
            showToast={showToast}
          />
        )}

        {activeTab === 'cobros' && (
          <CobrosView
            cobranza={cobranza}
            clientes={clientes}
            onMarcarPagado={handleMarcarPagado}
            onRegistrarAbono={handleRegistrarAbono}
            onAgregarCobranza={handleAgregarCobranza}
            onEliminarCobranza={handleEliminarCobranza}
            showToast={showToast}
          />
        )}

        {activeTab === 'historial' && <HistorialView ordenesInternas={ordenesInternas} />}

        {activeTab === 'admin' && (
          <AdminView
            key={`${configSistema.modoSistema}_${configSistema.capacidadDiaria}_${configSistema.accesoRapidoDemo}`}
            configSistema={configSistema}
            onSaveConfigSistema={handleSaveConfigSistema}
            onCargarSimulacion={handleCargarSimulacion}
            onDejarEnBlanco={handleDejarEnBlanco}
            showToast={showToast}
          />
        )}
        </main>
      </div>

      {/* Switch User Modal */}
      {showRoleModal && (
        <div
          onClick={() => setShowRoleModal(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-gray-900 text-base">
                  Cambiar usuario / puesto de trabajo
                </h3>
                <p className="text-xs text-gray-500">
                  {configSistema.accesoRapidoDemo
                    ? 'Elige un puesto en un clic (Modo Demo) o inicia con usuario y contraseña.'
                    : 'Modo seguro activado: ingresa tu usuario y contraseña para cambiar de puesto.'}
                </p>
              </div>
              <button
                onClick={() => setShowRoleModal(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {configSistema.accesoRapidoDemo && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(configSistema.usuarios || ROLES_DEMO).map((role) => {
                  const isCurrent = activeRole.id === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => selectRoleQuick(role)}
                      className={`text-left p-3 rounded-xl border-2 transition ${
                        isCurrent
                          ? 'border-[#1B4332] bg-emerald-50/40'
                          : 'border-stone-200 hover:border-stone-400 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-gray-900">{role.badge}</span>
                        <span className="text-[10px] font-mono text-gray-500">
                          {role.usuario}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#1B4332] mt-1">{role.puesto}</div>
                      <div className="text-[11px] text-gray-500">{role.nombre}</div>
                    </button>
                  );
                })}
              </div>
            )}

            <form
              onSubmit={handleLoginForm}
              className={`${
                configSistema.accesoRapidoDemo ? 'pt-3 border-t border-stone-200' : ''
              } space-y-2.5 text-xs`}
            >
              <div className="font-bold text-gray-700 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gray-400" />
                Ingreso por usuario y contraseña
              </div>
              {loginError && <div className="text-red-600 font-semibold">{loginError}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="Usuario (ej. cocina)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Contraseña"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[#1B4332] text-white font-bold"
                >
                  Ingresar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Firebase 100% Cloud Modal */}
      {showConfig && (
        <div
          onClick={() => setShowConfig(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                <Database className="w-4 h-4 text-[#1B4332]" />
                Base de datos Firebase (100 % en la nube)
              </h3>
              <button onClick={() => setShowConfig(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Todos los módulos de Arte y Pizza se sincronizan en tiempo real en Firebase Realtime Database (14 nodos):
            </p>
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 text-[11px] font-mono text-gray-700 grid grid-cols-2 gap-1">
              <span>/pedidos_online</span>
              <span>/catalogo_menu_v3</span>
              <span>/encuestas_v3</span>
              <span>/ordenes_internas</span>
              <span>/clientes</span>
              <span>/inventario</span>
              <span>/cobranza</span>
              <span>/fallas</span>
              <span>/reclamos_crm</span>
              <span>/limpieza_turno</span>
              <span>/cierres_caja</span>
              <span>/config_sistema</span>
              <span>/config_tienda</span>
              <span>/cupones</span>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                URL de Realtime Database
              </label>
              <input
                type="url"
                value={tempFbUrl}
                onChange={(e) => setTempFbUrl(e.target.value)}
                placeholder={DEFAULT_FIREBASE_URL}
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfig(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={handleSaveConfig}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
