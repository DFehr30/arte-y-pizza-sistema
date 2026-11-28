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
} from 'lucide-react';
import {
  DEFAULT_FIREBASE_URL,
  TELEFONO_VISIBLE,
  LS_KEYS,
  CHANNEL_NAME,
  ROLES_DEMO,
  DEFAULT_CATALOGO,
  DEFAULT_CLIENTES,
  DEFAULT_INVENTARIO,
  DEFAULT_ORDERS_INTERNAL,
  DEFAULT_COBRANZA,
  DEFAULT_FALLAS,
  DEFAULT_ENCUESTAS,
  DEFAULT_RECLAMOS,
  OPCIONES_REGALIA,
  cleanDbUrl,
  calcularCajasPorOrden,
  evaluarCartera,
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

const NAV_ITEMS = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
  { id: 'caja', label: 'Caja', icon: ShoppingCart },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'menu_promos', label: 'Menú y Promos', icon: Tag },
  { id: 'cocina', label: 'Cocina', icon: ChefHat },
  { id: 'despacho', label: 'Despacho', icon: Truck },
  { id: 'motorista', label: 'Motorista', icon: Navigation },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'inventario', label: 'Inventario', icon: Package },
  { id: 'cobros', label: 'Cobros', icon: CreditCard },
];

const FB_NODES = {
  ORDERS_INTERNAL: 'ordenes_internas',
  CLIENTES: 'clientes',
  INVENTARIO: 'inventario',
  COBRANZA: 'cobranza',
  FALLAS: 'fallas',
  RECLAMOS: 'reclamos_crm',
  LIMPIEZA: 'limpieza_turno',
  CIERRES: 'cierres_caja',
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
  if (!val) return null;
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === 'object') return Object.values(val).filter(Boolean);
  return null;
}

