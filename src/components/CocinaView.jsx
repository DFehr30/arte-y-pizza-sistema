import React, { useState, useMemo, useEffect } from 'react';
import {
  ChefHat,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Sparkles,
  Calendar,
  Store,
  X,
  ShieldAlert,
} from 'lucide-react';
import {
  CAUSAS_FALLAS,
  minutosTranscurridos,
  imprimirComandaCocina,
} from '../data/initialData';

export default function CocinaView({
  ordenesInternas,
  limpieza,
  onToggleLimpieza,
  onMarcarListo,
  onReportarFalla,
}) {
  const [subTab, setSubTab] = useState('inmediatos'); // 'inmediatos' | 'programados'
  const [tick, setTick] = useState(0);
  const [limpiezaWarningOrder, setLimpiezaWarningOrder] = useState(null);
  const [fallaModalOrder, setFallaModalOrder] = useState(null);
  const [fallaCausa, setFallaCausa] = useState(CAUSAS_FALLAS[0]);
  const [fallaDetalle, setFallaDetalle] = useState('');

  // Refresh timers every 30s
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (limpiezaWarningOrder) setLimpiezaWarningOrder(null);
        else if (fallaModalOrder) setFallaModalOrder(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [limpiezaWarningOrder, fallaModalOrder]);

  const limpiezaCompleta =
    Boolean(limpieza?.mesas) && Boolean(limpieza?.utensilios) && Boolean(limpieza?.horno);

  const enCocina = useMemo(
    () => (ordenesInternas || []).filter((o) => o.estado === 'en_cocina'),
    [ordenesInternas]
  );

  const inmediatos = useMemo(
    () => enCocina.filter((o) => !o.esProgramado),
    [enCocina]
  );

  const programados = useMemo(
    () => enCocina.filter((o) => Boolean(o.esProgramado)),
    [enCocina]
  );

  const visibleList = subTab === 'inmediatos' ? inmediatos : programados;

  const tryMarcarListo = (orden) => {
    if (!limpiezaCompleta) {
      setLimpiezaWarningOrder(orden);
      return;
    }
    onMarcarListo(orden);
  };

  const confirmLimpiezaYDespachar = () => {
    if (!limpieza?.mesas) onToggleLimpieza('mesas', true);
    if (!limpieza?.utensilios) onToggleLimpieza('utensilios', true);
    if (!limpieza?.horno) onToggleLimpieza('horno', true);
    const target = limpiezaWarningOrder;
    setLimpiezaWarningOrder(null);
    if (target) onMarcarListo(target);
  };

  const submitFalla = (e) => {
    e.preventDefault();
    if (!fallaModalOrder) return;
    onReportarFalla({
      orden: `#${fallaModalOrder.numero}`,
      causa: fallaCausa,
      detalle: fallaDetalle.trim() || `Incidencia reportada en orden #${fallaModalOrder.numero}`,
      puesto: 'Jefe de cocina',
    });
    setFallaDetalle('');
    setFallaModalOrder(null);
  };

  return (
    <div className="space-y-4">
      {/* Cleaning Checklist Bar (NO Masa/Lotes box!) */}
      <div
        className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
          limpiezaCompleta
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-amber-50/80 border-amber-300'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Sparkles
            className={`w-5 h-5 shrink-0 ${
              limpiezaCompleta ? 'text-emerald-700' : 'text-amber-700'
            }`}
          />
          <div>
            <h2 className="font-extrabold text-sm text-gray-900">
              Revisión de limpieza e inocuidad del turno
            </h2>
            <p className="text-xs text-gray-600">
              {limpiezaCompleta
                ? 'Estación verificada y lista para despachar pedidos.'
                : 'Marca las 3 casillas antes de despachar el primer pedido del turno.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          {[
            { key: 'mesas', label: 'Mesas desinfectadas' },
            { key: 'utensilios', label: 'Utensilios limpios' },
            { key: 'horno', label: 'Horno listo' },
          ].map((chk) => (
            <label
              key={chk.key}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer transition ${
                limpieza?.[chk.key]
                  ? 'bg-[#1B4332] text-white border-[#1B4332]'
                  : 'bg-white text-gray-800 border-stone-300 hover:bg-stone-50'
              }`}
            >
              <input
                type="checkbox"
                checked={Boolean(limpieza?.[chk.key])}
                onChange={(e) => onToggleLimpieza(chk.key, e.target.checked)}
                className="accent-white"
              />
              {chk.label}
            </label>
          ))}
        </div>
      </div>

      {/* Sub-tabs: Del momento vs Programados */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('inmediatos')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
              subTab === 'inmediatos'
                ? 'bg-[#8B261D] text-white shadow-sm'
                : 'bg-white text-gray-700 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            Pedidos del momento ({inmediatos.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('programados')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition ${
              subTab === 'programados'
                ? 'bg-indigo-700 text-white shadow-sm'
                : 'bg-white text-gray-700 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Pedidos programados ({programados.length})
          </button>
        </div>

        <div className="text-[11px] text-gray-500 flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> &lt;10 min
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> 10–14 min
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> ≥15 min
          </span>
        </div>
      </div>

      {/* Comandas Grid */}
      {visibleList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center">
          <ChefHat className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <h3 className="font-extrabold text-gray-900 text-sm">
            {subTab === 'inmediatos'
              ? 'No hay pedidos urgentes en cocina ahora mismo'
              : 'No hay pedidos programados pendientes'}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Los pedidos aprobados en Caja aparecen aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-tick={tick}>
          {visibleList.map((orden) => {
            const mins = minutosTranscurridos(orden.creadoEn);
            const isProg = Boolean(orden.esProgramado);
            const barClass = isProg
              ? 'bg-indigo-600'
              : mins >= 15
              ? 'bg-red-600'
              : mins >= 10
              ? 'bg-amber-400'
              : 'bg-emerald-600';

            const timeBadgeClass = isProg
              ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
              : mins >= 15
              ? 'bg-red-100 text-red-800 border-red-200'
              : mins >= 10
              ? 'bg-amber-100 text-amber-900 border-amber-200'
              : 'bg-emerald-100 text-emerald-800 border-emerald-200';

            const esEducativo = (orden.canal || '').toLowerCase().includes('centro educativo');

            return (
              <div
                key={orden.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                {/* Color-coded top bar */}
                <div className={`h-2.5 w-full ${barClass}`} />

                <div className="p-4 space-y-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-lg font-black text-gray-900">
                          Orden #{orden.numero}
                        </span>
                        {orden.esAdicionalDe && (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-extrabold">
                            ADICIONAL A #{orden.esAdicionalDe}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-gray-700 mt-0.5">
                        {orden.cliente}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                          {orden.canal}
                        </span>
                        {orden.modalidadEntrega === 'recoger' && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 flex items-center gap-1">
                            <Store className="w-3 h-3" />
                            Recoger en local
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      className={`px-2.5 py-1 rounded-xl border text-xs font-extrabold flex items-center gap-1 shrink-0 ${timeBadgeClass}`}
                    >
                      {isProg ? (
                        <>
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{orden.fechaProgramada || 'Programado'}</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          <span>{mins} min</span>
                        </>
                      )}
                    </div>
                  </div>

                  {isProg && orden.horaProgramada && (
                    <div className="text-xs font-bold text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg">
                      Hora programada de entrega: {orden.horaProgramada}
                    </div>
                  )}

                  {/* High-readability item list */}
                  <div className="bg-stone-50 rounded-xl p-3 border border-stone-200 space-y-2">
                    {(orden.items || []).map((it, idx) => (
                      <div key={idx} className="flex items-baseline justify-between gap-2">
                        <div className="text-sm text-gray-900 leading-snug">
                          <span className="inline-block min-w-[28px] font-black text-[#8B261D]">
                            {it.cantidad}x
                          </span>
                          <span className="font-extrabold">{it.nombre}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-stone-300 text-xs font-extrabold text-gray-800 shrink-0">
                          {it.tamano}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Notes & packaging alerts */}
                  {(orden.notas || esEducativo) && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 font-semibold">
                      {esEducativo && (
                        <div className="font-extrabold text-[#8B261D] mb-0.5">
                          EMPAQUE INDIVIDUAL PIEZA POR PIEZA
                        </div>
                      )}
                      {orden.notas}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="p-3 bg-stone-50 border-t border-stone-200 space-y-2">
                  <button
                    type="button"
                    onClick={() => tryMarcarListo(orden)}
                    className="w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {orden.modalidadEntrega === 'recoger'
                      ? 'Listo para recoger en local'
                      : 'Marcar listo para despacho'}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => imprimirComandaCocina(orden)}
                      className="py-1.5 px-2.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-gray-800 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Imprimir comanda
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFallaCausa(CAUSAS_FALLAS[0]);
                        setFallaDetalle('');
                        setFallaModalOrder(orden);
                      }}
                      className="py-1.5 px-2.5 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Reportar falla
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cleaning Warning Modal */}
      {limpiezaWarningOrder && (
        <div
          onClick={() => setLimpiezaWarningOrder(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2 text-amber-700">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h3 className="font-extrabold text-gray-900 text-base">
                Revisión de limpieza pendiente
              </h3>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Antes de marcar lista la <strong>Orden #{limpiezaWarningOrder.numero}</strong>,
              confirma que se completó la limpieza del turno (<em>Mesas desinfectadas</em>,{' '}
              <em>Utensilios limpios</em> y <em>Horno listo</em>).
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLimpiezaWarningOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Volver a revisar
              </button>
              <button
                type="button"
                onClick={confirmLimpiezaYDespachar}
                className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold"
              >
                Confirmar las 3 casillas y despachar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {fallaModalOrder && (
        <div
          onClick={() => setFallaModalOrder(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Reportar falla — Orden #{fallaModalOrder.numero}
              </h3>
              <button onClick={() => setFallaModalOrder(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submitFalla} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Causa de la incidencia
                </label>
                <select
                  value={fallaCausa}
                  onChange={(e) => setFallaCausa(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 bg-white"
                >
                  {CAUSAS_FALLAS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Detalle breve / acción tomada
                </label>
                <textarea
                  rows="2"
                  value={fallaDetalle}
                  onChange={(e) => setFallaDetalle(e.target.value)}
                  placeholder="Ej. Se volvió a hornear una pizza mediana antes de empacar."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFallaModalOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                >
                  Registrar falla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
