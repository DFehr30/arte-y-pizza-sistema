import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  CreditCard,
  X,
  Building2,
  ShieldAlert,
  History,
  ShoppingBag,
  Clock,
  MessageCircle,
  Edit3,
  Trash2,
  DollarSign,
} from 'lucide-react';
import { CANALES, formatL2, evaluarCartera, WHATSAPP_TIENDA } from '../data/initialData';
import ConfirmModal from './ConfirmModal';

function normalizePhone(t) {
  return String(t || '').replace(/\D/g, '').slice(-8);
}

const EMPTY_CLIENT_FORM = {
  id: null,
  nombre: '',
  canal: 'Empresa',
  contacto: '',
  telefono: '',
  direccion: '',
  rtn: '',
  plazoCredito: 'Contado',
  notas: '',
};

export function ClientesView({
  clientes,
  ordenesInternas,
  onAgregarCliente,
  onEditarCliente,
  onEliminarCliente,
  showToast,
}) {
  const [filtroCanal, setFiltroCanal] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [formModal, setFormModal] = useState(null); // null | client draft
  const [historyClient, setHistoryClient] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmState) setConfirmState(null);
        else if (historyClient) setHistoryClient(null);
        else if (formModal) setFormModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [formModal, historyClient, confirmState]);

  const filtros = [
    'Todos',
    'Particular',
    'Centro educativo contado',
    'Centro educativo crédito',
    'Empresa',
    'Mayorista',
    'Evento en vivo',
  ];

  const crmStatsByClient = useMemo(() => {
    const map = {};
    const validOrders = (ordenesInternas || []).filter((o) => o.estado !== 'cancelado');

    (clientes || []).forEach((cli) => {
      const cliName = (cli.nombre || '').trim().toLowerCase();
      const cliFirstPart = cliName.split('(')[0].trim();
      const cliPhone = normalizePhone(cli.telefono);

      const matched = validOrders.filter((ord) => {
        const ordName = (ord.cliente || '').trim().toLowerCase();
        const ordPhone = normalizePhone(ord.telefono);
        if (
          ordName &&
          cliName &&
          (ordName === cliName || cliName.includes(ordName) || ordName.includes(cliFirstPart))
        ) {
          return true;
        }
        if (cliPhone && ordPhone && cliPhone === ordPhone && cliPhone !== '95800389') {
          return true;
        }
        return false;
      });

      const totalFacturado = matched.reduce((acc, o) => acc + Number(o.total || 0), 0);
      map[cli.id] = {
        pedidos: matched,
        count: matched.length,
        totalFacturado,
      };
    });

    return map;
  }, [clientes, ordenesInternas]);

  const filtered = useMemo(() => {
    return (clientes || []).filter((c) => {
      if (filtroCanal !== 'Todos' && c.canal !== filtroCanal) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase();
        return (
          (c.nombre || '').toLowerCase().includes(q) ||
          (c.contacto || '').toLowerCase().includes(q) ||
          (c.canal || '').toLowerCase().includes(q) ||
          (c.telefono || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [clientes, filtroCanal, busqueda]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!formModal?.nombre?.trim()) {
      showToast('Escribe el nombre del cliente o empresa', 'warning');
      return;
    }
    const clean = {
      ...formModal,
      nombre: formModal.nombre.trim(),
      contacto: (formModal.contacto || '').trim(),
      telefono: (formModal.telefono || '').trim(),
      direccion: (formModal.direccion || '').trim(),
      rtn: (formModal.rtn || '').trim(),
      plazoCredito: (formModal.plazoCredito || 'Contado').trim(),
      notas: (formModal.notas || '').trim(),
    };

    if (clean.id) {
      onEditarCliente(clean);
    } else {
      onAgregarCliente({ ...clean, id: `cli_${Date.now()}` });
    }
    setFormModal(null);
  };

  const requestDeleteClient = (cli) => {
    setConfirmState({
      title: 'Eliminar cliente del directorio',
      message:
        '¿Estás seguro de que deseas eliminar este cliente de Firebase? Sus órdenes históricas ya facturadas no se borrarán, pero dejará de aparecer en el directorio y en el selector rápido de Caja.',
      detail: `${cli.nombre} (${cli.canal})`,
      confirmText: 'Sí, eliminar cliente',
      variant: 'danger',
      onConfirm: () => {
        onEliminarCliente(cli.id);
        setConfirmState(null);
      },
    });
  };

  const selectedStats = historyClient
    ? crmStatsByClient[historyClient.id] || { pedidos: [], count: 0, totalFacturado: 0 }
    : null;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
              CRM · BASE EN NUBE
            </span>
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1B4332]" />
              Clientes, empresas e historial de compras ({clientes.length})
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Registra, edita o elimina clientes y consulta su historial real de compras y monto facturado.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormModal({ ...EMPTY_CLIENT_FORM })}
          className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo cliente / empresa
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {filtros.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFiltroCanal(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                filtroCanal === f
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-white text-gray-700 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar cliente, teléfono o empresa..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-stone-300 bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-gray-500">
          {clientes.length === 0
            ? 'Tu directorio de clientes está en blanco (Modo Empresa). Haz clic en "Nuevo cliente / empresa" para empezar a registrar tus clientes reales.'
            : 'No hay clientes que coincidan con ese filtro o búsqueda.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((c) => {
            const st = crmStatsByClient[c.id] || { count: 0, totalFacturado: 0, pedidos: [] };
            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-2.5 text-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                        {c.canal === 'Empresa' && <Building2 className="w-4 h-4 text-blue-700" />}
                        {c.nombre}
                      </h3>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 font-bold text-[10px]">
                        {c.canal}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px] shrink-0">
                      {c.plazoCredito || 'Contado'}
                    </span>
                  </div>

                  <div className="text-gray-600 space-y-0.5">
                    {c.contacto && <div>Contacto: <strong>{c.contacto}</strong></div>}
                    {c.telefono && <div>Teléfono: {c.telefono}</div>}
                    {c.direccion && <div>Dirección: {c.direccion}</div>}
                    {c.rtn && <div>RTN: <span className="font-mono">{c.rtn}</span></div>}
                  </div>

                  {c.notas && (
                    <div className="p-2 rounded-lg bg-stone-50 border border-stone-200 text-[11px] text-gray-700">
                      {c.notas}
                    </div>
                  )}
                </div>

                {/* CRM Strip + Edit/Delete */}
                <div className="pt-2.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="text-[10px] text-gray-500 block">Pedidos</span>
                      <strong className="text-gray-900 flex items-center gap-1">
                        <ShoppingBag className="w-3 h-3 text-[#8B261D]" />
                        {st.count}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 block">Facturado</span>
                      <strong className="text-[#1B4332]">{formatL2(st.totalFacturado)}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHistoryClient(c)}
                      className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-[#1B4332] hover:text-white text-gray-800 text-[11px] font-bold flex items-center gap-1 transition"
                    >
                      <History className="w-3.5 h-3.5" />
                      Historial ({st.count})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormModal({ ...c })}
                      className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-gray-700"
                      title="Editar cliente"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDeleteClient(c)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                      title="Eliminar cliente"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CRM History Modal */}
      {historyClient && selectedStats && (
        <div
          onClick={() => setHistoryClient(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  HISTORIAL CRM DEL CLIENTE
                </span>
                <h3 className="font-extrabold text-gray-900 text-base mt-1">
                  {historyClient.nombre}
                </h3>
                <p className="text-xs text-gray-500">
                  {historyClient.canal} · {historyClient.telefono || 'Sin teléfono'}
                </p>
              </div>
              <button
                onClick={() => setHistoryClient(null)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <div className="text-lg font-black text-gray-900">{selectedStats.count}</div>
                <div className="text-[10px] text-gray-500 font-semibold">Pedidos totales</div>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-sm font-black text-[#1B4332] mt-1">
                  {formatL2(selectedStats.totalFacturado)}
                </div>
                <div className="text-[10px] text-emerald-800 font-semibold">Facturado</div>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <div className="text-xs font-extrabold text-gray-800 mt-1">
                  {selectedStats.count > 0
                    ? formatL2(selectedStats.totalFacturado / selectedStats.count)
                    : 'L 0.00'}
                </div>
                <div className="text-[10px] text-gray-500 font-semibold">Ticket promedio</div>
              </div>
            </div>

            {selectedStats.pedidos.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-stone-50 border border-stone-200 text-xs text-gray-500">
                Este cliente aún no registra pedidos facturados en el historial actual.
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedStats.pedidos.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3 rounded-xl border border-stone-200 bg-stone-50/70 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-gray-900">
                        Orden #{ord.numero || ord.id} ·{' '}
                        <span className="font-normal text-gray-500">
                          {ord.fecha} {ord.hora}
                        </span>
                      </span>
                      <span className="font-extrabold text-[#1B4332]">{formatL2(ord.total)}</span>
                    </div>
                    <div className="text-[11px] text-gray-700">
                      {(ord.items || [])
                        .map((i) => `${i.cantidad}x ${i.nombre} (${i.tamano})`)
                        .join(' · ')}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-500 pt-1 border-t border-stone-200/70">
                      <span>
                        Pago: <strong>{ord.metodoPago}</strong> · Estado:{' '}
                        <strong className="uppercase">{(ord.estado || '').replace('_', ' ')}</strong>
                      </span>
                      {ord.tiempoTotalMin ? (
                        <span className="flex items-center gap-1 text-emerald-700 font-bold">
                          <Clock className="w-3 h-3" />
                          Ciclo: {ord.tiempoTotalMin} min
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Client Modal */}
      {formModal && (
        <div
          onClick={() => setFormModal(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                {formModal.id ? 'Editar cliente o empresa' : 'Registrar cliente o empresa'}
              </h3>
              <button onClick={() => setFormModal(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-2.5 text-xs">
              <input
                type="text"
                value={formModal.nombre}
                onChange={(e) => setFormModal({ ...formModal, nombre: e.target.value })}
                placeholder="Nombre de la empresa, centro o cliente *"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={formModal.canal}
                  onChange={(e) => setFormModal({ ...formModal, canal: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  {CANALES.map((cn) => (
                    <option key={cn} value={cn}>
                      {cn}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={formModal.plazoCredito}
                  onChange={(e) => setFormModal({ ...formModal, plazoCredito: e.target.value })}
                  placeholder="Plazo (Ej. Contado / 1 semana)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={formModal.contacto}
                  onChange={(e) => setFormModal({ ...formModal, contacto: e.target.value })}
                  placeholder="Persona de contacto"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="tel"
                  value={formModal.telefono}
                  onChange={(e) => setFormModal({ ...formModal, telefono: e.target.value })}
                  placeholder="Teléfono"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <input
                type="text"
                value={formModal.direccion}
                onChange={(e) => setFormModal({ ...formModal, direccion: e.target.value })}
                placeholder="Dirección de entrega"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <input
                type="text"
                value={formModal.rtn}
                onChange={(e) => setFormModal({ ...formModal, rtn: e.target.value })}
                placeholder="RTN (opcional)"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <input
                type="text"
                value={formModal.notas}
                onChange={(e) => setFormModal({ ...formModal, notas: e.target.value })}
                placeholder="Notas especiales (horario, empaque, etc.)"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormModal(null)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white font-bold"
                >
                  {formModal.id ? 'Guardar cambios' : 'Guardar en Firebase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        detail={confirmState?.detail}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

const EMPTY_INSUMO = {
  id: null,
  nombre: '',
  area: 'Bodega',
  unidad: 'Unidades',
  stock: 10,
  minimo: 5,
  proveedor: '',
  proveedorAlterno: '',
};

export function InventarioView({
  inventario,
  onEntradaInsumo,
  onSalidaInsumo,
  onAgregarInsumo,
  onEditarInsumo,
  onEliminarInsumo,
  showToast,
}) {
  const [entradaItem, setEntradaItem] = useState(null);
  const [cantidad, setCantidad] = useState('5');
  const [buenEstado, setBuenEstado] = useState('si');
  const [motivoRechazo, setMotivoRechazo] = useState('Empaque roto o producto próximo a vencer');
  const [itemModal, setItemModal] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmState) setConfirmState(null);
        else if (entradaItem) setEntradaItem(null);
        else if (itemModal) setItemModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entradaItem, itemModal, confirmState]);

  const bajos = useMemo(
    () => (inventario || []).filter((i) => Number(i.stock) <= Number(i.minimo)),
    [inventario]
  );

  const handleConfirmEntrada = (e) => {
    e.preventDefault();
    if (!entradaItem) return;
    const qty = Math.max(1, parseInt(cantidad, 10) || 1);
    onEntradaInsumo(entradaItem, {
      cantidad: qty,
      buenEstado: buenEstado === 'si',
      motivoRechazo: buenEstado === 'no' ? motivoRechazo.trim() : '',
    });
    setEntradaItem(null);
  };

  const handleSaveInsumo = (e) => {
    e.preventDefault();
    if (!itemModal?.nombre?.trim()) {
      showToast('Escribe el nombre del insumo', 'warning');
      return;
    }
    const clean = {
      ...itemModal,
      nombre: itemModal.nombre.trim(),
      area: itemModal.area || 'Bodega',
      unidad: (itemModal.unidad || 'Unidades').trim(),
      stock: Math.max(0, Number(itemModal.stock || 0)),
      minimo: Math.max(0, Number(itemModal.minimo || 0)),
      proveedor: (itemModal.proveedor || 'Proveedor local').trim(),
      proveedorAlterno: (itemModal.proveedorAlterno || 'Proveedor alterno (Plan B)').trim(),
    };
    if (clean.id) {
      onEditarInsumo(clean);
    } else {
      onAgregarInsumo({ ...clean, id: `inv_${Date.now()}` });
    }
    setItemModal(null);
  };

  const requestDeleteInsumo = (item) => {
    setConfirmState({
      title: 'Eliminar insumo del inventario',
      message:
        '¿Seguro que deseas eliminar este insumo de la base de datos? Esta acción quitará su registro de existencias y stock mínimo.',
      detail: `${item.nombre} (${item.stock} ${item.unidad} en ${item.area})`,
      confirmText: 'Sí, eliminar insumo',
      variant: 'danger',
      onConfirm: () => {
        onEliminarInsumo(item.id);
        setConfirmState(null);
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
              BPM · DESCUENTO AUTOMÁTICO DE CAJAS
            </span>
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Package className="w-5 h-5 text-[#1B4332]" />
              Inventario, inspección y proveedor Plan B ({inventario.length})
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Administra todos tus insumos, mínimos y proveedores. Las cajas 8" y 10"/12" se descuentan solas al despachar en Cocina.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {bajos.length > 0 && (
            <span className="px-3 py-1.5 rounded-full bg-red-100 text-red-800 text-xs font-extrabold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              {bajos.length} bajo mínimo
            </span>
          )}
          <button
            type="button"
            onClick={() => setItemModal({ ...EMPTY_INSUMO })}
            className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nuevo insumo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {(inventario || []).map((item) => {
          const low = Number(item.stock) <= Number(item.minimo);
          const esAutoDescuento = item.id === 'inv_5' || item.id === 'inv_6';
          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm space-y-3 ${
                low ? 'border-red-300 bg-red-50/20' : 'border-stone-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {item.area}
                    </span>
                    {esAutoDescuento && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Descuento auto. en Cocina
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-sm text-gray-900 mt-1">{item.nombre}</h3>
                  <div className="text-xs text-gray-500">Unidad: {item.unidad}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-xl font-black ${low ? 'text-red-700' : 'text-[#1B4332]'}`}>
                    {item.stock}
                  </div>
                  <div className="text-[11px] text-gray-500">Mínimo: {item.minimo}</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-[11px] space-y-1">
                <div>
                  <span className="text-gray-500">Proveedor principal:</span>{' '}
                  <strong className="text-gray-900">{item.proveedor}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Proveedor alterno:</span>{' '}
                  <strong className="text-indigo-800">
                    {item.proveedorAlterno || 'Proveedor local de respaldo (Plan B)'}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEntradaItem(item);
                    setCantidad('5');
                    setBuenEstado('si');
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold"
                >
                  + Entrada / Inspección
                </button>
                <button
                  type="button"
                  onClick={() => onSalidaInsumo(item)}
                  className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold"
                >
                  -1 uso
                </button>
                <button
                  type="button"
                  onClick={() => setItemModal({ ...item })}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-700"
                  title="Editar insumo"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => requestDeleteInsumo(item)}
                  className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700"
                  title="Eliminar insumo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Insumo Modal */}
      {itemModal && (
        <div
          onClick={() => setItemModal(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                {itemModal.id ? 'Editar insumo' : 'Nuevo insumo de inventario'}
              </h3>
              <button onClick={() => setItemModal(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveInsumo} className="space-y-2.5 text-xs">
              <input
                type="text"
                value={itemModal.nombre}
                onChange={(e) => setItemModal({ ...itemModal, nombre: e.target.value })}
                placeholder="Nombre del insumo (Ej. Jamón en lonjas, Aceite de oliva) *"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={itemModal.area}
                  onChange={(e) => setItemModal({ ...itemModal, area: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  <option value="Bodega">Bodega (Secos)</option>
                  <option value="Congelador">Congelador / Refrigerador</option>
                  <option value="Estante">Estante (Empaques)</option>
                  <option value="Cocina">Estación de Cocina</option>
                </select>
                <input
                  type="text"
                  value={itemModal.unidad}
                  onChange={(e) => setItemModal({ ...itemModal, unidad: e.target.value })}
                  placeholder="Unidad (Ej. Sacos, Libras, Cajas)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-600 mb-0.5">Existencia actual</label>
                  <input
                    type="number"
                    min="0"
                    value={itemModal.stock}
                    onChange={(e) => setItemModal({ ...itemModal, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-600 mb-0.5">Stock mínimo (alerta)</label>
                  <input
                    type="number"
                    min="0"
                    value={itemModal.minimo}
                    onChange={(e) => setItemModal({ ...itemModal, minimo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold"
                  />
                </div>
              </div>
              <input
                type="text"
                value={itemModal.proveedor}
                onChange={(e) => setItemModal({ ...itemModal, proveedor: e.target.value })}
                placeholder="Proveedor principal (Ej. Indalcen / PriceSmart)"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <input
                type="text"
                value={itemModal.proveedorAlterno}
                onChange={(e) => setItemModal({ ...itemModal, proveedorAlterno: e.target.value })}
                placeholder="Proveedor alterno / Plan B"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setItemModal(null)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white font-bold"
                >
                  {itemModal.id ? 'Guardar cambios' : 'Agregar insumo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspection + Entry Modal */}
      {entradaItem && (
        <div
          onClick={() => setEntradaItem(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Recepción de insumo — {entradaItem.nombre}
              </h3>
              <button onClick={() => setEntradaItem(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmEntrada} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Cantidad recibida ({entradaItem.unidad})
                </label>
                <input
                  type="number"
                  min="1"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1.5">
                  ¿El insumo llegó en buen estado y con fecha vigente?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBuenEstado('si')}
                    className={`p-2.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                      buenEstado === 'si'
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-gray-700 border-stone-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Sí, sumar al stock
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuenEstado('no')}
                    className={`p-2.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 ${
                      buenEstado === 'no'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-gray-700 border-stone-300'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    No, devolver
                  </button>
                </div>
              </div>

              {buenEstado === 'no' && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2 text-red-900">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    No se sumará al inventario y se registrará la devolución.
                  </div>
                  <input
                    type="text"
                    value={motivoRechazo}
                    onChange={(e) => setMotivoRechazo(e.target.value)}
                    placeholder="Motivo del rechazo..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-red-300 bg-white text-gray-900"
                  />
                  <div className="text-[11px] font-semibold">
                    Sugerencia: contactar proveedor alterno:{' '}
                    <strong>{entradaItem.proveedorAlterno}</strong>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEntradaItem(null)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl text-white font-bold ${
                    buenEstado === 'si'
                      ? 'bg-[#1B4332] hover:bg-[#143326]'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {buenEstado === 'si' ? 'Sumar al inventario' : 'Registrar devolución'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        detail={confirmState?.detail}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}

export function CobrosView({
  cobranza,
  clientes,
  onMarcarPagado,
  onRegistrarAbono,
  onAgregarCobranza,
  onEliminarCobranza,
  showToast,
}) {
  const [filtro, setFiltro] = useState('todas');
  const [abonoModal, setAbonoModal] = useState(null); // { cxc, montoAbono, referencia }
  const [newCxcOpen, setNewCxcOpen] = useState(false);
  const [newCxc, setNewCxc] = useState({
    cliente: '',
    canal: 'Centro educativo crédito',
    telefono: '',
    factura: '',
    monto: '',
    plazo: '1 semana',
    fechaVencimiento: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  });
  const [confirmState, setConfirmState] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmState) setConfirmState(null);
        else if (abonoModal) setAbonoModal(null);
        else if (newCxcOpen) setNewCxcOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [abonoModal, newCxcOpen, confirmState]);

  const enriched = useMemo(() => {
    return (cobranza || []).map((c) => ({
      ...c,
      evalCartera: evaluarCartera(c),
    }));
  }, [cobranza]);

  const resumen = useMemo(() => {
    let pendienteTotal = 0;
    let vencidoTotal = 0;
    let vencidasCount = 0;
    let porVencerCount = 0;
    let cobradoTotal = 0;

    enriched.forEach((c) => {
      const m = Number(c.monto || 0);
      const abonosSum = (c.abonos || []).reduce((a, b) => a + Number(b.monto || 0), 0);
      if (c.estado === 'Pagado') {
        cobradoTotal += Number(c.montoOriginal || m || abonosSum);
      } else {
        pendienteTotal += m;
        cobradoTotal += abonosSum;
        if (c.evalCartera.nivel === 'vencida') {
          vencidoTotal += m;
          vencidasCount += 1;
        } else if (c.evalCartera.nivel === 'por_vencer') {
          porVencerCount += 1;
        }
      }
    });
    return { pendienteTotal, vencidoTotal, vencidasCount, porVencerCount, cobradoTotal };
  }, [enriched]);

  const filtered = useMemo(() => {
    if (filtro === 'vencidas') return enriched.filter((c) => c.evalCartera.nivel === 'vencida');
    if (filtro === 'pendientes') return enriched.filter((c) => c.estado !== 'Pagado');
    if (filtro === 'pagadas') return enriched.filter((c) => c.estado === 'Pagado');
    return enriched;
  }, [enriched, filtro]);

  const handleCreateManualCxc = (e) => {
    e.preventDefault();
    const montoNum = Number(newCxc.monto || 0);
    if (!newCxc.cliente.trim() || montoNum <= 0) {
      showToast('Ingresa cliente y un monto mayor a 0', 'warning');
      return;
    }
    const iso = newCxc.fechaVencimiento || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    onAgregarCobranza({
      id: `CXC-${Date.now()}`,
      cliente: newCxc.cliente.trim(),
      canal: newCxc.canal,
      telefono: newCxc.telefono.trim(),
      factura: newCxc.factura.trim() || `SALDO-${String(Date.now()).slice(-4)}`,
      monto: +montoNum.toFixed(2),
      montoOriginal: +montoNum.toFixed(2),
      abonos: [],
      plazo: newCxc.plazo.trim() || '1 semana',
      fechaVencimiento: iso,
      vencimiento: iso,
      estado: 'Pendiente',
    });
    setNewCxcOpen(false);
    setNewCxc({
      cliente: '',
      canal: 'Centro educativo crédito',
      telefono: '',
      factura: '',
      monto: '',
      plazo: '1 semana',
      fechaVencimiento: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    });
  };

  const requestConfirmAbono = (e) => {
    e.preventDefault();
    if (!abonoModal) return;
    const montoAb = Number(abonoModal.montoAbono || 0);
    const saldoActual = Number(abonoModal.cxc.monto || 0);
    if (montoAb <= 0 || montoAb > saldoActual + 0.01) {
      showToast(`Ingresa un monto entre L 1 y ${formatL2(saldoActual)}`, 'warning');
      return;
    }
    const quedaSaldo = Math.max(0, +(saldoActual - montoAb).toFixed(2));
    const targetCxc = abonoModal.cxc;
    const refText = abonoModal.referencia.trim();

    setConfirmState({
      title: quedaSaldo === 0 ? 'Confirmar liquidación total' : 'Confirmar abono parcial',
      message:
        quedaSaldo === 0
          ? 'Este pago cancela por completo el saldo pendiente de la cuenta.'
          : 'Se descontará este abono del saldo pendiente y quedará registrado en el historial.',
      detail: `${targetCxc.cliente} (${targetCxc.factura}) · Abono: ${formatL2(montoAb)} · Nuevo saldo: ${formatL2(quedaSaldo)}`,
      confirmText: quedaSaldo === 0 ? 'Sí, liquidar cuenta' : 'Sí, registrar abono',
      variant: 'primary',
      onConfirm: () => {
        onRegistrarAbono(targetCxc.id, { monto: montoAb, referencia: refText });
        setConfirmState(null);
        setAbonoModal(null);
      },
    });
  };

  const requestMarkFullPaid = (c) => {
    setConfirmState({
      title: 'Confirmar pago total de cuenta',
      message: '¿Confirmas que se recibió el pago total de esta factura/liquidación?',
      detail: `${c.cliente} · ${c.factura} · Monto: ${formatL2(c.monto)}`,
      confirmText: 'Sí, marcar como Pagado',
      variant: 'primary',
      onConfirm: () => {
        onMarcarPagado(c.id);
        setConfirmState(null);
      },
    });
  };

  const requestDeleteCxc = (c) => {
    setConfirmState({
      title: 'Eliminar cuenta por cobrar',
      message:
        '¿Estás seguro de eliminar este registro de cobranza en Firebase? Úsalo solo si se creó por error o duplicado.',
      detail: `${c.cliente} · ${c.factura} · Saldo: ${formatL2(c.monto)}`,
      confirmText: 'Sí, eliminar registro',
      variant: 'danger',
      onConfirm: () => {
        onEliminarCobranza(c.id);
        setConfirmState(null);
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 text-[10px] font-extrabold">
              PA-05 · SEMÁFORO DE CARTERA
            </span>
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#1B4332]" />
              Cobros, abonos parciales y seguimiento de mora
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Registra saldos manuales o abonos parciales, envía recordatorios por WhatsApp y controla días de atraso.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewCxcOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Registrar saldo manual
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm">
          <span className="text-[11px] font-semibold text-gray-500">Por cobrar total</span>
          <div className="text-lg font-black text-gray-900 mt-1">
            {formatL2(resumen.pendienteTotal)}
          </div>
        </div>
        <div className="bg-red-50/70 rounded-2xl border border-red-200 p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-red-800">
            Cartera vencida ({resumen.vencidasCount})
          </span>
          <div className="text-lg font-black text-red-700 mt-1">
            {formatL2(resumen.vencidoTotal)}
          </div>
        </div>
        <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-amber-900">Por vencer (≤ 3 días)</span>
          <div className="text-lg font-black text-amber-800 mt-1">
            {resumen.porVencerCount} cuenta(s)
          </div>
        </div>
        <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-emerald-800">Cobrado / Abonado</span>
          <div className="text-lg font-black text-[#1B4332] mt-1">
            {formatL2(resumen.cobradoTotal)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'todas', label: `Todas (${enriched.length})` },
          { id: 'vencidas', label: `Vencidas (${resumen.vencidasCount})` },
          { id: 'pendientes', label: `Pendientes (${enriched.filter((c) => c.estado !== 'Pagado').length})` },
          { id: 'pagadas', label: `Pagadas (${enriched.filter((c) => c.estado === 'Pagado').length})` },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltro(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
              filtro === f.id
                ? 'bg-[#1B4332] text-white border-[#1B4332]'
                : 'bg-white text-gray-700 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-gray-500">
          No hay cuentas por cobrar en esta vista.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-stone-50 border-b border-stone-200 text-gray-600">
                <tr>
                  <th className="py-3 px-4">Cliente / Cuenta</th>
                  <th className="py-3 px-4">Canal</th>
                  <th className="py-3 px-4">Documento</th>
                  <th className="py-3 px-4">Semáforo / Vence</th>
                  <th className="py-3 px-4 text-right">Saldo</th>
                  <th className="py-3 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((c) => {
                  const phoneDigits = (c.telefono || '').replace(/\D/g, '') || WHATSAPP_TIENDA;
                  const waText = encodeURIComponent(
                    `Hola ${c.cliente}, le saludamos de Arte y Pizza. Le recordamos amablemente el estado de su documento ${c.factura} con saldo pendiente de ${formatL2(c.monto)} (vencimiento: ${c.fechaVencimiento || c.vencimiento}). ¡Muchas gracias por su preferencia!`
                  );
                  const abonosList = c.abonos || [];

                  return (
                    <tr
                      key={c.id}
                      className={`hover:bg-stone-50/70 ${
                        c.evalCartera.nivel === 'vencida' ? 'bg-red-50/25' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-gray-900">{c.cliente}</div>
                        <div className="text-[11px] text-gray-500">Plazo: {c.plazo}</div>
                        {abonosList.length > 0 && (
                          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            {abonosList.length} abono(s) registrado(s)
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{c.canal}</td>
                      <td className="py-3 px-4 font-mono text-gray-700">{c.factura}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-extrabold ${c.evalCartera.badgeClass}`}
                        >
                          {c.evalCartera.label}
                        </span>
                        <div className="text-[10px] text-gray-500 mt-0.5">
                          Vence: {c.fechaVencimiento || c.vencimiento}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="font-extrabold text-gray-900">{formatL2(c.monto)}</div>
                        {c.montoOriginal && Number(c.montoOriginal) > Number(c.monto) && (
                          <div className="text-[10px] text-gray-400">
                            Orig: {formatL2(c.montoOriginal)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          {c.estado === 'Pagado' ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                              Pagado
                            </span>
                          ) : (
                            <>
                              <a
                                href={`https://wa.me/${phoneDigits}?text=${waText}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-[11px] flex items-center gap-1"
                                title="Recordatorio por WhatsApp"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Cobrar
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  setAbonoModal({
                                    cxc: c,
                                    montoAbono: String(c.monto),
                                    referencia: '',
                                  })
                                }
                                className="px-2 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-[11px] flex items-center gap-0.5"
                                title="Registrar abono parcial"
                              >
                                <DollarSign className="w-3 h-3" />
                                Abono
                              </button>
                              <button
                                type="button"
                                onClick={() => requestMarkFullPaid(c)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-[11px]"
                              >
                                Pagado
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => requestDeleteCxc(c)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                            title="Eliminar cuenta"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}

      {/* Partial Payment (Abono) Modal */}
      {abonoModal && (
        <div
          onClick={() => setAbonoModal(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Registrar abono — {abonoModal.cxc.cliente}
              </h3>
              <button onClick={() => setAbonoModal(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs flex justify-between">
              <span className="text-gray-600">Saldo pendiente actual ({abonoModal.cxc.factura}):</span>
              <strong className="text-[#8B261D]">{formatL2(abonoModal.cxc.monto)}</strong>
            </div>
            <form onSubmit={requestConfirmAbono} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Monto del abono (L) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  max={abonoModal.cxc.monto}
                  value={abonoModal.montoAbono}
                  onChange={(e) => setAbonoModal({ ...abonoModal, montoAbono: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-extrabold text-sm"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Referencia / Comprobante (opcional)
                </label>
                <input
                  type="text"
                  value={abonoModal.referencia}
                  onChange={(e) => setAbonoModal({ ...abonoModal, referencia: e.target.value })}
                  placeholder="Ej. Transferencia BAC #44120 o Efectivo"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAbonoModal(null)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold"
                >
                  Continuar y confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Receivable Modal */}
      {newCxcOpen && (
        <div
          onClick={() => setNewCxcOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Registrar cuenta por cobrar manual
              </h3>
              <button onClick={() => setNewCxcOpen(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateManualCxc} className="space-y-2.5 text-xs">
              {(clientes || []).length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const f = (clientes || []).find((c) => c.id === e.target.value);
                    if (f) {
                      setNewCxc((prev) => ({
                        ...prev,
                        cliente: f.nombre,
                        canal: f.canal || prev.canal,
                        telefono: f.telefono || '',
                        plazo: f.plazoCredito || prev.plazo,
                      }));
                    }
                    e.target.value = '';
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                >
                  <option value="">-- Cargar desde clientes registrados (opcional) --</option>
                  {(clientes || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.canal})
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={newCxc.cliente}
                onChange={(e) => setNewCxc({ ...newCxc, cliente: e.target.value })}
                placeholder="Nombre del cliente / empresa *"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newCxc.canal}
                  onChange={(e) => setNewCxc({ ...newCxc, canal: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  {CANALES.map((cn) => (
                    <option key={cn} value={cn}>
                      {cn}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={newCxc.telefono}
                  onChange={(e) => setNewCxc({ ...newCxc, telefono: e.target.value })}
                  placeholder="Teléfono / WhatsApp"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newCxc.factura}
                  onChange={(e) => setNewCxc({ ...newCxc, factura: e.target.value })}
                  placeholder="N° de factura (Ej. FAC-0490)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={newCxc.monto}
                  onChange={(e) => setNewCxc({ ...newCxc, monto: e.target.value })}
                  placeholder="Monto pendiente (L) *"
                  className="px-3 py-2 rounded-xl border border-stone-300 font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newCxc.plazo}
                  onChange={(e) => setNewCxc({ ...newCxc, plazo: e.target.value })}
                  placeholder="Plazo (Ej. 1 semana)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="date"
                  value={newCxc.fechaVencimiento}
                  onChange={(e) => setNewCxc({ ...newCxc, fechaVencimiento: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewCxcOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white font-bold"
                >
                  Guardar cuenta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        detail={confirmState?.detail}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