export default function App() {
  const [activeRole, setActiveRole] = useState(ROLES_DEMO[0]);
  const [activeTab, setActiveTab] = useState(ROLES_DEMO[0].defaultTab);
  const [showRoleModal, setShowRoleModal] = useState(false);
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

  // Core operational states (cached locally + 100% synced in Firebase!)
  const [catalogo, setCatalogo] = useState(() => loadLS(LS_KEYS.CATALOGO, DEFAULT_CATALOGO));
  const [pedidosOnline, setPedidosOnline] = useState(() => loadLS(LS_KEYS.ORDERS_ONLINE, []));
  const [ordenesInternas, setOrdenesInternas] = useState(() =>
    loadLS(LS_KEYS.ORDERS_INTERNAL, DEFAULT_ORDERS_INTERNAL)
  );
  const [clientes, setClientes] = useState(() => loadLS(LS_KEYS.CLIENTES, DEFAULT_CLIENTES));
  const [inventario, setInventario] = useState(() =>
    loadLS(LS_KEYS.INVENTARIO, DEFAULT_INVENTARIO)
  );
  const [cobranza, setCobranza] = useState(() => loadLS(LS_KEYS.COBRANZA, DEFAULT_COBRANZA));
  const [fallas, setFallas] = useState(() => loadLS(LS_KEYS.FALLAS, DEFAULT_FALLAS));
  const [encuestas, setEncuestas] = useState(() => loadLS(LS_KEYS.ENCUESTAS, DEFAULT_ENCUESTAS));
  const [reclamos, setReclamos] = useState(() => loadLS(LS_KEYS.RECLAMOS, DEFAULT_RECLAMOS));
  const [limpieza, setLimpieza] = useState(() =>
    loadLS(LS_KEYS.LIMPIEZA, { mesas: false, utensilios: false, horno: false })
  );
  const [cierresCaja, setCierresCaja] = useState(() => loadLS(LS_KEYS.CIERRES, []));

  const [toast, setToast] = useState(null);
  const prevOnlineCountRef = useRef(0);
  const initializedRef = useRef(false);
  const lastWriteTsRef = useRef(0);
  const seededNodesRef = useRef({});

  // Latest state refs for seeding & safe callbacks
  const stateRef = useRef({});
  stateRef.current = {
    ordenesInternas,
    clientes,
    inventario,
    cobranza,
    fallas,
    reclamos,
    limpieza,
    cierresCaja,
  };

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3800);
  }, []);

  // Keep localStorage cache mirrored
  useEffect(() => saveLS(LS_KEYS.ORDERS_INTERNAL, ordenesInternas), [ordenesInternas]);
  useEffect(() => saveLS(LS_KEYS.CLIENTES, clientes), [clientes]);
  useEffect(() => saveLS(LS_KEYS.INVENTARIO, inventario), [inventario]);
  useEffect(() => saveLS(LS_KEYS.COBRANZA, cobranza), [cobranza]);
  useEffect(() => saveLS(LS_KEYS.FALLAS, fallas), [fallas]);
  useEffect(() => saveLS(LS_KEYS.ENCUESTAS, encuestas), [encuestas]);
  useEffect(() => saveLS(LS_KEYS.RECLAMOS, reclamos), [reclamos]);
  useEffect(() => saveLS(LS_KEYS.LIMPIEZA, limpieza), [limpieza]);
  useEffect(() => saveLS(LS_KEYS.CIERRES, cierresCaja), [cierresCaja]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (showRoleModal) setShowRoleModal(false);
        else if (showConfig) setShowConfig(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showRoleModal, showConfig]);

  const broadcastChange = useCallback((type = 'update') => {
    try {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage({ type });
      bc.close();
    } catch {}
  }, []);

  // Generic helper: push any node directly to Firebase Realtime Database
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

  // Updaters that write BOTH local state + Firebase immediately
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

  // Full 100% Firebase sync (single root read = 1 fast HTTP request instead of 10!)
  const syncFromFirebase = useCallback(async () => {
    if (!fbUrl) return;
    // Skip overwriting UI if we just wrote within the last 1.8s
    const recentlyWrote = Date.now() - lastWriteTsRef.current < 1800;

    try {
      const res = await fetch(`${fbUrl}.json`);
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

      // 1. Online Orders (from App 1)
      const onlineList = toArray(root.pedidos_online) || [];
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

      // 2. Catalog (shared with App 1)
      const remoteCat = toArray(root.catalogo_menu_v3);
      if (remoteCat && remoteCat.length > 0 && !recentlyWrote) {
        setCatalogo(remoteCat);
        saveLS(LS_KEYS.CATALOGO, remoteCat);
      }

      // 3. Surveys (from App 1) + Auto-create CRM Reclamos for 1-3 star ratings
      const remoteEnc = toArray(root.encuestas_v3) || [];
      let mergedEncuestas = [];
      setEncuestas((prev) => {
        const byId = {};
        [...prev, ...remoteEnc].forEach((e) => {
          if (e && e.orderId) byId[e.orderId] = e;
        });
        mergedEncuestas = Object.values(byId).sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
        return mergedEncuestas;
      });

      if (recentlyWrote) return;

      // 4. Sync or Seed all internal App 2 nodes in Firebase
      const syncOrSeedArray = (nodeKey, remoteVal, setter, fallbackCurrent) => {
        const arr = toArray(remoteVal);
        if (arr !== null) {
          setter(arr);
        } else if (!seededNodesRef.current[nodeKey]) {
          seededNodesRef.current[nodeKey] = true;
          pushFirebaseNode(nodeKey, fallbackCurrent);
        }
      };

      syncOrSeedArray(
        FB_NODES.ORDERS_INTERNAL,
        root[FB_NODES.ORDERS_INTERNAL],
        setOrdenesInternas,
        stateRef.current.ordenesInternas
      );
      syncOrSeedArray(
        FB_NODES.CLIENTES,
        root[FB_NODES.CLIENTES],
        setClientes,
        stateRef.current.clientes
      );
      syncOrSeedArray(
        FB_NODES.INVENTARIO,
        root[FB_NODES.INVENTARIO],
        setInventario,
        stateRef.current.inventario
      );
      syncOrSeedArray(
        FB_NODES.COBRANZA,
        root[FB_NODES.COBRANZA],
        setCobranza,
        stateRef.current.cobranza
      );
      syncOrSeedArray(
        FB_NODES.FALLAS,
        root[FB_NODES.FALLAS],
        setFallas,
        stateRef.current.fallas
      );
      syncOrSeedArray(
        FB_NODES.CIERRES,
        root[FB_NODES.CIERRES],
        setCierresCaja,
        stateRef.current.cierresCaja
      );

      // Limpieza (object)
      if (root[FB_NODES.LIMPIEZA] && typeof root[FB_NODES.LIMPIEZA] === 'object') {
        setLimpieza(root[FB_NODES.LIMPIEZA]);
      } else if (!seededNodesRef.current[FB_NODES.LIMPIEZA]) {
        seededNodesRef.current[FB_NODES.LIMPIEZA] = true;
        pushFirebaseNode(FB_NODES.LIMPIEZA, stateRef.current.limpieza);
      }

      // Reclamos CRM + automatic ticket generation for any 1-3 star survey
      const remoteRec = toArray(root[FB_NODES.RECLAMOS]);
      const baseRec = remoteRec !== null ? remoteRec : stateRef.current.reclamos;
      const existingOrderIds = new Set(baseRec.map((r) => r.orderId));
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
            hora: enc.hora || new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
            estado: 'Pendiente',
            regalia: '',
            notasResolucion: '',
            atendidoPor: '',
            creadoEn: enc.creadoEn || Date.now(),
          });
        }
      });

      if (newTickets.length > 0) {
        const combined = [...newTickets, ...baseRec];
        setReclamos(combined);
        pushFirebaseNode(FB_NODES.RECLAMOS, combined);
        showToast(
          `Nuevo reclamo CRM automático por calificación baja (${newTickets[0].estrellas} ★)`,
          'warning'
        );
      } else if (remoteRec !== null) {
        setReclamos(remoteRec);
      } else if (!seededNodesRef.current[FB_NODES.RECLAMOS]) {
        seededNodesRef.current[FB_NODES.RECLAMOS] = true;
        pushFirebaseNode(FB_NODES.RECLAMOS, stateRef.current.reclamos);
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
          await fetch(`${fbUrl}/pedidos_online/${onlineId}.json`, {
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
          const res = await fetch(`${fbUrl}/catalogo_menu_v3.json`, {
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

  const nextOrderNumber = useMemo(() => {
    const maxNum = (ordenesInternas || []).reduce(
      (max, o) => Math.max(max, Number(o.numero || 100)),
      110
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
        updateCobranza((prev) => [
          {
            id: `CXC-${Date.now()}`,
            cliente: orden.cliente,
            canal: orden.canal,
            telefono: orden.telefono || '',
            factura: `ORD-${orden.numero}`,
            monto: Number(orden.total || 0),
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

  // ==================== HANDLERS ====================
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

  // BPM: Mark ready + record real cocina cycle time + auto-deduct boxes from Firebase inventory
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
    showToast(
      `Orden #${orden.numero} lista (${tiempoCocinaMin} min en cocina)${descuentoTxt}`
    );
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
    showToast(`Orden #${orden.numero} entregada en mostrador (ciclo total: ${tiempoTotalMin} min)`);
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

  const handleAgregarCliente = (cli) => {
    updateClientes((prev) => [cli, ...prev]);
    showToast(`Cliente "${cli.nombre}" guardado en Firebase`);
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

  const handleMarcarPagado = (cxcId) => {
    updateCobranza((prev) =>
      prev.map((c) => (c.id === cxcId ? { ...c, estado: 'Pagado' } : c))
    );
    showToast('Pago / liquidación actualizado en Firebase');
  };

  const handleRegistrarCierreCaja = (cierre) => {
    updateCierresCaja((prev) => [cierre, ...prev]);
    showToast('Cierre y arqueo de caja guardado en Firebase');
  };

  const handleToggleAnticipoEvento = (orderId) => {
    updateOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, eventoAnticipoPagado: !o.eventoAnticipoPagado }
          : o
      )
    );
    showToast('Estado de anticipo 50 % actualizado en Firebase');
  };

  // CRM Reclamos handlers
  const handleActualizarReclamo = (recId, patch) => {
    updateReclamos((prev) =>
      prev.map((r) =>
        r.id === recId
          ? {
              ...r,
              ...patch,
              atendidoPor: activeRole.puesto,
              fechaCierre:
                patch.estado === 'Resuelto' ? new Date().toLocaleDateString('es-HN') : r.fechaCierre || '',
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

  // Role switching
  const selectRoleQuick = (role) => {
    setActiveRole(role);
    setActiveTab(role.defaultTab);
    setShowRoleModal(false);
    setLoginError('');
    showToast(`Puesto activo: ${role.puesto}`);
  };

  const handleLoginForm = (e) => {
    e.preventDefault();
    const u = loginUser.trim().toLowerCase();
    const found = ROLES_DEMO.find((r) => r.usuario === u && r.clave === loginPass.trim());
    if (!found) {
      setLoginError('Usuario o clave incorrecta (clave demo: 123)');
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
    const agendaCount = ordenesInternas.filter((o) => o.estado !== 'cancelado' && o.esProgramado).length;
    const vencidasCount = cobranza.filter((c) => c.estado !== 'Pagado' && evaluarCartera(c).nivel === 'vencida').length;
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

  const allowedNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => activeRole.tabs.includes(item.id)),
    [activeRole]
  );

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-gray-900 pb-12">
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

      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo-arte-y-pizza.jpg"
              alt="Arte y Pizza"
              className="w-10 h-10 rounded-full object-contain border border-stone-200 bg-white p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-black text-base text-gray-900 leading-tight truncate">
                  Sistema Arte y Pizza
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
              </div>
              <p className="text-[11px] text-gray-500 truncate">
                "El secreto del arte está en tu paladar" · Tel/WA: {TELEFONO_VISIBLE}
                {lastSyncTime ? ` · Sync: ${lastSyncTime}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-[#F8F6F2] border border-stone-200 text-xs flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#1B4332] shrink-0" />
              <div className="leading-tight">
                <span className="text-[10px] text-gray-500 block">Puesto activo</span>
                <strong className="text-gray-900">{activeRole.puesto}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setLoginError('');
                setShowRoleModal(true);
              }}
              className="px-3 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cambiar usuario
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

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-1.5 overflow-x-auto border-t border-stone-100 py-2">
          {allowedNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const count = badges[item.id] || 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-[#1B4332] text-white shadow-sm'
                    : 'text-gray-700 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                      active ? 'bg-white text-[#1B4332]' : 'bg-[#8B261D] text-white'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 pt-5">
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
            onCrearProgramado={handleCrearOrdenManual}
            onToggleAnticipoEvento={handleToggleAnticipoEvento}
            showToast={showToast}
          />
        )}

        {activeTab === 'menu_promos' && (
          <MenuPromosView
            catalogo={catalogo}
            onSaveCatalogo={handleSaveCatalogo}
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
            showToast={showToast}
          />
        )}

        {activeTab === 'inventario' && (
          <InventarioView
            inventario={inventario}
            onEntradaInsumo={handleEntradaInsumo}
            onSalidaInsumo={handleSalidaInsumo}
          />
        )}

        {activeTab === 'cobros' && (
          <CobrosView cobranza={cobranza} onMarcarPagado={handleMarcarPagado} />
        )}
      </main>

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
                  Elige un puesto en un clic para demostración en vivo o inicia con credenciales (clave: 123).
                </p>
              </div>
              <button
                onClick={() => setShowRoleModal(false)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROLES_DEMO.map((role) => {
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
                        {role.usuario} / {role.clave}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#1B4332] mt-1">{role.puesto}</div>
                    <div className="text-[11px] text-gray-500">{role.nombre}</div>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleLoginForm}
              className="pt-3 border-t border-stone-200 space-y-2.5 text-xs"
            >
              <div className="font-bold text-gray-700 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-gray-400" />
                Ingreso manual por usuario y clave
              </div>
              {loginError && <div className="text-red-600 font-semibold">{loginError}</div>}
              <div className="grid grid-cols-3 gap-2">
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
                  placeholder="Clave (123)"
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
              Todos los módulos de Arte y Pizza se sincronizan en tiempo real en Firebase Realtime Database (multi-dispositivo e incógnito):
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
