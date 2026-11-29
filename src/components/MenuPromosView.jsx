import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  X,
  RotateCcw,
  Percent,
  ExternalLink,
  Tag,
  Store,
  Ticket,
  Megaphone,
  Truck,
  Clock,
  Power,
  Save,
} from 'lucide-react';
import {
  DEFAULT_CATALOGO,
  formatL,
  precioConDescuento,
  precioBaseMinimo,
} from '../data/initialData';
import ConfirmModal from './ConfirmModal';

const CATEGORIAS_EDIT = ['Promos', 'Combos', 'Pizzas clásicas', 'Especiales', 'Extras y Acompañamientos'];

export default function MenuPromosView({
  catalogo,
  configTienda,
  cupones,
  onSaveCatalogo,
  onSaveConfigTienda,
  onSaveCupones,
  menuPublicUrl,
  onChangeMenuPublicUrl,
  showToast,
}) {
  const [subTab, setSubTab] = useState('productos'); // 'productos' | 'tienda' | 'cupones'
  const [tiendaDraft, setTiendaDraft] = useState(() => ({
    estadoTienda: configTienda?.estadoTienda || 'abierto',
    tiempoEstimado: configTienda?.tiempoEstimado || '25–35 min',
    horarioTexto: configTienda?.horarioTexto || 'Lun–Dom 11:00 AM – 9:30 PM',
    bannerActivo: configTienda?.bannerActivo !== false,
    bannerTexto: configTienda?.bannerTexto || '',
    tarifaEnvio: configTienda?.tarifaEnvio ?? 50,
    envioGratisDesde: configTienda?.envioGratisDesde ?? 500,
  }));
  const [confirmSaveTienda, setConfirmSaveTienda] = useState(false);

  const [newCupon, setNewCupon] = useState({
    codigo: '',
    descuentoPct: 15,
    descripcion: '',
  });
  const [confirmDeleteCupon, setConfirmDeleteCupon] = useState(null);

  const configTiendaSig = JSON.stringify(configTienda || {});
  useEffect(() => {
    if (!configTienda) return;
    setTiendaDraft({
      estadoTienda: configTienda.estadoTienda || 'abierto',
      tiempoEstimado: configTienda.tiempoEstimado || '25–35 min',
      horarioTexto: configTienda.horarioTexto || 'Lun–Dom 11:00 AM – 9:30 PM',
      bannerActivo: configTienda.bannerActivo !== false,
      bannerTexto: configTienda.bannerTexto || '',
      tarifaEnvio: configTienda.tarifaEnvio ?? 50,
      envioGratisDesde: configTienda.envioGratisDesde ?? 500,
    });
  }, [configTiendaSig]);
  const [filtroVisibilidad, setFiltroVisibilidad] = useState('todas'); // 'todas' | 'visibles' | 'ocultas'
  const [editModal, setEditModal] = useState(null); // item draft
  const [confirmPublish, setConfirmPublish] = useState(null); // draft waiting final publish confirmation
  const [confirmDelete, setConfirmDelete] = useState(null); // item to delete
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearDiscounts, setConfirmClearDiscounts] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [tempMenuUrl, setTempMenuUrl] = useState(menuPublicUrl || '');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmPublish) setConfirmPublish(null);
        else if (confirmDelete) setConfirmDelete(null);
        else if (confirmReset) setConfirmReset(false);
        else if (editModal) setEditModal(null);
        else if (showLinkInput) setShowLinkInput(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editModal, confirmPublish, confirmDelete, confirmReset, showLinkInput]);

  const counts = useMemo(() => {
    const visibles = catalogo.filter((i) => !i.oculto).length;
    const ocultas = catalogo.filter((i) => i.oculto).length;
    const agotadas = catalogo.filter((i) => !i.oculto && i.disponible === false).length;
    return { todas: catalogo.length, visibles, ocultas, agotadas };
  }, [catalogo]);

  const filtered = useMemo(() => {
    if (filtroVisibilidad === 'visibles') return catalogo.filter((i) => !i.oculto);
    if (filtroVisibilidad === 'ocultas') return catalogo.filter((i) => i.oculto);
    return catalogo;
  }, [catalogo, filtroVisibilidad]);

  const openNewProduct = () => {
    setEditModal({
      isNew: true,
      id: `prod_${Date.now()}`,
      nombre: '',
      descripcion: '',
      categoria: 'Especiales',
      imagen:
        'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=80',
      rating: 4.8,
      resenas: 10,
      masVendido: false,
      descuentoPct: 0,
      disponible: true,
      oculto: false,
      esCombo: false,
      precioUnico: 250,
      precio8: 165,
      precio10: 235,
      precio12: 315,
      especialidadesText: 'Pepperoni y Margarita\nSuprema y Jamón',
    });
  };

  const openEditProduct = (item) => {
    setEditModal({
      isNew: false,
      ...item,
      precioUnico: Number(item.precios?.Único ?? precioBaseMinimo(item)),
      precio8: Number(item.precios?.['8"'] ?? 165),
      precio10: Number(item.precios?.['10"'] ?? 235),
      precio12: Number(item.precios?.['12"'] ?? 315),
      especialidadesText: (item.especialidades || []).join('\n'),
    });
  };

  const buildCleanedItem = (draft) => {
    const esCombo = Boolean(draft.esCombo);
    const descuentoPct = Math.min(80, Math.max(0, Number(draft.descuentoPct) || 0));
    const precios = esCombo
      ? { Único: Math.max(1, Number(draft.precioUnico) || 0) }
      : {
          '8"': Math.max(1, Number(draft.precio8) || 0),
          '10"': Math.max(1, Number(draft.precio10) || 0),
          '12"': Math.max(1, Number(draft.precio12) || 0),
        };
    const especialidades = esCombo
      ? (draft.especialidadesText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    return {
      id: draft.id,
      nombre: (draft.nombre || '').trim(),
      descripcion: (draft.descripcion || '').trim(),
      categoria: draft.categoria || 'Especiales',
      imagen: (draft.imagen || '').trim(),
      rating: Number(draft.rating || 4.8),
      resenas: Number(draft.resenas || 15),
      masVendido: Boolean(draft.masVendido),
      descuentoPct,
      disponible: draft.disponible !== false,
      oculto: Boolean(draft.oculto),
      esCombo,
      precios,
      ...(esCombo ? { especialidades: especialidades.length ? especialidades : ['Clásica de la casa'] } : {}),
    };
  };

  const requestPublishConfirmation = (e) => {
    e.preventDefault();
    if (!editModal.nombre.trim()) {
      showToast('Escribe el nombre del producto', 'warning');
      return;
    }
    const cleaned = buildCleanedItem(editModal);
    const minBase = precioBaseMinimo(cleaned);
    const minFinal = precioConDescuento(minBase, cleaned.descuentoPct);
    const alertaPrecioBajo = minFinal < 60;
    const alertaDescuentoAlto = Number(cleaned.descuentoPct) > 50;

    setConfirmPublish({
      item: cleaned,
      isNew: editModal.isNew,
      alertaPrecioBajo,
      alertaDescuentoAlto,
      minBase,
      minFinal,
    });
  };

  const executePublish = () => {
    if (!confirmPublish) return;
    const { item, isNew } = confirmPublish;
    const next = isNew
      ? [item, ...catalogo]
      : catalogo.map((c) => (c.id === item.id ? item : c));
    onSaveCatalogo(next, isNew ? `Producto "${item.nombre}" publicado en vivo` : `Cambios en "${item.nombre}" publicados en vivo`);
    setConfirmPublish(null);
    setEditModal(null);
  };

  const setProductState = (item, mode) => {
    // mode: 'disponible' | 'agotado' | 'oculto'
    const next = catalogo.map((c) => {
      if (c.id !== item.id) return c;
      if (mode === 'disponible') return { ...c, disponible: true, oculto: false };
      if (mode === 'agotado') return { ...c, disponible: false, oculto: false };
      return { ...c, oculto: true };
    });
    const label =
      mode === 'disponible'
        ? 'Disponible en menú'
        : mode === 'agotado'
        ? 'Marcado como Agotado'
        : 'Ocultado del menú del cliente';
    onSaveCatalogo(next, `${item.nombre}: ${label}`);
  };

  const handleQuitarDescuentos = () => {
    const next = catalogo.map((c) => ({ ...c, descuentoPct: 0 }));
    onSaveCatalogo(next, 'Se quitaron todos los descuentos activos');
    setConfirmClearDiscounts(false);
  };

  const handleResetMenu = () => {
    onSaveCatalogo(DEFAULT_CATALOGO, 'Menú y precios reiniciados a valores base (pedidos e inventario intactos)');
    setConfirmReset(false);
  };

  const handleDeleteConfirm = () => {
    if (!confirmDelete) return;
    const next = catalogo.filter((c) => c.id !== confirmDelete.id);
    onSaveCatalogo(next, `Producto "${confirmDelete.nombre}" eliminado del menú`);
    setConfirmDelete(null);
  };

  const handleOpenMenuClient = () => {
    if (menuPublicUrl) {
      window.open(menuPublicUrl, '_blank', 'noopener,noreferrer');
    } else {
      setTempMenuUrl(menuPublicUrl || '');
      setShowLinkInput(true);
    }
  };


  const handleConfirmSaveTienda = () => {
    const clean = {
      estadoTienda: tiendaDraft.estadoTienda || 'abierto',
      tiempoEstimado: (tiendaDraft.tiempoEstimado || '25–35 min').trim(),
      horarioTexto: (tiendaDraft.horarioTexto || 'Lun–Dom 11:00 AM – 9:30 PM').trim(),
      bannerActivo: Boolean(tiendaDraft.bannerActivo),
      bannerTexto: (tiendaDraft.bannerTexto || '').trim(),
      tarifaEnvio: Math.max(0, Number(tiendaDraft.tarifaEnvio) || 0),
      envioGratisDesde: Math.max(0, Number(tiendaDraft.envioGratisDesde) || 0),
    };
    onSaveConfigTienda(clean);
    setConfirmSaveTienda(false);
  };

  const handleAddCupon = (e) => {
    e.preventDefault();
    const code = (newCupon.codigo || '').trim().toUpperCase().replace(/\s+/g, '');
    const pct = Math.min(80, Math.max(1, Number(newCupon.descuentoPct) || 0));
    if (!code) {
      showToast('Escribe un código de cupón (Ej. ARTE20)', 'warning');
      return;
    }
    if ((cupones || []).some((c) => (c.codigo || '').toUpperCase() === code)) {
      showToast('Ya existe un cupón con ese código', 'warning');
      return;
    }
    const created = {
      id: `cup_${Date.now()}`,
      codigo: code,
      descuentoPct: pct,
      descripcion: (newCupon.descripcion || 'Promoción especial').trim(),
      activo: true,
      usos: 0,
    };
    onSaveCupones([created, ...(cupones || [])], `Cupón ${code} (${pct}% OFF) publicado en Firebase`);
    setNewCupon({ codigo: '', descuentoPct: 15, descripcion: '' });
  };

  const handleToggleCupon = (cup) => {
    const next = (cupones || []).map((c) =>
      c.id === cup.id ? { ...c, activo: !c.activo } : c
    );
    onSaveCupones(next, `Cupón ${cup.codigo}: ${cup.activo ? 'Pausado' : 'Activado'}`);
  };

  const handleConfirmDeleteCupon = () => {
    if (!confirmDeleteCupon) return;
    const next = (cupones || []).filter((c) => c.id !== confirmDeleteCupon.id);
    onSaveCupones(next, `Cupón ${confirmDeleteCupon.codigo} eliminado`);
    setConfirmDeleteCupon(null);
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs: Productos vs Tienda/Envío/Banner vs Cupones */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('productos')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              subTab === 'productos'
                ? 'bg-[#1B4332] text-white shadow-sm'
                : 'bg-stone-100 text-gray-700 hover:bg-stone-200'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Productos y Precios ({catalogo.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('tienda')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              subTab === 'tienda'
                ? 'bg-[#1B4332] text-white shadow-sm'
                : 'bg-stone-100 text-gray-700 hover:bg-stone-200'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            Tienda, Envío y Banner
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                tiendaDraft.estadoTienda === 'abierto'
                  ? 'bg-emerald-100 text-emerald-800'
                  : tiendaDraft.estadoTienda === 'alta_demanda'
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {tiendaDraft.estadoTienda === 'abierto'
                ? 'Abierto'
                : tiendaDraft.estadoTienda === 'alta_demanda'
                ? 'Alta demanda'
                : 'Cerrado'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('cupones')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              subTab === 'cupones'
                ? 'bg-[#8B261D] text-white shadow-sm'
                : 'bg-stone-100 text-gray-700 hover:bg-stone-200'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            Cupones ({(cupones || []).filter((c) => c.activo).length} activos)
          </button>
        </div>

        <button
          type="button"
          onClick={handleOpenMenuClient}
          className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold flex items-center gap-1.5"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Ver Menú del Cliente
        </button>
      </div>

      {subTab === 'tienda' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-5">
          <div>
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Store className="w-5 h-5 text-[#1B4332]" />
              Control en vivo de la Tienda, Tarifa de Envío y Banner Promocional
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Estos cambios se publican al instante en Firebase (/config_tienda) y se reflejan automáticamente en el Menú del cliente (App 1).
            </p>
          </div>

          {/* Store Status 3-way Switch */}
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-gray-800 flex items-center gap-1.5">
              <Power className="w-4 h-4 text-[#8B261D]" />
              Estado operativo de la cocina
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                {
                  id: 'abierto',
                  title: 'Abierto (Normal)',
                  desc: 'Recibe pedidos inmediatos y programados normalmente.',
                  activeCls: 'border-emerald-600 bg-emerald-50 text-emerald-950',
                },
                {
                  id: 'alta_demanda',
                  title: 'Alta demanda',
                  desc: 'Muestra aviso de espera mayor en el menú sin bloquear pedidos.',
                  activeCls: 'border-amber-500 bg-amber-50 text-amber-950',
                },
                {
                  id: 'cerrado',
                  title: 'Cerrado temporalmente',
                  desc: 'Muestra el horario y solo permite enviar pedidos programados.',
                  activeCls: 'border-red-600 bg-red-50 text-red-950',
                },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setTiendaDraft({ ...tiendaDraft, estadoTienda: st.id })}
                  className={`p-3.5 rounded-2xl border-2 text-left transition ${
                    tiendaDraft.estadoTienda === st.id
                      ? st.activeCls
                      : 'border-stone-200 bg-white hover:bg-stone-50 text-gray-700'
                  }`}
                >
                  <div className="font-extrabold text-sm">{st.title}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{st.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Estimated time + Schedule */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#1B4332]" />
                Tiempo estimado de entrega visible al cliente
              </label>
              <input
                type="text"
                value={tiendaDraft.tiempoEstimado}
                onChange={(e) => setTiendaDraft({ ...tiendaDraft, tiempoEstimado: e.target.value })}
                placeholder="Ej. 25–35 min o 40–50 min"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Horario de atención mostrado cuando está cerrado
              </label>
              <input
                type="text"
                value={tiendaDraft.horarioTexto}
                onChange={(e) => setTiendaDraft({ ...tiendaDraft, horarioTexto: e.target.value })}
                placeholder="Ej. Lun–Dom 11:00 AM – 9:30 PM"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300"
              />
            </div>
          </div>

          {/* Shipping Fee */}
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 text-xs">
            <div className="font-extrabold text-gray-900 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#1B4332]" />
              Tarifa de envío a domicilio (Recoger en local siempre es L 0)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Costo estándar de envío (Lempiras)
                </label>
                <input
                  type="number"
                  min="0"
                  value={tiendaDraft.tarifaEnvio}
                  onChange={(e) => setTiendaDraft({ ...tiendaDraft, tarifaEnvio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-extrabold"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Envío GRATIS en compras desde (L · 0 para desactivar)
                </label>
                <input
                  type="number"
                  min="0"
                  value={tiendaDraft.envioGratisDesde}
                  onChange={(e) =>
                    setTiendaDraft({ ...tiendaDraft, envioGratisDesde: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-extrabold"
                />
              </div>
            </div>
          </div>

          {/* Live Promotional Banner */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-extrabold text-amber-950 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-[#8B261D]" />
                Cintillo promocional superior en el Menú del cliente
              </span>
              <label className="flex items-center gap-2 font-bold text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(tiendaDraft.bannerActivo)}
                  onChange={(e) =>
                    setTiendaDraft({ ...tiendaDraft, bannerActivo: e.target.checked })
                  }
                />
                Mostrar cintillo activo
              </label>
            </div>
            <input
              type="text"
              value={tiendaDraft.bannerTexto}
              onChange={(e) => setTiendaDraft({ ...tiendaDraft, bannerTexto: e.target.value })}
              placeholder="Ej. Hoy 20% OFF en Combo Familiar · Reserva tu evento con 50% de anticipo"
              className="w-full px-3 py-2.5 rounded-xl border border-amber-300 bg-white font-semibold"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setConfirmSaveTienda(true)}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Guardar y publicar en vivo
            </button>
          </div>
        </div>
      )}

      {subTab === 'cupones' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddCupon}
            className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3"
          >
            <div>
              <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#8B261D]" />
                Gestor de cupones promocionales y regalías posventa
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Los códigos activos aquí pueden canjearse directamente en el carrito del Menú (App 1) y actualizan su contador de usos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
              <div className="sm:col-span-3">
                <label className="block font-bold text-gray-700 mb-1">Código *</label>
                <input
                  type="text"
                  value={newCupon.codigo}
                  onChange={(e) =>
                    setNewCupon({ ...newCupon, codigo: e.target.value.toUpperCase() })
                  }
                  placeholder="Ej. PIZZA15"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono font-extrabold uppercase"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">% OFF *</label>
                <input
                  type="number"
                  min="1"
                  max="80"
                  value={newCupon.descuentoPct}
                  onChange={(e) => setNewCupon({ ...newCupon, descuentoPct: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-extrabold"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block font-bold text-gray-700 mb-1">Motivo / Campaña</label>
                <input
                  type="text"
                  value={newCupon.descripcion}
                  onChange={(e) => setNewCupon({ ...newCupon, descripcion: e.target.value })}
                  placeholder="Ej. Campaña Instagram / Regalía cliente"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="sm:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-extrabold flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Crear
                </button>
              </div>
            </div>
          </form>

          {(cupones || []).length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-xs text-gray-500">
              No hay cupones creados todavía. Crea uno arriba para campañas de redes o regalías posventa.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(cupones || []).map((cup) => (
                <div
                  key={cup.id}
                  className={`bg-white rounded-2xl border p-4 shadow-sm flex items-center justify-between gap-3 ${
                    cup.activo ? 'border-emerald-200' : 'border-stone-200 opacity-75'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-black text-base text-gray-900">
                        {cup.codigo}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[10px] font-extrabold">
                        {cup.descuentoPct}% OFF
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          cup.activo
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-200 text-stone-700'
                        }`}
                      >
                        {cup.activo ? 'Activo' : 'Pausado'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{cup.descripcion}</p>
                    <div className="text-[11px] text-gray-400 font-semibold mt-0.5">
                      Usos acumulados: <strong className="text-gray-700">{cup.usos || 0}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleCupon(cup)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        cup.activo
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                          : 'bg-[#1B4332] hover:bg-[#143326] text-white'
                      }`}
                    >
                      {cup.activo ? 'Pausar' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCupon(cup)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                      title="Eliminar cupón"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'productos' && (
      <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[10px] font-bold">
              COM.MN.001
            </span>
            <h2 className="font-extrabold text-gray-900 text-base">Menú y Promociones en vivo</h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Edita precios, combos, descuentos y visibilidad. Cada cambio publicado se refleja al instante en el Menú del cliente y en Caja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenMenuClient}
            className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Ver Menú del Cliente
          </button>
          <button
            type="button"
            onClick={() => {
              setTempMenuUrl(menuPublicUrl || '');
              setShowLinkInput(true);
            }}
            className="px-2.5 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-gray-600 text-xs font-semibold"
            title="Configurar enlace del Menú público"
          >
            Enlace
          </button>
          <button
            type="button"
            onClick={() => setConfirmClearDiscounts(true)}
            className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5"
          >
            <Percent className="w-3.5 h-3.5" />
            Quitar descuentos
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-700 text-xs font-bold flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar precios y menú
          </button>
          <button
            type="button"
            onClick={openNewProduct}
            className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nuevo producto / promo
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {[
            { id: 'todas', label: `Todas (${counts.todas})` },
            { id: 'visibles', label: `Visibles (${counts.visibles})` },
            { id: 'ocultas', label: `Ocultas (${counts.ocultas})` },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltroVisibilidad(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                filtroVisibilidad === f.id
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-white text-gray-700 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-gray-500">
          Agotados actualmente: <strong>{counts.agotadas}</strong>
        </span>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((item) => {
          const baseMin = precioBaseMinimo(item);
          const finalMin = precioConDescuento(baseMin, item.descuentoPct);
          const currentMode = item.oculto
            ? 'oculto'
            : item.disponible === false
            ? 'agotado'
            : 'disponible';

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                item.oculto
                  ? 'border-dashed border-stone-300 opacity-75'
                  : item.disponible === false
                  ? 'border-red-200 bg-red-50/20'
                  : 'border-stone-200'
              }`}
            >
              <div className="flex gap-3">
                <img
                  src={item.imagen}
                  alt={item.nombre}
                  onError={(e) => {
                    e.currentTarget.src = '/logo-arte-y-pizza.jpg';
                  }}
                  className="w-20 h-20 rounded-xl object-cover border border-stone-200 shrink-0 bg-stone-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {item.categoria}
                    </span>
                    {item.esCombo && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        Combo / Precio único
                      </span>
                    )}
                    {Number(item.descuentoPct) > 0 && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900">
                        {item.descuentoPct}% OFF
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-sm text-gray-900 mt-1 truncate">
                    {item.nombre}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{item.descripcion}</p>

                  <div className="mt-2 flex items-center flex-wrap gap-2 text-xs">
                    {item.esCombo ? (
                      <span className="font-extrabold text-[#1B4332]">
                        {formatL(finalMin)}
                        {Number(item.descuentoPct) > 0 && (
                          <span className="ml-1 text-gray-400 line-through font-normal">
                            {formatL(baseMin)}
                          </span>
                        )}
                      </span>
                    ) : (
                      Object.entries(item.precios || {}).map(([sz, p]) => (
                        <span key={sz} className="px-2 py-0.5 rounded-lg bg-stone-50 border border-stone-200 font-semibold text-gray-800">
                          {sz}: {formatL(precioConDescuento(p, item.descuentoPct))}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* 3 States + Edit/Delete */}
              <div className="pt-2.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-stone-100 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setProductState(item, 'disponible')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      currentMode === 'disponible'
                        ? 'bg-[#1B4332] text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Disponible
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductState(item, 'agotado')}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      currentMode === 'agotado'
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Agotado
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductState(item, 'oculto')}
                    className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1 ${
                      currentMode === 'oculto'
                        ? 'bg-gray-800 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {currentMode === 'oculto' ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    Ocultar
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditProduct(item)}
                    className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(item)}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                    title="Eliminar producto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      </div>
      )}

      {/* Edit / Create Product Modal */}
      {editModal && (
        <div
          onClick={() => setEditModal(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white border-b border-stone-200 px-5 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                {editModal.isNew ? 'Nuevo producto o promoción' : `Editar: ${editModal.nombre}`}
              </h3>
              <button
                onClick={() => setEditModal(null)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={requestPublishConfirmation} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nombre *</label>
                  <input
                    type="text"
                    value={editModal.nombre}
                    onChange={(e) => setEditModal({ ...editModal, nombre: e.target.value })}
                    placeholder="Ej. Pizza Halloween Especial / Combo Pareja"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Categoría</label>
                  <select
                    value={editModal.categoria}
                    onChange={(e) => setEditModal({ ...editModal, categoria: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 bg-white"
                  >
                    {CATEGORIAS_EDIT.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Tipo de precio
                  </label>
                  <select
                    value={editModal.esCombo ? 'combo' : 'pizza'}
                    onChange={(e) =>
                      setEditModal({ ...editModal, esCombo: e.target.value === 'combo' })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 bg-white"
                  >
                    <option value="pizza">Pizza por tamaños (8", 10", 12")</option>
                    <option value="combo">Combo / Promo (Precio único)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Descripción</label>
                <textarea
                  rows="2"
                  value={editModal.descripcion}
                  onChange={(e) => setEditModal({ ...editModal, descripcion: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300"
                />
              </div>

              {/* Prices */}
              {editModal.esCombo ? (
                <div className="space-y-3 bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Precio único base (Lempiras)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editModal.precioUnico}
                      onChange={(e) =>
                        setEditModal({ ...editModal, precioUnico: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Opciones de especialidad (una por línea)
                    </label>
                    <textarea
                      rows="3"
                      value={editModal.especialidadesText}
                      onChange={(e) =>
                        setEditModal({ ...editModal, especialidadesText: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 bg-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">8" Personal</label>
                    <input
                      type="number"
                      min="1"
                      value={editModal.precio8}
                      onChange={(e) => setEditModal({ ...editModal, precio8: e.target.value })}
                      className="w-full px-2.5 py-2 text-sm rounded-xl border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">10" Mediana</label>
                    <input
                      type="number"
                      min="1"
                      value={editModal.precio10}
                      onChange={(e) => setEditModal({ ...editModal, precio10: e.target.value })}
                      className="w-full px-2.5 py-2 text-sm rounded-xl border border-stone-300 bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">12" Familiar</label>
                    <input
                      type="number"
                      min="1"
                      value={editModal.precio12}
                      onChange={(e) => setEditModal({ ...editModal, precio12: e.target.value })}
                      className="w-full px-2.5 py-2 text-sm rounded-xl border border-stone-300 bg-white font-bold"
                    />
                  </div>
                </div>
              )}

              {/* Discount + Live Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Descuento (% OFF)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={editModal.descuentoPct}
                    onChange={(e) =>
                      setEditModal({ ...editModal, descuentoPct: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-stone-300 font-bold"
                  />
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="font-bold text-emerald-900 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    Vista previa para el cliente:
                  </div>
                  {editModal.esCombo ? (
                    <div className="mt-1 font-extrabold text-emerald-800 text-sm">
                      {formatL(precioConDescuento(editModal.precioUnico, editModal.descuentoPct))}{' '}
                      {Number(editModal.descuentoPct) > 0 && (
                        <span className="text-xs font-normal line-through text-emerald-600">
                          {formatL(editModal.precioUnico)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="mt-1 text-emerald-800 font-bold">
                      8": {formatL(precioConDescuento(editModal.precio8, editModal.descuentoPct))} ·
                      10": {formatL(precioConDescuento(editModal.precio10, editModal.descuentoPct))} ·
                      12": {formatL(precioConDescuento(editModal.precio12, editModal.descuentoPct))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  URL de fotografía (opcional)
                </label>
                <input
                  type="url"
                  value={editModal.imagen}
                  onChange={(e) => setEditModal({ ...editModal, imagen: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editModal.masVendido)}
                    onChange={(e) => setEditModal({ ...editModal, masVendido: e.target.checked })}
                  />
                  Destacar en "Más vendidos"
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editModal.oculto)}
                    onChange={(e) => setEditModal({ ...editModal, oculto: e.target.checked })}
                  />
                  Guardar oculto (edición limitada)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold"
                >
                  Revisar y publicar en vivo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Before Publishing Live */}
      {confirmPublish && (
        <div
          onClick={() => setConfirmPublish(null)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#1B4332]" />
              <h3 className="font-extrabold text-gray-900 text-base">
                Confirmar publicación en vivo
              </h3>
            </div>

            <p className="text-xs text-gray-600">
              Estás a punto de actualizar <strong>{confirmPublish.item.nombre}</strong> en el Menú del
              cliente y en Caja.
            </p>

            {(confirmPublish.alertaPrecioBajo || confirmPublish.alertaDescuentoAlto) && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong className="block">Revisa antes de publicar:</strong>
                  {confirmPublish.alertaPrecioBajo && (
                    <div>El precio final quedó inusualmente bajo ({formatL(confirmPublish.minFinal)}).</div>
                  )}
                  {confirmPublish.alertaDescuentoAlto && (
                    <div>El descuento supera el 50 % ({confirmPublish.item.descuentoPct}% OFF).</div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-stone-50 rounded-xl p-3 text-xs space-y-1 border border-stone-200">
              <div className="flex justify-between">
                <span className="text-gray-500">Estado:</span>
                <span className="font-bold">
                  {confirmPublish.item.oculto
                    ? 'Oculto del menú'
                    : confirmPublish.item.disponible
                    ? 'Disponible en vivo'
                    : 'Agotado'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Precio final desde:</span>
                <span className="font-extrabold text-[#1B4332]">
                  {formatL(confirmPublish.minFinal)}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPublish(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Volver a editar
              </button>
              <button
                type="button"
                onClick={executePublish}
                className="px-4 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold"
              >
                Sí, publicar ahora
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {confirmDelete && (
        <div
          onClick={() => setConfirmDelete(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <h3 className="font-extrabold text-gray-900 text-base">Eliminar producto</h3>
            <p className="text-xs text-gray-600">
              ¿Seguro que deseas eliminar <strong>{confirmDelete.nombre}</strong> de forma
              permanente? Si es edición limitada, también puedes usar el botón <strong>Ocultar</strong>.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Menu Confirm Modal */}
      {confirmReset && (
        <div
          onClick={() => setConfirmReset(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <h3 className="font-extrabold text-gray-900 text-base">Reiniciar precios y menú</h3>
            <p className="text-xs text-gray-600">
              Se restaurarán los productos, combos y acompañamientos base de Arte y Pizza (sin 48 h ni bebidas). Tus pedidos,
              clientes e inventario <strong>no</strong> se borrarán.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleResetMenu}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Sí, reiniciar menú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Menu Public URL Modal */}
      {showLinkInput && (
        <div
          onClick={() => setShowLinkInput(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-sm">
                Enlace del Menú del Cliente (App 1)
              </h3>
              <button onClick={() => setShowLinkInput(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Pega el enlace de Vercel de tu App 1 para abrirla en un clic desde aquí durante tu presentación.
            </p>
            <input
              type="url"
              value={tempMenuUrl}
              onChange={(e) => setTempMenuUrl(e.target.value)}
              placeholder="https://arte-y-pizza-menu.vercel.app"
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowLinkInput(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeMenuPublicUrl(tempMenuUrl.trim());
                  setShowLinkInput(false);
                  if (tempMenuUrl.trim()) {
                    window.open(tempMenuUrl.trim(), '_blank', 'noopener,noreferrer');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-bold"
              >
                Guardar y abrir
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmClearDiscounts}
        title="Quitar todos los descuentos activos"
        message="¿Seguro que deseas poner en 0 % el descuento de todos los productos del menú? El cambio se publicará al instante en la App 1."
        confirmText="Sí, quitar descuentos"
        variant="warning"
        onConfirm={handleQuitarDescuentos}
        onCancel={() => setConfirmClearDiscounts(false)}
      />

      <ConfirmModal
        open={confirmSaveTienda}
        title="Publicar cambios de Tienda, Envío y Banner"
        message="¿Confirmas que deseas actualizar el estado de la tienda, el tiempo estimado, la tarifa de envío y el cintillo promocional en el Menú del cliente?"
        detail={`Estado: ${tiendaDraft.estadoTienda.toUpperCase()} · Tiempo: ${tiendaDraft.tiempoEstimado} · Envío: L ${tiendaDraft.tarifaEnvio} (Gratis desde L ${tiendaDraft.envioGratisDesde})`}
        confirmText="Sí, publicar en vivo"
        variant="primary"
        onConfirm={handleConfirmSaveTienda}
        onCancel={() => setConfirmSaveTienda(false)}
      />

      <ConfirmModal
        open={Boolean(confirmDeleteCupon)}
        title="Eliminar cupón de descuento"
        message="¿Seguro que deseas eliminar este código promocional de Firebase? Los clientes ya no podrán canjearlo."
        detail={
          confirmDeleteCupon
            ? `${confirmDeleteCupon.codigo} (${confirmDeleteCupon.descuentoPct}% OFF) — ${confirmDeleteCupon.descripcion}`
            : ''
        }
        confirmText="Sí, eliminar cupón"
        variant="danger"
        onConfirm={handleConfirmDeleteCupon}
        onCancel={() => setConfirmDeleteCupon(null)}
      />
    </div>
  );
}
