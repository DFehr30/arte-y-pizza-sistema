import React, { useMemo, useState, useEffect } from 'react';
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
  Clock,
  Gift,
  Plus,
  X,
  Award,
} from 'lucide-react';
import { formatL2, OPCIONES_REGALIA } from '../data/initialData';

export default function ResumenView({
  ordenesInternas,
  pedidosOnline,
  fallas,
  encuestas,
  reclamos,
  inventario,
  cobranza,
  onNavigateTab,
  onActualizarReclamo,
  onCrearReclamoManual,
  showToast,
}) {
  const [editReclamo, setEditReclamo] = useState(null);
  const [newReclamoOpen, setNewReclamoOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    cliente: '',
    orderId: '',
    estrellas: 2,
    comentario: '',
    regalia: OPCIONES_REGALIA[0],
  });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (editReclamo) setEditReclamo(null);
        else if (newReclamoOpen) setNewReclamoOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editReclamo, newReclamoOpen]);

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

    // BPM Real cycle times
    const conTiempoCocina = validas.filter((o) => Number(o.tiempoCocinaMin) > 0);
    const promCocina = conTiempoCocina.length
      ? Math.round(
          conTiempoCocina.reduce((a, o) => a + Number(o.tiempoCocinaMin), 0) /
            conTiempoCocina.length
        )
      : null;

    const conTiempoEntrega = validas.filter((o) => Number(o.tiempoEntregaMin) > 0);
    const promEntrega = conTiempoEntrega.length
      ? Math.round(
          conTiempoEntrega.reduce((a, o) => a + Number(o.tiempoEntregaMin), 0) /
            conTiempoEntrega.length
        )
      : null;

    const conTiempoTotal = validas.filter((o) => Number(o.tiempoTotalMin) > 0);
    const promTotal = conTiempoTotal.length
      ? Math.round(
          conTiempoTotal.reduce((a, o) => a + Number(o.tiempoTotalMin), 0) /
            conTiempoTotal.length
        )
      : null;

    // Indicator vs Counter-indicator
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

    // CRM Reclamos
    const reclamosPendientes = (reclamos || []).filter((r) => r.estado !== 'Resuelto').length;
    const reclamosResueltos = (reclamos || []).filter((r) => r.estado === 'Resuelto').length;

    // Top causes of failures
    const causasMap = {};
    (fallas || []).forEach((f) => {
      causasMap[f.causa] = (causasMap[f.causa] || 0) + 1;
    });
    const causasOrdenadas = Object.entries(causasMap).sort((a, b) => b[1] - a[1]);

    // Top 5 best-selling products from valid orders
    const prodMap = {};
    validas.forEach((o) => {
      (o.items || []).forEach((it) => {
        const key = (it.nombre || 'Producto').trim();
        const qty = Math.max(1, Number(it.cantidad || 1));
        const rev = qty * Number(it.precio || 0);
        if (!prodMap[key]) prodMap[key] = { nombre: key, cantidad: 0, ingresos: 0 };
        prodMap[key].cantidad += qty;
        prodMap[key].ingresos += rev;
      });
    });
    const topProductos = Object.values(prodMap)
      .sort((a, b) => b.cantidad - a.cantidad || b.ingresos - a.ingresos)
      .slice(0, 5);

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
      promCocina,
      promEntrega,
      promTotal,
      canceladasTodas: [...canceladasInternas, ...canceladasOnline],
      conformesCount,
      incidenciasCount,
      pctIndicador,
      pctContra,
      satisfechos,
      insatisfechos,
      promedioEstrellas,
      reclamosPendientes,
      reclamosResueltos,
      causasOrdenadas,
      topProductos,
      bajoStock,
      porCobrar,
    };
  }, [ordenesInternas, pedidosOnline, fallas, encuestas, reclamos, inventario, cobranza]);

  const handleSaveReclamoEdit = (e) => {
    e.preventDefault();
    if (!editReclamo) return;
    onActualizarReclamo(editReclamo.id, {
      estado: editReclamo.estado,
      regalia: editReclamo.regalia,
      notasResolucion: editReclamo.notasResolucion,
    });
    setEditReclamo(null);
  };

  const handleSaveManualReclamo = (e) => {
    e.preventDefault();
    if (!manualForm.cliente.trim()) {
      showToast('Ingresa el nombre del cliente', 'warning');
      return;
    }
    onCrearReclamoManual({
      cliente: manualForm.cliente.trim(),
      orderId: manualForm.orderId.trim() || 'WHATSAPP',
      estrellas: Number(manualForm.estrellas || 2),
      comentario: manualForm.comentario.trim() || 'Inconformidad reportada por WhatsApp/Teléfono',
      regalia: manualForm.regalia,
    });
    setNewReclamoOpen(false);
    setManualForm({
      cliente: '',
      orderId: '',
      estrellas: 2,
      comentario: '',
      regalia: OPCIONES_REGALIA[0],
    });
  };

  const handleExportExcel = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [];

    rows.push(['REPORTE DIARIO OPERATIVO (BPM + CRM) — ARTE Y PIZZA']);
    rows.push(['Fecha de exportación', new Date().toLocaleString('es-HN')]);
    rows.push(['Ventas del día (L)', stats.ventasHoy.toFixed(2)]);
    rows.push([
      'Tiempo prom. cocina (min)',
      stats.promCocina ?? 'N/D',
      'Tiempo prom. entrega (min)',
      stats.promEntrega ?? 'N/D',
      'Ciclo total promedio (min)',
      stats.promTotal ?? 'N/D',
    ]);
    rows.push([
      'Indicador conformes (%)',
      `${stats.pctIndicador}%`,
      'Contra-indicador incidencias (%)',
      `${stats.pctContra}%`,
    ]);
    rows.push([
      'Satisfacción promedio (1-5)',
      stats.promedioEstrellas,
      'Satisfechos (4-5*)',
      stats.satisfechos,
      'Insatisfechos (1-3*)',
      stats.insatisfechos,
    ]);
    rows.push([]);

    rows.push(['--- PEDIDOS DEL DÍA Y TIEMPOS REALES DE CICLO ---']);
    rows.push([
      'Orden',
      'Fecha',
      'Hora',
      'Cliente',
      'Canal',
      'Modalidad',
      'Estado',
      'Pago',
      'Referencia',
      'Recibió',
      'T. Cocina (min)',
      'T. Entrega (min)',
      'Ciclo Total (min)',
      'Total (L)',
      'Motivo cancelación',
    ]);
    (ordenesInternas || []).forEach((o) => {
      rows.push([
        `#${o.numero || o.id}`,
        o.fecha || '',
        o.hora || '',
        o.cliente,
        o.canal,
        o.modalidadEntrega === 'recoger'
          ? 'Recoger en local'
          : o.esProgramado
          ? `Programado (${o.fechaProgramada})`
          : 'Domicilio',
        o.estado,
        o.metodoPago,
        o.referenciaPago || '',
        o.recibioPor || '',
        o.tiempoCocinaMin ?? '',
        o.tiempoEntregaMin ?? '',
        o.tiempoTotalMin ?? '',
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
        '',
        '',
        '',
        Number(o.total || 0).toFixed(2),
        o.motivoCancelacion || 'Cancelado en revisión',
      ]);
    });

    rows.push([]);
    rows.push(['--- FALLAS E INCIDENCIAS REGISTRADAS (BPM) ---']);
    rows.push(['Fecha', 'Hora', 'Orden', 'Causa', 'Detalle', 'Puesto']);
    (fallas || []).forEach((f) => {
      rows.push([f.fecha, f.hora, f.orden, f.causa, f.detalle, f.puesto]);
    });

    rows.push([]);
    rows.push(['--- ENCUESTAS DE SATISFACCIÓN POSVENTA (CRM) ---']);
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

    rows.push([]);
    rows.push(['--- GESTIÓN DE RECLAMOS Y REGALÍAS POSVENTA (CRM) ---']);
    rows.push(['Ticket', 'Pedido', 'Cliente', 'Estrellas', 'Estado', 'Regalía / Compensación', 'Notas de cierre', 'Atendido por']);
    (reclamos || []).forEach((r) => {
      rows.push([
        r.id,
        r.orderId || '',
        r.cliente,
        r.estrellas,
        r.estado,
        r.regalia || '',
        r.notasResolucion || '',
        r.atendidoPor || '',
      ]);
    });

    const csvContent = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_Diario_BPM_CRM_Arte_y_Pizza_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Reporte completo (BPM + CRM) descargado para Excel');
  };

  return (
    <div className="space-y-5">
      {/* Header + Export */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base">
            Resumen operativo, tiempos BPM y posventa CRM — Arte y Pizza
          </h2>
          <p className="text-xs text-gray-500">
            100 % sincronizado con Firebase en tiempo real. Haz clic en cualquier tarjeta para navegar al área.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold flex items-center gap-2 shadow-sm"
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
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-[#1B4332] p-4 transition shadow-sm"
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
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-[#8B261D] p-4 transition shadow-sm"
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
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-blue-600 p-4 transition shadow-sm"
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
          className="text-left bg-white rounded-2xl border border-stone-200 hover:border-amber-600 p-4 transition shadow-sm"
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

      {/* BPM Real Cycle Times Strip */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1B4332]" />
            Tiempos reales de ciclo medidos automáticamente (BPM)
          </h3>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800">
            Meta cocina ≤ 15 min · Entrega ≤ 30 min
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-2xl font-black text-[#1B4332]">
              {stats.promCocina !== null ? `${stats.promCocina} min` : '—'}
            </div>
            <div className="text-[11px] font-bold text-gray-600">
              Promedio de preparación en cocina
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-2xl font-black text-blue-800">
              {stats.promEntrega !== null ? `${stats.promEntrega} min` : '—'}
            </div>
            <div className="text-[11px] font-bold text-gray-600">
              Promedio de entrega (despacho → cliente)
            </div>
          </div>
          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
            <div className="text-2xl font-black text-[#8B261D]">
              {stats.promTotal !== null ? `${stats.promTotal} min` : '—'}
            </div>
            <div className="text-[11px] font-bold text-gray-600">
              Ciclo completo promedio (caja → entregado)
            </div>
          </div>
        </div>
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


      {/* Top 5 Productos Más Vendidos */}
      <section className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
            <Award className="w-4 h-4 text-[#8B261D]" />
            Top 5 productos más vendidos
          </h3>
          <span className="text-[11px] font-bold text-gray-500">
            Calculado automáticamente con las órdenes válidas
          </span>
        </div>
        {stats.topProductos.length === 0 ? (
          <p className="text-xs text-gray-500">
            Aún no hay ventas registradas para generar el ranking de productos.
          </p>
        ) : (
          <div className="space-y-2.5">
            {stats.topProductos.map((p, idx) => {
              const maxQty = Math.max(1, stats.topProductos[0].cantidad);
              const pct = Math.max(8, Math.round((p.cantidad / maxQty) * 100));
              return (
                <div key={p.nombre} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? 'bg-[#8B261D] text-white'
                            : 'bg-stone-200 text-gray-800'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-gray-900 truncate">{p.nombre}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-extrabold text-[#1B4332]">{p.cantidad} ud.</span>
                      <span className="text-gray-500 font-semibold w-24 text-right">
                        {formatL2(p.ingresos)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx === 0 ? 'bg-[#8B261D]' : 'bg-[#1B4332]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ==================== CRM: GESTIÓN DE RECLAMOS Y REGALÍAS (1-3 ESTRELLAS) ==================== */}
      <section className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-800 text-[10px] font-extrabold">
                CRM · SERVICIO POSVENTA (PC-06)
              </span>
              <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-[#8B261D]" />
                Gestión de reclamos y regalías (calificaciones de 1 a 3 ★)
              </h3>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Cada calificación de 1 a 3 estrellas enviada desde el Menú genera automáticamente un ticket aquí para contactar al cliente y otorgar compensación/regalía.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
              Pendientes: {stats.reclamosPendientes}
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              Resueltos: {stats.reclamosResueltos}
            </span>
            <button
              type="button"
              onClick={() => setNewReclamoOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Registrar reclamo
            </button>
          </div>
        </div>

        {(reclamos || []).length === 0 ? (
          <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 text-center text-xs text-gray-500">
            No hay reclamos pendientes. Si un cliente califica con 1–3 estrellas desde la App 1, su ticket aparecerá aquí automáticamente.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(reclamos || []).map((rec) => {
              const resuelto = rec.estado === 'Resuelto';
              const enContacto = rec.estado === 'En contacto';
              return (
                <div
                  key={rec.id}
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    resuelto
                      ? 'border-emerald-200 bg-emerald-50/20'
                      : enContacto
                      ? 'border-amber-300 bg-amber-50/30'
                      : 'border-red-300 bg-red-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-gray-900">{rec.cliente}</span>
                        <span className="text-[10px] font-mono text-gray-500">{rec.orderId}</span>
                      </div>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3 h-3 ${
                              n <= Number(rec.estrellas)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="ml-1 text-[10px] text-gray-500">
                          {rec.fecha} {rec.hora}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        resuelto
                          ? 'bg-emerald-100 text-emerald-800'
                          : enContacto
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {rec.estado}
                    </span>
                  </div>

                  {rec.comentario && (
                    <p className="text-gray-700 italic bg-white/80 p-2 rounded-lg border border-stone-200">
                      "{rec.comentario}"
                    </p>
                  )}

                  {rec.regalia && (
                    <div className="text-[11px] text-emerald-900 font-semibold flex items-center gap-1">
                      <Gift className="w-3.5 h-3.5 text-[#8B261D] shrink-0" />
                      Regalía / Compensación: <strong>{rec.regalia}</strong>
                    </div>
                  )}

                  {rec.notasResolucion && (
                    <div className="text-[11px] text-gray-600">
                      Seguimiento: {rec.notasResolucion}
                    </div>
                  )}

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setEditReclamo({
                          ...rec,
                          regalia: rec.regalia || OPCIONES_REGALIA[0],
                          notasResolucion: rec.notasResolucion || '',
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-[11px] font-bold"
                    >
                      {resuelto ? 'Editar seguimiento' : 'Atender / Otorgar regalía'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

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

      {/* Attend / Resolve Claim Modal */}
      {editReclamo && (
        <div
          onClick={() => setEditReclamo(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Seguimiento de reclamo — {editReclamo.cliente}
              </h3>
              <button onClick={() => setEditReclamo(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveReclamoEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Estado del caso</label>
                <select
                  value={editReclamo.estado}
                  onChange={(e) => setEditReclamo({ ...editReclamo, estado: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold"
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="En contacto">En contacto con el cliente</option>
                  <option value="Resuelto">Resuelto / Regalía entregada</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Regalía / Compensación otorgada
                </label>
                <select
                  value={editReclamo.regalia}
                  onChange={(e) => setEditReclamo({ ...editReclamo, regalia: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  {OPCIONES_REGALIA.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Notas de contacto y resolución
                </label>
                <textarea
                  rows="2"
                  value={editReclamo.notasResolucion}
                  onChange={(e) =>
                    setEditReclamo({ ...editReclamo, notasResolucion: e.target.value })
                  }
                  placeholder="Ej. Se escribió por WhatsApp, cliente agradeció la reposición."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditReclamo(null)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white font-bold"
                >
                  Guardar en Firebase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Claim Modal */}
      {newReclamoOpen && (
        <div
          onClick={() => setNewReclamoOpen(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">
                Registrar reclamo posventa (WhatsApp / Teléfono)
              </h3>
              <button onClick={() => setNewReclamoOpen(false)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveManualReclamo} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={manualForm.cliente}
                  onChange={(e) => setManualForm({ ...manualForm, cliente: e.target.value })}
                  placeholder="Nombre del cliente *"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
                <input
                  type="text"
                  value={manualForm.orderId}
                  onChange={(e) => setManualForm({ ...manualForm, orderId: e.target.value })}
                  placeholder="Orden (Ej. #108)"
                  className="px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Nivel de satisfacción (1 a 3 ★)
                </label>
                <select
                  value={manualForm.estrellas}
                  onChange={(e) => setManualForm({ ...manualForm, estrellas: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  <option value={1}>1 ★ — Muy insatisfecho</option>
                  <option value={2}>2 ★ — Insatisfecho</option>
                  <option value={3}>3 ★ — Regular / con observación</option>
                </select>
              </div>
              <textarea
                rows="2"
                value={manualForm.comentario}
                onChange={(e) => setManualForm({ ...manualForm, comentario: e.target.value })}
                placeholder="Detalle del reclamo..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300"
              />
              <div>
                <label className="block font-bold text-gray-700 mb-1">Regalía sugerida</label>
                <select
                  value={manualForm.regalia}
                  onChange={(e) => setManualForm({ ...manualForm, regalia: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  {OPCIONES_REGALIA.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewReclamoOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#8B261D] text-white font-bold"
                >
                  Crear ticket CRM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
