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
  cleanDbUrl,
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

const NAV_ITEMS = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard },
  { id: 'caja', label: 'Caja', icon: ShoppingCart },
  { id: 'menu_promos', label: 'Menú y Promos', icon: Tag },
  { id: 'cocina', label: 'Cocina', icon: ChefHat },
  { id: 'despacho', label: 'Despacho', icon: Truck },
  { id: 'motorista', label: 'Motorista', icon: Navigation },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'inventario', label: 'Inventario', icon: Package },
  { id: 'cobros', label: 'Cobros', icon: CreditCard },
];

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

export default function App() {
  // Active user / role (default: Gerencia ready to use, or switch anytime)
  const [activeRole, setActiveRole] = useState(ROLES_DEMO[0]);
  const [activeTab, setActiveTab] = useState(ROLES_DEMO[0].defaultTab);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Firebase live connection (pre-configured by default!)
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
  const [sonidoActivo, setSonidoActivo] = useState(true);

  // Core operational states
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
  const [limpieza, setLimpieza] = useState(() =>
    loadLS(LS_KEYS.LIMPIEZA, { mesas: false, utensilios: false, horno: false })
  );

  const [toast, setToast] = useState(null);
  const prevOnlineCountRef = useRef(0);
  const initializedRef = useRef(false);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3600);
  }, []);

  // Persist local state
  useEffect(() => saveLS(LS_KEYS.ORDERS_INTERNAL, ordenesInternas), [ordenesInternas]);
  useEffect(() => saveLS(LS_KEYS.CLIENTES, clientes), [clientes]);
  useEffect(() => saveLS(LS_KEYS.INVENTARIO, inventario), [inventario]);
  useEffect(() => saveLS(LS_KEYS.COBRANZA, cobranza), [cobranza]);
  useEffect(() => saveLS(LS_KEYS.FALLAS, fallas), [fallas]);
  useEffect(() => saveLS(LS_KEYS.ENCUESTAS, encuestas), [encuestas]);
  useEffect(() => saveLS(LS_KEYS.LIMPIEZA, limpieza), [limpieza]);

  // Escape key closes top modals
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

  // Live poll from Firebase (orders + surveys + catalog)
  const syncFromFirebase = useCallback(async () => {
    if (!fbUrl) return;
    try {
      const [resOrders, resEncuestas, resCat] = await Promise.all([
        fetch(`${fbUrl}/pedidos_online.json`),
        fetch(`${fbUrl}/encuestas_v3.json`),
        fetch(`${fbUrl}/catalogo_menu_v3.json`),
      ]);

      if (resOrders.ok) {
        const data = await resOrders.json();
        const list = data ? Object.values(data).filter(Boolean) : [];
        list.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));

        const pendingCount = list.filter((o) => o.estado === 'por_revisar').length;
        if (initializedRef.current && pendingCount > prevOnlineCountRef.current) {
          if (sonidoActivo) playBellTone();
          showToast('¡Nuevo pedido recibido desde el Menú del cliente!');
        }
        prevOnlineCountRef.current = pendingCount;
        initializedRef.current = true;

        setPedidosOnline(list);
        saveLS(LS_KEYS.ORDERS_ONLINE, list);
        setSyncOk(true);
      } else {
        setSyncOk(false);
      }

      if (resEncuestas.ok) {
        const encData = await resEncuestas.json();
        if (encData) {
          const remoteList = Object.values(encData).filter(Boolean);
          setEncuestas((prev) => {
            const byId = {};
            [...prev, ...remoteList].forEach((e) => {
              if (e && e.orderId) byId[e.orderId] = e;
            });
            return Object.values(byId).sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
          });
        }
      }

      if (resCat.ok) {
        const remoteCat = await resCat.json();
        if (Array.isArray(remoteCat) && remoteCat.length > 0) {
          setCatalogo(remoteCat);
          saveLS(LS_KEYS.CATALOGO, remoteCat);
        }
      }
    } catch {
      setSyncOk(false);
    }
  }, [fbUrl, sonidoActivo, showToast]);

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

  // Helper to patch online order in Firebase + local state
  const patchOnlineOrder = useCallback(
    async (onlineId, patch) => {
      if (!onlineId) return;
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

  // Save & publish catalog live to Firebase
  const handleSaveCatalogo = useCallback(
    async (nextCatalogo, toastMsg) => {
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

  const maybeAddCobranza = useCallback((orden) => {
    const canal = (orden.canal || '').toLowerCase();
    const metodo = (orden.metodoPago || '').toLowerCase();
    if (
      canal.includes('crédito') ||
      canal.includes('mayorista') ||
      canal.includes('pedidosya') ||
      metodo.includes('crédito')
    ) {
      const plazo = canal.includes('mayorista')
        ? '2 a 6 semanas'
        : canal.includes('pedidosya')
        ? '2 semanas'
        : '1 semana';
      setCobranza((prev) => [
        {
          id: `CXC-${Date.now()}`,
          cliente: orden.cliente,
          canal: orden.canal,
          factura: `ORD-${orden.numero}`,
          monto: Number(orden.total || 0),
          plazo,
          vencimiento: 'Según convenio',
          estado: canal.includes('pedidosya') ? 'Por liquidar' : 'Pendiente',
        },
        ...prev,
      ]);
    }
  }, []);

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
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: now.toLocaleDateString('es-HN'),
      motorista: '',
    };

    setOrdenesInternas((prev) => [internalOrder, ...prev]);
    maybeAddCobranza(internalOrder);
    await patchOnlineOrder(order.id, {
      estado: 'en_cocina',
      numeroInterno: num,
      referenciaPago: refValidada || order.referenciaPago || '',
    });
    showToast(`Pedido ${order.id} aprobado como Orden #${num} y enviado a cocina`);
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
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: now.toLocaleDateString('es-HN'),
      motorista: '',
    };
    setOrdenesInternas((prev) => [internalOrder, ...prev]);
    maybeAddCobranza(internalOrder);
    showToast(`Orden #${num} facturada y enviada a cocina`);
  };

  const handleCancelarInterna = async (orderId, motivo) => {
    const target = ordenesInternas.find((o) => o.id === orderId);
    setOrdenesInternas((prev) =>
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
    setLimpieza((prev) => ({ ...prev, [key]: val }));
  };

  const handleMarcarListo = async (orden) => {
    setOrdenesInternas((prev) =>
      prev.map((o) => (o.id === orden.id ? { ...o, estado: 'listo' } : o))
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'listo' });
    }
    showToast(
      orden.modalidadEntrega === 'recoger'
        ? `Orden #${orden.numero} lista para recoger en local`
        : `Orden #${orden.numero} enviada a Despacho`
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
    setFallas((prev) => [entry, ...prev]);
    showToast(`Falla registrada: ${fallaData.causa}`, 'warning');
  };

  const handleAsignarMotorista = async (orden, motorista) => {
    setOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id ? { ...o, estado: 'en_camino', motorista } : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'en_camino', motorista });
    }
    showToast(`Orden #${orden.numero} despachada con ${motorista}`);
  };

  const handleEntregarEnLocal = async (orden) => {
    setOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id
          ? { ...o, estado: 'entregado', recibioPor: `${orden.cliente} (En local)` }
          : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'entregado' });
    }
    showToast(`Orden #${orden.numero} entregada en mostrador`);
  };

  const handleConfirmarEntrega = async (orden, { recibioPor, efectivoCobrado }) => {
    setOrdenesInternas((prev) =>
      prev.map((o) =>
        o.id === orden.id
          ? { ...o, estado: 'entregado', recibioPor, efectivoCobrado }
          : o
      )
    );
    if (orden.onlineId) {
      await patchOnlineOrder(orden.onlineId, { estado: 'entregado' });
    }
    showToast(`Orden #${orden.numero} cerrada · Recibió: ${recibioPor}`);
  };

  const handleAgregarCliente = (cli) => {
    setClientes((prev) => [cli, ...prev]);
    showToast(`Cliente "${cli.nombre}" agregado al directorio`);
  };

  const handleEntradaInsumo = (item, { cantidad, buenEstado, motivoRechazo }) => {
    if (buenEstado) {
      setInventario((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, stock: Number(i.stock) + Number(cantidad) } : i
        )
      );
      showToast(`+${cantidad} ${item.unidad} sumados a ${item.nombre}`);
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
    setInventario((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, stock: Math.max(0, Number(i.stock) - 1) } : i
      )
    );
  };

  const handleMarcarPagado = (cxcId) => {
    setCobranza((prev) =>
      prev.map((c) => (c.id === cxcId ? { ...c, estado: 'Pagado' } : c))
    );
    showToast('Pago / liquidación registrado');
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

  // Badges on navigation tabs
  const badges = useMemo(() => {
    const onlinePending = pedidosOnline.filter((o) =>
      ['por_revisar', 'correccion'].includes(o.estado)
    ).length;
    const cocinaCount = ordenesInternas.filter((o) => o.estado === 'en_cocina').length;
    const despachoCount = ordenesInternas.filter((o) => o.estado === 'listo').length;
    const motoristaCount = ordenesInternas.filter((o) => o.estado === 'en_camino').length;
    return {
      caja: onlinePending,
      cocina: cocinaCount,
      despacho: despachoCount,
      motorista: motoristaCount,
    };
  }, [pedidosOnline, ordenesInternas]);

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

      {/* Top Header Bar with Active Role Badge + Cambiar Usuario */}
      <header className="sticky top-0 z-30 bg-white border-b border-stone-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo-arte-y-pizza.jpg"
              alt="Arte y Pizza"
              className="w-10 h-10 rounded-full object-contain border border-stone-200 bg-white p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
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
                  {syncOk ? 'En vivo' : 'Conectando...'}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 truncate">
                "El secreto del arte está en tu paladar" · Tel/WA: {TELEFONO_VISIBLE}
              </p>
            </div>
          </div>

          {/* Right: Active Role Badge + Switch User + Refresh + Settings */}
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
              className="px-3 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cambiar usuario
            </button>

            <button
              type="button"
              onClick={syncFromFirebase}
              title="Sincronizar ahora"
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
              title="Configuración Firebase"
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
                    ? 'bg-[#1B4332] text-white shadow-xs'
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
            inventario={inventario}
            cobranza={cobranza}
            onNavigateTab={(tab) => {
              if (activeRole.tabs.includes(tab)) setActiveTab(tab);
            }}
            showToast={showToast}
          />
        )}

        {activeTab === 'caja' && (
          <CajaView
            catalogo={catalogo}
            clientes={clientes}
            pedidosOnline={pedidosOnline}
            ordenesInternas={ordenesInternas}
            sonidoActivo={sonidoActivo}
            onToggleSonido={() => setSonidoActivo((s) => !s)}
            onAprobarOnline={handleAprobarOnline}
            onCorregirOnline={handleCorregirOnline}
            onCancelarOnline={handleCancelarOnline}
            onCrearOrdenManual={handleCrearOrdenManual}
            onCancelarInterna={handleCancelarInterna}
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

      {/* ==================== SWITCH USER / ROLE MODAL ==================== */}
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

      {/* ==================== FIREBASE CONFIG MODAL ==================== */}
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
                {syncOk ? (
                  <Wifi className="w-4 h-4 text-emerald-600" />
                ) : (
                  <WifiOff className="w-4 h-4 text-amber-500" />
                )}
                Conexión Firebase en vivo
              </h3>
              <button onClick={() => setShowConfig(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Conectado por defecto al enlace oficial de Arte y Pizza para sincronizar pedidos,
              menú, promociones y encuestas con la App 1.
            </p>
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
