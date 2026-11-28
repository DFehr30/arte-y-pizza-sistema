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
} from 'lucide-react';
import { CANALES, formatL2 } from '../data/initialData';

export function ClientesView({ clientes, onAgregarCliente, showToast }) {
  const [filtroCanal, setFiltroCanal] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    canal: 'Empresa',
    contacto: '',
    telefono: '',
    direccion: '',
    rtn: '',
    plazoCredito: 'Contado',
    notas: '',
  });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && showAdd) setShowAdd(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAdd]);

  const filtros = [
    'Todos',
    'Particular',
    'Centro educativo contado',
    'Centro educativo crédito',
    'Empresa',
    'Mayorista',
    'Evento en vivo',
  ];

  const filtered = useMemo(() => {
    return (clientes || []).filter((c) => {
      if (filtroCanal !== 'Todos' && c.canal !== filtroCanal) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase();
        return (
          (c.nombre || '').toLowerCase().includes(q) ||
          (c.contacto || '').toLowerCase().includes(q) ||
          (c.canal || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [clientes, filtroCanal, busqueda]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) {
      showToast('Escribe el nombre del cliente o empresa', 'warning');
      return;
    }
    onAgregarCliente({
      ...form,
      id: `cli_${Date.now()}`,
      nombre: form.nombre.trim(),
    });
    setShowAdd(false);
    setForm({
      nombre: '',
      canal: 'Empresa',
      contacto: '',
      telefono: '',
      direccion: '',
      rtn: '',
      plazoCredito: 'Contado',
      notas: '',
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1B4332]" />
            Directorio de clientes, empresas y convenios ({clientes.length})
          </h2>
          <p className="text-xs text-gray-500">
            Cárgalos en un clic desde Caja con su RTN, dirección y condiciones de pago.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5"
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
            placeholder="Buscar cliente o empresa..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-stone-300 bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2 text-xs"
          >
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
              <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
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
        ))}
      </div>

      {showAdd && (
        <div
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Registrar cliente o empresa
              </h3>
              <button onClick={() => setShowAdd(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-2.5 text-xs">
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                placeholder="Nombre de la empresa, centro o cliente *"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.canal}
                  onChange={(e) => setForm({ ...form, canal: e.target.value })}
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
                  value={form.plazoCredito}
                  onChange={(e) => setForm({ ...form, plazoCredito: e.target.value })}
                  placeholder="Plazo (Ej. Contado / 1 semana)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={form.contacto}
                  onChange={(e) => setForm({ ...form, contacto: e.target.value })}
                  placeholder="Persona de contacto"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  placeholder="Teléfono"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <input
                type="text"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                placeholder="Dirección de entrega"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <input
                type="text"
                value={form.rtn}
                onChange={(e) => setForm({ ...form, rtn: e.target.value })}
                placeholder="RTN (opcional)"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <input
                type="text"
                value={form.notas}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
                placeholder="Notas especiales (horario, empaque, etc.)"
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] text-white font-bold"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function InventarioView({ inventario, onEntradaInsumo, onSalidaInsumo }) {
  const [entradaItem, setEntradaItem] = useState(null);
  const [cantidad, setCantidad] = useState('5');
  const [buenEstado, setBuenEstado] = useState('si'); // 'si' | 'no'
  const [motivoRechazo, setMotivoRechazo] = useState('Empaque roto o producto próximo a vencer');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && entradaItem) setEntradaItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entradaItem]);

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

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
            <Package className="w-5 h-5 text-[#1B4332]" />
            Inventario, inspección de insumos y proveedor alterno (Plan B)
          </h2>
          <p className="text-xs text-gray-500">
            Inspecciona cada entrada antes de sumar a bodega y consulta el proveedor alterno si falla el principal.
          </p>
        </div>
        {bajos.length > 0 && (
          <span className="px-3 py-1.5 rounded-full bg-red-100 text-red-800 text-xs font-extrabold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            {bajos.length} insumo(s) bajo mínimo
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {(inventario || []).map((item) => {
          const low = Number(item.stock) <= Number(item.minimo);
          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-4 space-y-3 ${
                low ? 'border-red-300 bg-red-50/20' : 'border-stone-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    {item.area}
                  </span>
                  <h3 className="font-extrabold text-sm text-gray-900 mt-1">{item.nombre}</h3>
                  <div className="text-xs text-gray-500">Unidad: {item.unidad}</div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-xl font-black ${
                      low ? 'text-red-700' : 'text-[#1B4332]'
                    }`}
                  >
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

              <div className="flex gap-2">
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
                  className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold"
                >
                  - Uso (-1)
                </button>
              </div>
            </div>
          );
        })}
      </div>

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
    </div>
  );
}

export function CobrosView({ cobranza, onMarcarPagado }) {
  const totalPendiente = useMemo(
    () =>
      (cobranza || [])
        .filter((c) => c.estado !== 'Pagado')
        .reduce((acc, c) => acc + Number(c.monto || 0), 0),
    [cobranza]
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#1B4332]" />
            Cobros, créditos y liquidaciones
          </h2>
          <p className="text-xs text-gray-500">
            Centros educativos a crédito (1 semana), mayoristas (2–6 semanas) y PedidosYa (2 semanas).
          </p>
        </div>
        <div className="text-right">
          <span className="text-[11px] text-gray-500 block">Saldo pendiente por cobrar</span>
          <span className="text-lg font-black text-[#8B261D]">{formatL2(totalPendiente)}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-stone-50 border-b border-stone-200 text-gray-600">
              <tr>
                <th className="py-3 px-4">Cliente / Cuenta</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4">Documento</th>
                <th className="py-3 px-4">Plazo / Vence</th>
                <th className="py-3 px-4 text-right">Monto</th>
                <th className="py-3 px-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {(cobranza || []).map((c) => (
                <tr key={c.id} className="hover:bg-stone-50/70">
                  <td className="py-3 px-4 font-bold text-gray-900">{c.cliente}</td>
                  <td className="py-3 px-4 text-gray-600">{c.canal}</td>
                  <td className="py-3 px-4 font-mono text-gray-700">{c.factura}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {c.plazo} · <span className="font-semibold">{c.vencimiento}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-gray-900">
                    {formatL2(c.monto)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {c.estado === 'Pagado' ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                        Pagado
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMarcarPagado(c.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white font-bold text-[11px]"
                      >
                        Registrar pago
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
  );
}
