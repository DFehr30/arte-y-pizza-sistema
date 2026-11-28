import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  AlertTriangle,
  Sparkles,
  Clock,
  CheckCircle2,
  MapPin,
  X,
  PartyPopper,
  Truck,
  Building2,
} from 'lucide-react';
import {
  CAPACIDAD_DIARIA_PIZZAS,
  calcularUnidadesOrden,
  formatL2,
} from '../data/initialData';

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];
const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function toIsoDate(year, monthIdx, day) {
  const m = String(monthIdx + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export default function AgendaView({
  ordenesInternas,
  clientes,
  onCrearProgramado,
  onToggleAnticipoEvento,
  showToast,
}) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const nowDate = new Date();
  const [viewYear, setViewYear] = useState(nowDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(nowDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(null); // null = ver todos los próximos
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    canal: 'Evento en vivo',
    cliente: '',
    telefono: '',
    direccion: '',
    fechaProgramada: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    horaProgramada: '17:00',
    especialidad: 'Pepperoni y Margarita (Surtido)',
    tamano: '10"',
    cantidad: 35,
    precioUnit: 225,
    eventoTematica: '',
    eventoAnticipoPagado: false,
    notas: '',
  });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && showAddModal) setShowAddModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  // All valid scheduled orders (excluding cancelled)
  const programados = useMemo(() => {
    return (ordenesInternas || [])
      .filter((o) => o.estado !== 'cancelado' && o.esProgramado && o.fechaProgramada)
      .sort((a, b) => (a.fechaProgramada || '').localeCompare(b.fechaProgramada || ''));
  }, [ordenesInternas]);

  // Group scheduled units & orders by ISO date
  const porFecha = useMemo(() => {
    const map = {};
    programados.forEach((ord) => {
      const key = ord.fechaProgramada;
      if (!map[key]) map[key] = { orders: [], unidades: 0, tieneEvento: false };
      map[key].orders.push(ord);
      map[key].unidades += calcularUnidadesOrden(ord.items);
      if ((ord.canal || '').toLowerCase().includes('evento')) {
        map[key].tieneEvento = true;
      }
    });
    return map;
  }, [programados]);

  // Calendar grid cells for current viewMonth
  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const diasSaturados = useMemo(
    () =>
      Object.entries(porFecha).filter(([, info]) => info.unidades >= CAPACIDAD_DIARIA_PIZZAS),
    [porFecha]
  );

  const visibleOrders = useMemo(() => {
    if (!selectedDate) return programados;
    return porFecha[selectedDate]?.orders || [];
  }, [selectedDate, programados, porFecha]);

  const selectedUnits = selectedDate ? porFecha[selectedDate]?.unidades || 0 : 0;

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectClient = (cliId) => {
    const found = (clientes || []).find((c) => c.id === cliId);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      cliente: found.nombre,
      telefono: found.telefono || '',
      direccion: found.direccion || '',
      canal: found.canal || prev.canal,
    }));
  };

  const handleSubmitNew = (e) => {
    e.preventDefault();
    if (!form.cliente.trim() || !form.fechaProgramada) {
      showToast('Completa el cliente y la fecha programada', 'warning');
      return;
    }
    const qty = Math.max(1, Number(form.cantidad || 1));
    const unitPrice = Math.max(1, Number(form.precioUnit || 200));
    const subtotal = qty * unitPrice;
    const isv = +(subtotal * 0.15).toFixed(2);
    const total = +(subtotal + isv).toFixed(2);
    const esEvento = form.canal === 'Evento en vivo';

    const metodoPago = esEvento
      ? 'Anticipo 50% + Saldo'
      : form.canal === 'Mayorista'
      ? 'Crédito (2-6 semanas)'
      : form.canal === 'Centro educativo crédito'
      ? 'Crédito (1 semana)'
      : 'Transferencia bancaria';

    onCrearProgramado({
      canal: form.canal,
      modalidadEntrega: 'domicilio',
      esProgramado: true,
      fechaProgramada: form.fechaProgramada,
      horaProgramada: form.horaProgramada || '10:00',
      eventoTematica: esEvento ? form.eventoTematica.trim() : '',
      eventoAnticipoPagado: esEvento ? Boolean(form.eventoAnticipoPagado) : false,
      eventoAnticipoMonto: esEvento ? +(total * 0.5).toFixed(2) : 0,
      cliente: form.cliente.trim(),
      telefono: form.telefono.trim(),
      direccion: form.direccion.trim() || 'Por confirmar dirección',
      rtn: '',
      metodoPago,
      referenciaPago: esEvento && form.eventoAnticipoPagado ? 'Anticipo 50% recibido' : '',
      pagoVerificado: true,
      notas: [
        esEvento && form.eventoTematica.trim() ? `Temática: ${form.eventoTematica.trim()}` : '',
        form.notas.trim(),
      ]
        .filter(Boolean)
        .join(' · '),
      items: [
        {
          nombre: form.especialidad.trim() || 'Surtido Arte y Pizza',
          tamano: form.tamano,
          cantidad: qty,
          precio: unitPrice,
        },
      ],
      subtotal,
      isv,
      total,
    });

    setShowAddModal(false);
    setSelectedDate(form.fechaProgramada);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[10px] font-extrabold">
              PC-02 · CAPACIDAD Y EVENTOS
            </span>
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#1B4332]" />
              Agenda de producción, lotes B2B y eventos en vivo
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Evita sobreventas revisando cuántas pizzas/cajas están comprometidas cada día (capacidad de referencia: {CAPACIDAD_DIARIA_PIZZAS} unidades/día).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {diasSaturados.length > 0 && (
            <span className="px-3 py-1.5 rounded-full bg-red-100 text-red-800 text-xs font-extrabold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              {diasSaturados.length} día(s) al límite ({CAPACIDAD_DIARIA_PIZZAS}+ u.)
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Agendar evento / pedido programado
          </button>
        </div>
      </div>

      {/* Main Layout: Calendar left (7 cols) + Day Detail / Upcoming right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Monthly Calendar */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-gray-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="font-extrabold text-gray-900 text-sm min-w-[140px] text-center">
                {MESES[viewMonth]} {viewYear}
              </h3>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-gray-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const n = new Date();
                  setViewYear(n.getFullYear());
                  setViewMonth(n.getMonth());
                  setSelectedDate(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold"
              >
                Ver todos ({programados.length})
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-gray-500">
            {DIAS_SEMANA.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-16 rounded-xl bg-stone-50/40" />;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const info = porFecha[iso];
              const isToday = iso === todayIso;
              const isSelected = selectedDate === iso;
              const unidades = info?.unidades || 0;
              const saturado = unidades >= CAPACIDAD_DIARIA_PIZZAS;
              const cargaMedia = unidades >= 120 && !saturado;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(isSelected ? null : iso)}
                  className={`h-16 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                    isSelected
                      ? 'border-[#1B4332] bg-emerald-50 ring-2 ring-[#1B4332]/20'
                      : saturado
                      ? 'border-red-300 bg-red-50/60 hover:bg-red-50'
                      : info
                      ? 'border-indigo-200 bg-indigo-50/30 hover:bg-indigo-50/60'
                      : 'border-stone-200 bg-white hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-extrabold ${
                        isToday
                          ? 'px-1.5 py-0.5 rounded-md bg-[#8B261D] text-white'
                          : 'text-gray-800'
                      }`}
                    >
                      {day}
                    </span>
                    {info?.tieneEvento && (
                      <PartyPopper className="w-3 h-3 text-purple-700 shrink-0" title="Evento en vivo" />
                    )}
                  </div>

                  {info ? (
                    <div
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md truncate ${
                        saturado
                          ? 'bg-red-600 text-white'
                          : cargaMedia
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-[#1B4332] text-white'
                      }`}
                    >
                      {unidades} u.
                    </div>
                  ) : (
                    <span className="text-[10px] text-gray-300">—</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center gap-4 text-[11px] text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1B4332]" /> Carga normal (&lt;120 u.)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Carga alta (120–199 u.)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> Capacidad al límite (≥{CAPACIDAD_DIARIA_PIZZAS} u.)
            </span>
            <span className="flex items-center gap-1.5">
              <PartyPopper className="w-3.5 h-3.5 text-purple-700" /> Evento en vivo
            </span>
          </div>
        </div>

        {/* Right Panel: Selected Date or All Upcoming */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
            <div>
              <h3 className="font-extrabold text-gray-900 text-sm">
                {selectedDate
                  ? `Compromisos del ${selectedDate}`
                  : `Próximos pedidos y eventos (${visibleOrders.length})`}
              </h3>
              <p className="text-[11px] text-gray-500">
                {selectedDate
                  ? 'Capacidad reservada para esta fecha'
                  : 'Toca un día en el calendario para filtrar'}
              </p>
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-xs font-bold text-[#1B4332] hover:underline"
              >
                Ver todos
              </button>
            )}
          </div>

          {/* Capacity progress bar when a specific date is chosen */}
          {selectedDate && (
            <div
              className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                selectedUnits >= CAPACIDAD_DIARIA_PIZZAS
                  ? 'bg-red-50 border-red-300 text-red-900'
                  : 'bg-stone-50 border-stone-200 text-gray-800'
              }`}
            >
              <div className="flex justify-between font-extrabold">
                <span>Carga del día: {selectedUnits} / {CAPACIDAD_DIARIA_PIZZAS} unidades</span>
                <span>{Math.min(100, Math.round((selectedUnits / CAPACIDAD_DIARIA_PIZZAS) * 100))}%</span>
              </div>
              <div className="h-2.5 w-full bg-white rounded-full overflow-hidden border border-stone-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    selectedUnits >= CAPACIDAD_DIARIA_PIZZAS
                      ? 'bg-red-600'
                      : selectedUnits >= 120
                      ? 'bg-amber-400'
                      : 'bg-[#1B4332]'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.round((selectedUnits / CAPACIDAD_DIARIA_PIZZAS) * 100))}%`,
                  }}
                />
              </div>
              {selectedUnits >= CAPACIDAD_DIARIA_PIZZAS && (
                <div className="text-[11px] font-bold flex items-center gap-1 text-red-800">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Alerta de sobreventa: coordinar con Gerencia antes de aceptar más lotes hoy.
                </div>
              )}
            </div>
          )}

          {/* Orders List */}
          {visibleOrders.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-stone-50 border border-stone-200 text-xs text-gray-500">
              No hay pedidos programados ni eventos para esta fecha.
            </div>
          ) : (
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {visibleOrders.map((ord) => {
                const esEvento = (ord.canal || '').toLowerCase().includes('evento');
                const esMayorista = (ord.canal || '').toLowerCase().includes('mayorista');
                const unidades = calcularUnidadesOrden(ord.items);
                const anticipoMonto = ord.eventoAnticipoMonto || +(Number(ord.total || 0) * 0.5).toFixed(2);
                const saldoEvento = +(Number(ord.total || 0) - (ord.eventoAnticipoPagado ? anticipoMonto : 0)).toFixed(2);

                return (
                  <div
                    key={ord.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                      esEvento
                        ? 'border-purple-200 bg-purple-50/30'
                        : esMayorista
                        ? 'border-amber-200 bg-amber-50/30'
                        : 'border-stone-200 bg-stone-50/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-extrabold text-gray-900">
                            Orden #{ord.numero}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              esEvento
                                ? 'bg-purple-700 text-white'
                                : esMayorista
                                ? 'bg-amber-700 text-white'
                                : 'bg-[#1B4332] text-white'
                            }`}
                          >
                            {ord.canal}
                          </span>
                        </div>
                        <div className="font-bold text-gray-800 mt-1">{ord.cliente}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-black text-sm text-[#1B4332] block">
                          {unidades} u.
                        </span>
                        <span className="text-[11px] font-bold text-gray-600">
                          {formatL2(ord.total)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-600">
                      <span className="flex items-center gap-1 font-bold text-indigo-800">
                        <Clock className="w-3.5 h-3.5" />
                        {ord.fechaProgramada} · {ord.horaProgramada || 'Por confirmar'}
                      </span>
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        {ord.direccion}
                      </span>
                    </div>

                    {/* Event specific card (Show Cooking + 50% Deposit Control) */}
                    {esEvento && (
                      <div className="p-2.5 rounded-lg bg-white border border-purple-200 space-y-1.5">
                        {ord.eventoTematica && (
                          <div className="text-[11px] font-bold text-purple-900 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                            Temática / Colores: {ord.eventoTematica}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span>
                            Anticipo 50%: <strong>{formatL2(anticipoMonto)}</strong> · Saldo:{' '}
                            <strong className="text-[#8B261D]">{formatL2(saldoEvento)}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleAnticipoEvento(ord.id)}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1 transition ${
                              ord.eventoAnticipoPagado
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {ord.eventoAnticipoPagado ? 'Anticipo 50% pagado' : 'Marcar anticipo 50%'}
                          </button>
                        </div>
                      </div>
                    )}

                    {ord.notas && (
                      <div className="text-[11px] text-gray-600 italic">{ord.notas}</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Schedule New Event / Batch Modal */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-2xl p-5 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Agendar evento en vivo o pedido programado
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNew} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-600 mb-1">
                  Cargar cliente frecuente (opcional)
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleSelectClient(e.target.value);
                    e.target.value = '';
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-stone-50"
                >
                  <option value="">-- Seleccionar cliente registrado --</option>
                  {(clientes || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.canal})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tipo / Canal</label>
                  <select
                    value={form.canal}
                    onChange={(e) => setForm({ ...form, canal: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold"
                  >
                    <option value="Evento en vivo">Evento en vivo (Show Cooking)</option>
                    <option value="Centro educativo crédito">Centro educativo crédito</option>
                    <option value="Centro educativo contado">Centro educativo contado</option>
                    <option value="Empresa">Empresa (Corporativo)</option>
                    <option value="Mayorista">Mayorista B2B (Lote congelado)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Cliente / Institución *</label>
                  <input
                    type="text"
                    value={form.cliente}
                    onChange={(e) => setForm({ ...form, cliente: e.target.value })}
                    placeholder="Nombre del cliente o evento"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Fecha programada *</label>
                  <input
                    type="date"
                    value={form.fechaProgramada}
                    onChange={(e) => setForm({ ...form, fechaProgramada: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Hora de entrega / show</label>
                  <input
                    type="time"
                    value={form.horaProgramada}
                    onChange={(e) => setForm({ ...form, horaProgramada: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  placeholder="Teléfono / WhatsApp"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="text"
                  value={form.direccion}
                  onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  placeholder="Lugar / Dirección de entrega"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 bg-stone-50 p-3 rounded-xl border border-stone-200">
                <div className="col-span-3">
                  <label className="block font-bold text-gray-700 mb-1">Producto / Surtido</label>
                  <input
                    type="text"
                    value={form.especialidad}
                    onChange={(e) => setForm({ ...form, especialidad: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tamaño</label>
                  <select
                    value={form.tamano}
                    onChange={(e) => setForm({ ...form, tamano: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white"
                  >
                    <option value='8"'>8"</option>
                    <option value='10"'>10"</option>
                    <option value='12"'>12"</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    value={form.cantidad}
                    onChange={(e) => setForm({ ...form, cantidad: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Precio u. (L)</label>
                  <input
                    type="number"
                    min="1"
                    value={form.precioUnit}
                    onChange={(e) => setForm({ ...form, precioUnit: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg border border-stone-300 bg-white font-bold"
                  />
                </div>
              </div>

              {form.canal === 'Evento en vivo' && (
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-2">
                  <label className="block font-bold text-purple-900">
                    Temática / colores del menú impreso (Show Cooking)
                  </label>
                  <input
                    type="text"
                    value={form.eventoTematica}
                    onChange={(e) => setForm({ ...form, eventoTematica: e.target.value })}
                    placeholder="Ej. Boda Vintage — Blanco y Dorado"
                    className="w-full px-3 py-1.5 rounded-lg border border-purple-300 bg-white"
                  />
                  <label className="flex items-center gap-2 font-bold text-purple-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.eventoAnticipoPagado}
                      onChange={(e) =>
                        setForm({ ...form, eventoAnticipoPagado: e.target.checked })
                      }
                    />
                    Anticipo del 50 % ya recibido y verificado
                  </label>
                </div>
              )}

              <input
                type="text"
                value={form.notas}
                onChange={(e) => setForm({ ...form, notas: e.target.value })}
                placeholder="Notas operativas adicionales..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold"
                >
                  Guardar en Agenda y Cocina
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
