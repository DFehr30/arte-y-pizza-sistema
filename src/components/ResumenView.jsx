import React, { useMemo } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  ChefHat,
  Truck,
  AlertTriangle,
  Star,
  Download,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { formatL2 } from '../data/initialData';

export default function ResumenView({
  ordenesInternas,
  pedidosOnline,
  fallas,
  encuestas,
  inventario,
  cobranza,
  onNavigateTab,
  showToast,
}) {
  const stats = useMemo(() => {
    const validas = (ordenesInternas || []).filter((o) => o.estado !== 'cancelado');
    const canceladasInternas = (ordenesInternas || []).filter((o) => o.estado === 'cancelado');
    const canceladasOnline = (pedidosOnline || []).filter((o) => o.estado === 'cancelado');
    const pendientesOnline = (pedidosOnline || []).filter((o) =>
      ['por_revisar', 'correccion'].includes(o.estado)
    );
    const enCocina = validas.filter((o) => o.estado === 'en_cocina').length;
    const listosOEnCamino = validas.filter((o) => ['listo', 'en_camino'].includes(o.estado)).length;
    const entregados = validas.filter((o) => o.estado === 'entregado').length;
    const ventasHoy = validas.reduce((acc, o) => acc + Number(o.total || 0), 0);

    // Indicator vs Counter-indicator (orders without issues/cancellations vs with issues/cancellations)
    const totalEval = Math.max(1, validas.length + canceladasOnline.length + canceladasInternas.length);
    const incidenciasCount = (fallas || []).length + canceladasOnline.length + canceladasInternas.length;
    const conformesCount = Math.max(0, totalEval - incidenciasCount);
    const pctIndicador = Math.round((conformesCount / totalEval) * 100);
    const pctContra = 100 - pctIndicador;

    // Satisfaction from surveys (1-5 stars)
    const listaEnc = encuestas || [];
    const satisfechos = listaEnc.filter((e) => Number(e.estrellas) >= 4).length;
    const insatisfechos = listaEnc.filter((e) => Number(e.estrellas) <= 3).length;
    const promedioEstrellas = listaEnc.length
      ? (listaEnc.reduce((a, e) => a + Number(e.estrellas || 0), 0) / listaEnc.length).toFixed(1)
      : '—';

    // Top causes of failures
    const causasMap = {};
    (fallas || []).forEach((f) => {
      causasMap[f.causa] = (causasMap[f.causa] || 0) + 1;
    });
    const causasOrdenadas = Object.entries(causasMap).sort((a, b) => b[1] - a[1]);

    const bajoStock = (inventario || []).filter((i) => Number(i.stock) <= Number(i.minimo)).length;
    const porCobrar = (cobranza || [])
      .filter((c) => c.estado !== 'Pagado')
      .reduce((acc, c) => acc + Number(c.monto || 0), 0);

    return {
      ventasHoy,
      totalOrdenes: validas.length,
      pendientesOnline: pendientesOnline.length,
      enCocina,
      listosOEnCamino,
      entregados,
      canceladasTodas: [...canceladasInternas, ...canceladasOnline],
      conformesCount,
      incidenciasCount,
      pctIndicador,
      pctContra,
      satisfechos,
      insatisfechos,
      promedioEstrellas,
      causasOrdenadas,
      bajoStock,
      porCobrar,
    };
  }, [ordenesInternas, pedidosOnline, fallas, encuestas, inventario, cobranza]);

  const handleExportExcel = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [];

    rows.push(['REPORTE DIARIO OPERATIVO — ARTE Y PIZZA']);
    rows.push(['Fecha de exportación', new Date().toLocaleString('es-HN')]);
    rows.push(['Ventas del día (L)', stats.ventasHoy.toFixed(2)]);
    rows.push(['Indicador conformes (%)', `${stats.pctIndicador}%`, 'Contra-indicador incidencias (%)', `${stats.pctContra}%`]);
    rows.push(['Satisfacción promedio (1-5)', stats.promedioEstrellas, 'Satisfechos (4-5*)', stats.satisfechos, 'Insatisfechos (1-3*)', stats.insatisfechos]);
    rows.push([]);

    rows.push(['--- PEDIDOS DEL DÍA ---']);
    rows.push(['Orden', 'Fecha', 'Hora', 'Cliente', 'Canal', 'Modalidad', 'Estado', 'Pago', 'Referencia', 'Recibió', 'Total (L)', 'Motivo cancelación']);
    (ordenesInternas || []).forEach((o) => {
      rows.push([
        `#${o.numero || o.id}`,
        o.fecha || '',
        o.hora || '',
        o.cliente,
        o.canal,
        o.modalidadEntrega === 'recoger' ? 'Recoger en local' : o.esProgramado ? `Programado (${o.fechaProgramada})` : 'Domicilio',
        o.estado,
        o.metodoPago,
        o.referenciaPago || '',
        o.recibioPor || '',
        Number(o.total || 0).toFixed(2),
        o.motivoCancelacion || '',
      ]);
    });

    const canceladasOnline = (pedidosOnline || []).filter((o) => o.estado === 'cancelado');
    canceladasOnline.forEach((o) => {
      rows.push([
        o.id,
        o.fecha || '',
        o.hora || '',
        o.cliente,
        o.canal,
        o.modalidadEntrega === 'recoger' ? 'Recoger en local' : 'Domicilio',
        'cancelado (online)',
        o.metodoPago,
        o.referenciaPago || '',
        '',
        Number(o.total || 0).toFixed(2),
        o.motivoCancelacion || 'Cancelado en revisión',
      ]);
    });

    rows.push([]);
    rows.push(['--- FALLAS E INCIDENCIAS REGISTRADAS ---']);
    rows.push(['Fecha', 'Hora', 'Orden', 'Causa', 'Detalle', 'Puesto']);
    (fallas || []).forEach((f) => {
      rows.push([f.fecha, f.hora, f.orden, f.causa, f.detalle, f.puesto]);
    });

    rows.push([]);
    rows.push(['--- ENCUESTAS DE SATISFACCIÓN POSVENTA (1-5 ESTRELLAS) ---']);
    rows.push(['Pedido', 'Cliente', 'Estrellas', 'Clasificación', 'Comentario', 'Fecha']);
    (encuestas || []).forEach((e) => {
      rows.push([
        e.orderId || '',
        e.cliente || '',
        e.estrellas,
        Number(e.estrellas) >= 4 ? 'Satisfecho' : 'Insatisfecho',
        e.comentario || '',
        e.fecha || '',
      ]);
    });

    const csvContent = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_Diario_Arte_y_Pizza_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Reporte del día descargado (abre directo en Excel)');
  };

  return (
    <div className="space-y-5">
      {/* Header + Export */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base">
            Resumen operativo y calidad — Arte y Pizza
          </h2>
          <p className="text-xs text-gray-500">
            Haz clic en cualquier tarjeta para ir directo a esa área. Datos sincronizados en vivo.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold flex items-center gap-2 shadow-xs"
        >
          <Download className="w-4 h-4" />
          Descargar reporte del día (Excel)
        </button>
      </div>

      {/* Clickable KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigateTab('caja')}
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-[#1B4332] p-4 transition shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
            <span>Ventas del día</span>
            <TrendingUp className="w-4 h-4 text-[#1B4332]" />
          </div>
          <div className="text-xl font-black text-gray-900 mt-1.5">
            {formatL2(stats.ventasHoy)}
          </div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1">
            {stats.totalOrdenes} órdenes válidas · {stats.pendientesOnline} por revisar →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('cocina')}
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-[#8B261D] p-4 transition shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
            <span>En cocina ahora</span>
            <ChefHat className="w-4 h-4 text-[#8B261D]" />
          </div>
          <div className="text-xl font-black text-gray-900 mt-1.5">{stats.enCocina}</div>
          <div className="text-[11px] text-gray-500 font-semibold mt-1">
            Ir a pantalla de cocina →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('despacho')}
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-blue-600 p-4 transition shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
            <span>Listos / en ruta</span>
            <Truck className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-xl font-black text-gray-900 mt-1.5">{stats.listosOEnCamino}</div>
          <div className="text-[11px] text-gray-500 font-semibold mt-1">
            Entregados hoy: {stats.entregados} →
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('inventario')}
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-amber-600 p-4 transition shadow-xs"
        >
          <div className="flex items-center justify-between text-xs text-gray-500 font-semibold">
            <span>Alertas e inventario</span>
            <ShoppingBag className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-black text-gray-900 mt-1.5">{stats.bajoStock}</div>
          <div className="text-[11px] text-amber-700 font-bold mt-1">
            Por cobrar: {formatL2(stats.porCobrar)} →
          </div>
        </button>
      </div>

      {/* Indicator vs Counter-Indicator & Satisfaction */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Indicador vs Contra-indicador */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900 text-sm">
              Indicador vs. Contra-indicador (Calidad operativa)
            </h3>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
              Meta ≥ 90%
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Indicador: Pedidos sin fallas ni cancelaciones
                </span>
                <span>{stats.pctIndicador}%</span>
              </div>
              <div className="h-3.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1B4332] rounded-full transition-all"
                  style={{ width: `${stats.pctIndicador}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="text-red-700 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" />
                  Contra-indicador: Fallas / cancelaciones registradas
                </span>
                <span>{stats.pctContra}%</span>
              </div>
              <div className="h-3.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8B261D] rounded-full transition-all"
                  style={{ width: `${stats.pctContra}%` }}
                />
              </div>
            </div>
          </div>

          {/* Causes of failures */}
          <div className="pt-3 border-t border-stone-100 space-y-2">
            <h4 className="font-bold text-xs text-gray-700 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Causas de fallas registradas ({(fallas || []).length})
            </h4>
            {stats.causasOrdenadas.length === 0 ? (
              <p className="text-xs text-gray-500">Sin fallas registradas en este turno.</p>
            ) : (
              <div className="space-y-1.5">
                {stats.causasOrdenadas.map(([causa, count]) => (
                  <div
                    key={causa}
                    className="flex items-center justify-between text-xs bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200"
                  >
                    <span className="text-gray-800 font-medium">{causa}</span>
                    <span className="font-extrabold text-[#8B261D]">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Customer Satisfaction (1-5 stars from App 1) */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900 text-sm">
              Satisfacción del cliente (Encuestas posventa)
            </h3>
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-extrabold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {stats.promedioEstrellas} / 5.0
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-2xl font-black text-emerald-800">{stats.satisfechos}</div>
              <div className="text-[11px] font-bold text-emerald-900">
                Clientes satisfechos (4–5 ★)
              </div>
            </div>
            <div className="p-3 rounded-xl bg-red-50 border border-red-200">
              <div className="text-2xl font-black text-red-700">{stats.insatisfechos}</div>
              <div className="text-[11px] font-bold text-red-900">
                Insatisfechos (1–3 ★)
              </div>
            </div>
          </div>

          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {(encuestas || []).length === 0 ? (
              <p className="text-xs text-gray-500">
                Las calificaciones que envíen los clientes al recibir su pedido aparecerán aquí en vivo.
              </p>
            ) : (
              (encuestas || []).map((enc, idx) => (
                <div
                  key={enc.orderId || idx}
                  className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{enc.cliente}</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= Number(enc.estrellas)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {enc.comentario && (
                    <p className="text-gray-600 italic">"{enc.comentario}"</p>
                  )}
                  <div className="text-[10px] text-gray-400">
                    {enc.orderId} · {enc.fecha} {enc.hora}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Cancelled Orders Audit */}
      {stats.canceladasTodas.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2">
          <h3 className="font-extrabold text-gray-900 text-sm">
            Registro de pedidos cancelados y motivos ({stats.canceladasTodas.length})
          </h3>
          <div className="divide-y divide-stone-100 text-xs">
            {stats.canceladasTodas.map((c, i) => (
              <div key={c.id || i} className="py-2 flex flex-wrap justify-between gap-2">
                <div>
                  <strong>{c.id}</strong> — {c.cliente} ({c.canal})
                </div>
                <span className="text-red-700 font-semibold">
                  Motivo: {c.motivoCancelacion || 'Sin especificar'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
