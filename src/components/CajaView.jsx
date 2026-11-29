import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Minus,
  Trash2,
  Printer,
  FileText,
  Bell,
  BellOff,
  Store,
  Truck,
  Calendar,
  PlusCircle,
  MessageCircle,
  X,
  ShieldCheck,
  Calculator,
  Wallet,
  CreditCard,
  Banknote,
  Sparkles,
} from 'lucide-react';
import {
  CANALES,
  METODOS_PAGO,
  MOTIVOS_CANCELACION,
  formatL,
  formatL2,
  precioConDescuento,
  evaluarCartera,
  imprimirComandaCocina,
  imprimirTicketCliente,
  imprimirArqueoCaja,
} from '../data/initialData';
import ConfirmModal from './ConfirmModal';

export default function CajaView({
  catalogo,
  clientes,
  cobranza,
  cierresCaja,
  activeRole,
  pedidosOnline,
  ordenesInternas,
  sonidoActivo,
  onToggleSonido,
  onAprobarOnline,
  onCorregirOnline,
  onCancelarOnline,
  onCrearOrdenManual,
  onCancelarInterna,
  onRegistrarCierreCaja,
  showToast,
}) {
  const [subView, setSubView] = useState('operacion'); // 'operacion' | 'arqueo'
  const [transferDraft, setTransferDraft] = useState({});
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelMotivo, setCancelMotivo] = useState(MOTIVOS_CANCELACION[0]);

  // Manual order state
  const [filtroCat, setFiltroCat] = useState('todos');
  const [tamanoSel, setTamanoSel] = useState('10"');
  const [cart, setCart] = useState([]);
  const [canal, setCanal] = useState('Particular');
  const [modalidadEntrega, setModalidadEntrega] = useState('domicilio');
  const [esProgramado, setEsProgramado] = useState(false);
  const [fechaProgramada, setFechaProgramada] = useState('');
  const [horaProgramada, setHoraProgramada] = useState('10:00');
  const [eventoTematica, setEventoTematica] = useState('');
  const [eventoAnticipoPagado, setEventoAnticipoPagado] = useState(false);
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [rtn, setRtn] = useState('');
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [referenciaPago, setReferenciaPago] = useState('');
  const [whatsappRevisadoManual, setWhatsappRevisadoManual] = useState(false);
  const [notas, setNotas] = useState('');
  const [adicionalDe, setAdicionalDe] = useState(null);

  // Arqueo / Cierre de caja inputs
  const [efectivoContadoInput, setEfectivoContadoInput] = useState('');
  const [notasCierre, setNotasCierre] = useState('');
  const [confirmCierre, setConfirmCierre] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && cancelModal) setCancelModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cancelModal]);

  const bandejaOnline = useMemo(
    () =>
      (pedidosOnline || []).filter((o) =>
        ['por_revisar', 'correccion'].includes(o.estado)
      ),
    [pedidosOnline]
  );

  const ordenesActivas = useMemo(
    () =>
      (ordenesInternas || [])
        .filter((o) => ['en_cocina', 'listo', 'en_camino'].includes(o.estado))
        .slice(0, 6),
    [ordenesInternas]
  );

  const productosCaja = useMemo(() => {
    let list = (catalogo || []).filter((i) => !i.oculto);
    if (filtroCat === 'promos') {
      list = list.filter((i) => i.esCombo || i.categoria === 'Promos' || Number(i.descuentoPct) > 0);
    } else if (filtroCat === 'pizzas') {
      list = list.filter((i) => !i.esCombo);
    }
    return list;
  }, [catalogo, filtroCat]);

  // Overdue credit warning (informative only — never blocks B2B/Mayorista checkout)
  const alertaMoraCliente = useMemo(() => {
    const q = (cliente || '').trim().toLowerCase();
    if (q.length < 3) return null;
    const vencidas = (cobranza || []).filter((c) => {
      if (c.estado === 'Pagado') return false;
      const ev = evaluarCartera(c);
      if (ev.nivel !== 'vencida') return false;
      const cName = (c.cliente || '').toLowerCase();
      return cName.includes(q) || q.includes(cName.split('(')[0].trim());
    });
    if (!vencidas.length) return null;
    const montoTotal = vencidas.reduce((a, c) => a + Number(c.monto || 0), 0);
    const maxDias = Math.max(...vencidas.map((c) => evaluarCartera(c).diasAtraso));
    return { count: vencidas.length, montoTotal, maxDias };
  }, [cliente, cobranza]);

  // Live Arqueo / Cierre breakdown
  const arqueo = useMemo(() => {
    const validas = (ordenesInternas || []).filter((o) => o.estado !== 'cancelado');
    let efectivoLocal = 0;
    let efectivoMotorista = 0;
    let transferencias = 0;
    let tarjetaPos = 0;
    let creditoYApps = 0;

    validas.forEach((o) => {
      const m = Number(o.total || 0);
      const mp = (o.metodoPago || '').toLowerCase();
      if (mp.includes('efectivo')) {
        if (o.modalidadEntrega === 'recoger') efectivoLocal += m;
        else efectivoMotorista += m;
      } else if (mp.includes('transferencia')) {
        transferencias += m;
      } else if (mp.includes('tarjeta') || mp.includes('pos')) {
        tarjetaPos += m;
      } else if (mp.includes('anticipo')) {
        const ant = o.eventoAnticipoPagado ? Number(o.eventoAnticipoMonto || m * 0.5) : 0;
        transferencias += ant;
        creditoYApps += Math.max(0, m - ant);
      } else {
        creditoYApps += m;
      }
    });

    const efectivoTotal = +(efectivoLocal + efectivoMotorista).toFixed(2);
    const totalVentas = +(
      efectivoLocal +
      efectivoMotorista +
      transferencias +
      tarjetaPos +
      creditoYApps
    ).toFixed(2);

    const contado =
      efectivoContadoInput === '' ? efectivoTotal : Number(efectivoContadoInput || 0);
    const diferencia = +(contado - efectivoTotal).toFixed(2);

    return {
      totalOrdenes: validas.length,
      efectivoLocal: +efectivoLocal.toFixed(2),
      efectivoMotorista: +efectivoMotorista.toFixed(2),
      efectivoTotal,
      transferencias: +transferencias.toFixed(2),
      tarjetaPos: +tarjetaPos.toFixed(2),
      creditoYApps: +creditoYApps.toFixed(2),
      totalVentas,
      efectivoContado: +contado.toFixed(2),
      diferencia,
    };
  }, [ordenesInternas, efectivoContadoInput]);

  const handleSelectCliente = (cliId) => {
    const found = (clientes || []).find((c) => c.id === cliId);
    if (!found) return;
    setCliente(found.nombre);
    setTelefono(found.telefono || '');
    setDireccion(found.direccion || '');
    setRtn(found.rtn || '');
    if (CANALES.includes(found.canal)) {
      handleChangeCanal(found.canal);
    }
    if (found.notas) setNotas(found.notas);
    showToast(`Cliente cargado: ${found.nombre}`);
  };

  const handleChangeCanal = (nextCanal) => {
    setCanal(nextCanal);
    if (nextCanal === 'PedidosYa') {
      setMetodoPago('Pago en App (PedidosYa)');
      setModalidadEntrega('domicilio');
    } else if (nextCanal === 'Centro educativo crédito') {
      setMetodoPago('Crédito (1 semana)');
    } else if (nextCanal === 'Mayorista') {
      setMetodoPago('Crédito (2-6 semanas)');
    } else if (nextCanal === 'Evento en vivo') {
      setMetodoPago('Anticipo 50% + Saldo');
      setEsProgramado(true);
    } else if (metodoPago === 'Pago en App (PedidosYa)') {
      setMetodoPago('Efectivo');
    }
  };

  const addProductToCart = (item) => {
    if (item.disponible === false) {
      showToast('Producto marcado como agotado', 'warning');
      return;
    }
    const sz = item.esCombo ? (item.especialidades?.[0] || 'Único') : tamanoSel;
    const base = item.esCombo
      ? Number(item.precios?.Único || 0)
      : Number(item.precios?.[tamanoSel] || 0);
    const finalPrice = precioConDescuento(base, item.descuentoPct);
    const key = `${item.id}__${sz}`;
    setCart((prev) => {
      const ex = prev.find((c) => c.key === key);
      if (ex) {
        return prev.map((c) => (c.key === key ? { ...c, cantidad: c.cantidad + 1 } : c));
      }
      return [
        ...prev,
        {
          key,
          nombre: item.nombre,
          tamano: sz,
          precio: finalPrice,
          cantidad: 1,
        },
      ];
    });
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, cantidad: c.cantidad + delta } : c))
        .filter((c) => c.cantidad > 0)
    );
  };

  const handleLimpiarFormulario = () => {
    setCart([]);
    setCliente('');
    setTelefono('');
    setDireccion('');
    setRtn('');
    setReferenciaPago('');
    setWhatsappRevisadoManual(false);
    setNotas('');
    setAdicionalDe(null);
    setEsProgramado(false);
    setFechaProgramada('');
    setEventoTematica('');
    setEventoAnticipoPagado(false);
    setCanal('Particular');
    setMetodoPago('Efectivo');
    setModalidadEntrega('domicilio');
    showToast('Formulario de caja limpiado');
  };

  const iniciarPedidoAdicional = (ordenBase) => {
    setAdicionalDe(ordenBase.numero);
    setCliente(ordenBase.cliente);
    setTelefono(ordenBase.telefono || '');
    setDireccion(ordenBase.direccion || '');
    setRtn(ordenBase.rtn || '');
    setModalidadEntrega(ordenBase.modalidadEntrega || 'domicilio');
    handleChangeCanal(ordenBase.canal || 'Particular');
    setNotas(`Adicional a orden #${ordenBase.numero} (no retrasar orden inicial)`);
    showToast(`Creando pedido adicional ligado a #${ordenBase.numero}`);
  };

  const subtotal = useMemo(
    () => cart.reduce((acc, i) => acc + i.precio * i.cantidad, 0),
    [cart]
  );
  const isv = useMemo(() => +(subtotal * 0.15).toFixed(2), [subtotal]);
  const total = useMemo(() => +(subtotal + isv).toFixed(2), [subtotal, isv]);

  const handleSubmitManual = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Agrega al menos un producto al pedido', 'warning');
      return;
    }
    if (!cliente.trim()) {
      showToast('Ingresa el nombre del cliente o institución', 'warning');
      return;
    }
    if (modalidadEntrega === 'domicilio' && !direccion.trim()) {
      showToast('Ingresa la dirección de entrega o elige "Recoger en local"', 'warning');
      return;
    }
    if (canal === 'PedidosYa' && metodoPago === 'Tarjeta (POS)') {
      showToast('Regla: PedidosYa no se cobra con POS físico en local', 'warning');
      return;
    }
    if (
      metodoPago === 'Transferencia bancaria' &&
      !referenciaPago.trim() &&
      !whatsappRevisadoManual
    ) {
      showToast('Verifica la transferencia: escribe referencia o marca revisado en WhatsApp', 'warning');
      return;
    }
    if (esProgramado && !fechaProgramada) {
      showToast('Selecciona la fecha para el pedido programado', 'warning');
      return;
    }

    const esEducativo = canal.toLowerCase().includes('centro educativo');
    const esEvento = canal === 'Evento en vivo';
    const notaFinal = [
      esEducativo && !notas.toLowerCase().includes('empaque individual')
        ? 'Empaque individual pieza por pieza'
        : '',
      esEvento && eventoTematica.trim() ? `Temática: ${eventoTematica.trim()}` : '',
      adicionalDe && !notas.includes(`#${adicionalDe}`) ? `Adicional a #${adicionalDe}` : '',
      notas.trim(),
    ]
      .filter(Boolean)
      .join(' · ');

    onCrearOrdenManual({
      canal,
      modalidadEntrega,
      esProgramado,
      fechaProgramada: esProgramado ? fechaProgramada : '',
      horaProgramada: esProgramado ? horaProgramada : '',
      eventoTematica: esEvento ? eventoTematica.trim() : '',
      eventoAnticipoPagado: esEvento ? Boolean(eventoAnticipoPagado) : false,
      eventoAnticipoMonto: esEvento ? +(total * 0.5).toFixed(2) : 0,
      esAdicionalDe: adicionalDe || null,
      cliente: cliente.trim(),
      telefono: telefono.trim(),
      direccion: modalidadEntrega === 'recoger' ? 'Recoger en local (Arte y Pizza)' : direccion.trim(),
      rtn: rtn.trim(),
      metodoPago,
      referenciaPago: metodoPago === 'Transferencia bancaria' ? referenciaPago.trim() : '',
      pagoVerificado: true,
      notas: notaFinal,
      items: cart.map((c) => ({
        nombre: c.nombre,
        tamano: c.tamano,
        cantidad: c.cantidad,
        precio: c.precio,
      })),
      subtotal,
      isv,
      total,
    });

    handleLimpiarFormulario();
  };

  const tryApproveOnline = (order) => {
    const isTransfer = order.metodoPago === 'Transferencia bancaria';
    const draft = transferDraft[order.id] || {};
    const refFinal = (draft.referencia ?? order.referenciaPago ?? '').trim();
    const waChecked = Boolean(draft.waRevisado);

    if (isTransfer && !refFinal && !waChecked) {
      showToast(
        'Transferencia sin validar: escribe el N° de referencia o marca "Comprobante revisado en WhatsApp"',
        'warning'
      );
      return;
    }
    onAprobarOnline(order, refFinal || (waChecked ? 'Verificado en WhatsApp' : ''));
  };

  const confirmCancelAction = () => {
    if (!cancelModal) return;
    if (cancelModal.tipo === 'online') {
      onCancelarOnline(cancelModal.order, cancelMotivo);
    } else {
      onCancelarInterna(cancelModal.order.id, cancelMotivo);
    }
    setCancelModal(null);
  };

  const handleGuardarCierre = (e) => {
    e.preventDefault();
    const now = new Date();
    const payload = {
      id: `CIE-${Date.now()}`,
      fecha: now.toLocaleDateString('es-HN'),
      hora: now.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      responsable: activeRole?.nombre || 'Caja / Ventas',
      ...arqueo,
      notas: notasCierre.trim(),
      creadoEn: Date.now(),
    };
    setConfirmCierre(payload);
  };

  const executeGuardarCierre = () => {
    if (!confirmCierre) return;
    onRegistrarCierreCaja(confirmCierre);
    setConfirmCierre(null);
    setNotasCierre('');
    setEfectivoContadoInput('');
  };

  const esCanalEducativo = canal.toLowerCase().includes('centro educativo');
  const esCanalPedidosYa = canal === 'PedidosYa';
  const esCanalEvento = canal === 'Evento en vivo';

  return (
    <div className="space-y-4">
      {/* Clean Top Sub-Navigation for Caja */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView('operacion')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              subView === 'operacion'
                ? 'bg-[#1B4332] text-white shadow-sm'
                : 'bg-stone-100 text-gray-700 hover:bg-stone-200'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Operación de Caja
            {bandejaOnline.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#8B261D] text-white text-[10px]">
                {bandejaOnline.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSubView('arqueo')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              subView === 'arqueo'
                ? 'bg-[#8B261D] text-white shadow-sm'
                : 'bg-stone-100 text-gray-700 hover:bg-stone-200'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Arqueo y Cierre de Caja
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="hidden sm:inline text-gray-500">
            Turno actual: <strong className="text-[#1B4332]">{formatL2(arqueo.totalVentas)}</strong> ({arqueo.totalOrdenes} órd.)
          </span>
          <button
            type="button"
            onClick={onToggleSonido}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border transition ${
              sonidoActivo
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-stone-100 text-gray-600 border-stone-200'
            }`}
          >
            {sonidoActivo ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            {sonidoActivo ? 'Campanita activa' : 'Silenciada'}
          </button>
        </div>
      </div>

      {/* ==================== VIEW 2: ARQUEO Y CIERRE DE CAJA ==================== */}
      {subView === 'arqueo' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500">
                <span>Efectivo en local</span>
                <Banknote className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="text-lg font-black text-gray-900 mt-1">
                {formatL2(arqueo.efectivoLocal)}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500">
                <span>Efectivo motoristas</span>
                <Truck className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-lg font-black text-gray-900 mt-1">
                {formatL2(arqueo.efectivoMotorista)}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500">
                <span>Transferencias</span>
                <ShieldCheck className="w-4 h-4 text-blue-700" />
              </div>
              <div className="text-lg font-black text-gray-900 mt-1">
                {formatL2(arqueo.transferencias)}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm">
              <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500">
                <span>Tarjeta (POS)</span>
                <CreditCard className="w-4 h-4 text-indigo-700" />
              </div>
              <div className="text-lg font-black text-gray-900 mt-1">
                {formatL2(arqueo.tarjetaPos)}
              </div>
            </div>
            <div className="bg-stone-900 text-white rounded-2xl p-3.5 shadow-sm col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between text-[11px] text-stone-300 font-semibold">
                <span>Crédito / Apps</span>
                <Wallet className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-lg font-black mt-1">{formatL2(arqueo.creditoYApps)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Count & Close Shift Form */}
            <form
              onSubmit={handleGuardarCierre}
              className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base">
                    Conciliación física y cierre de turno
                  </h3>
                  <p className="text-xs text-gray-500">
                    Compara el efectivo contado físicamente contra el efectivo esperado del sistema.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    imprimirArqueoCaja({
                      fecha: new Date().toLocaleDateString('es-HN'),
                      hora: new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
                      responsable: activeRole?.nombre || 'Caja / Ventas',
                      ...arqueo,
                      notas: notasCierre,
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total facturado del turno ({arqueo.totalOrdenes} órdenes):</span>
                  <strong className="text-gray-900">{formatL2(arqueo.totalVentas)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Efectivo esperado total (local + motoristas):</span>
                  <strong className="text-[#1B4332]">{formatL2(arqueo.efectivoTotal)}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Efectivo físico contado (L)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={efectivoContadoInput}
                    onChange={(e) => setEfectivoContadoInput(e.target.value)}
                    placeholder={String(arqueo.efectivoTotal)}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-300 font-extrabold text-sm"
                  />
                </div>
                <div
                  className={`p-3 rounded-xl border flex flex-col justify-center ${
                    arqueo.diferencia === 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : arqueo.diferencia > 0
                      ? 'bg-blue-50 border-blue-200 text-blue-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <span className="text-[11px] font-bold">Resultado del arqueo</span>
                  <span className="text-base font-black">
                    {arqueo.diferencia === 0
                      ? 'Cuadrado (L 0.00)'
                      : arqueo.diferencia > 0
                      ? `Sobrante: +${formatL2(arqueo.diferencia)}`
                      : `Faltante: ${formatL2(arqueo.diferencia)}`}
                  </span>
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-bold text-gray-700 mb-1">
                  Observaciones del cierre (opcional)
                </label>
                <input
                  type="text"
                  value={notasCierre}
                  onChange={(e) => setNotasCierre(e.target.value)}
                  placeholder="Ej. Se entregó fondo de caja chica y efectivo completo a Gerencia."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold shadow-sm"
              >
                Registrar cierre de caja en Firebase
              </button>
            </form>

            {/* Recent Shift Closures History */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-3">
              <h3 className="font-extrabold text-gray-900 text-sm">
                Historial de cierres registrados en Firebase ({(cierresCaja || []).length})
              </h3>
              {(cierresCaja || []).length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-stone-50 border border-stone-200 text-xs text-gray-500">
                  Aún no hay cierres guardados. Al registrar un cierre de turno, quedará respaldado aquí y en Firebase para auditoría de gerencia.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {(cierresCaja || []).map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-gray-900">
                          {c.fecha} · {c.hora}
                        </span>
                        <span className="font-extrabold text-[#1B4332]">
                          Total: {formatL2(c.totalVentas)}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-600">
                        Responsable: <strong>{c.responsable}</strong> · {c.totalOrdenes} órdenes
                      </div>
                      <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-white border border-stone-200">
                          Efectivo: {formatL2(c.efectivoTotal)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-stone-200">
                          Transf.: {formatL2(c.transferencias)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-stone-200">
                          POS: {formatL2(c.tarjetaPos)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded ${
                            Number(c.diferencia) === 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          Dif: {formatL2(c.diferencia)}
                        </span>
                      </div>
                      {c.notas && <div className="text-[11px] text-gray-500 italic">{c.notas}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== VIEW 1: OPERACIÓN NORMAL DE CAJA ==================== */
        <div className="space-y-5">
          {/* ONLINE ORDERS INBOX */}
          <section className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#8B261D]" />
              <h2 className="font-extrabold text-gray-900 text-base">
                Pedidos recibidos del Menú en vivo ({bandejaOnline.length})
              </h2>
            </div>

            {bandejaOnline.length === 0 ? (
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-gray-500 text-center">
                No hay pedidos pendientes de validar desde el Menú del cliente. En cuanto un cliente envíe un pedido desde su celular, aparecerá aquí al instante.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {bandejaOnline.map((order) => {
                  const enCorreccion = order.estado === 'correccion';
                  const isTransfer = order.metodoPago === 'Transferencia bancaria';
                  const draft = transferDraft[order.id] || {};
                  const refVal =
                    draft.referencia !== undefined ? draft.referencia : order.referenciaPago || '';
                  const waRevisado = Boolean(draft.waRevisado);
                  const transferLocked = isTransfer && !refVal.trim() && !waRevisado;

                  return (
                    <div
                      key={order.id}
                      className={`rounded-2xl p-4 space-y-3 transition ${
                        enCorreccion
                          ? 'border-2 border-amber-400 bg-amber-50/40'
                          : 'border-2 border-[#1B4332] bg-emerald-50/20 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-gray-900">{order.id}</span>
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                enCorreccion
                                  ? 'bg-amber-200 text-amber-900'
                                  : 'bg-[#1B4332] text-white'
                              }`}
                            >
                              {enCorreccion ? 'EN CORRECCIÓN' : 'NUEVO'}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                              {order.canal}
                            </span>
                            {order.modalidadEntrega === 'recoger' && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                Recoger en local
                              </span>
                            )}
                            {order.esProgramado && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                                Programado: {order.fechaProgramada} {order.horaProgramada || ''}
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-gray-900 mt-1">
                            {order.cliente} ·{' '}
                            <span className="font-normal text-gray-600">{order.telefono}</span>
                          </div>
                          <div className="text-xs text-gray-600 flex items-center gap-1.5 flex-wrap">
                            <span>{order.direccion}</span>
                            {order.ubicacionGps && (
                              <a
                                href={order.ubicacionGps}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px] hover:underline"
                              >
                                GPS Maps
                              </a>
                            )}
                          </div>
                          {(order.cuponCodigo || Number(order.envio) > 0) && (
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              {order.cuponCodigo && (
                                <span className="px-2 py-0.5 rounded-full bg-[#FDE047] text-gray-900 text-[10px] font-extrabold">
                                  Cupón {order.cuponCodigo} (-{formatL2(order.descuentoCupon || 0)})
                                </span>
                              )}
                              {Number(order.envio) > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold">
                                  Envío: {formatL2(order.envio)}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-extrabold text-base text-[#1B4332]">
                            {formatL2(order.total)}
                          </div>
                          <div className="text-[11px] font-semibold text-gray-600">
                            {order.metodoPago}
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl p-2.5 border border-stone-200 text-xs space-y-1">
                        {(order.items || []).map((it, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                            </span>
                            <span className="font-semibold">
                              {formatL(it.precio * it.cantidad)}
                            </span>
                          </div>
                        ))}
                        {order.notas && (
                          <div className="pt-1 border-t border-stone-100 text-[11px] text-amber-800 font-semibold">
                            Nota: {order.notas}
                          </div>
                        )}
                      </div>

                      {isTransfer && (
                        <div
                          className={`p-3 rounded-xl border text-xs space-y-2 ${
                            transferLocked
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5">
                            {transferLocked ? (
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                            ) : (
                              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {transferLocked
                              ? 'Validación obligatoria de transferencia antes de aprobar:'
                              : 'Transferencia validada y lista para aprobar'}
                          </div>
                          <input
                            type="text"
                            value={refVal}
                            onChange={(e) =>
                              setTransferDraft((prev) => ({
                                ...prev,
                                [order.id]: { ...draft, referencia: e.target.value },
                              }))
                            }
                            placeholder="Escribir N° de referencia bancaria..."
                            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-gray-900 text-xs"
                          />
                          <label className="flex items-center gap-2 cursor-pointer font-semibold">
                            <input
                              type="checkbox"
                              checked={waRevisado}
                              onChange={(e) =>
                                setTransferDraft((prev) => ({
                                  ...prev,
                                  [order.id]: { ...draft, waRevisado: e.target.checked },
                                }))
                              }
                            />
                            Comprobante revisado en WhatsApp
                          </label>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => tryApproveOnline(order)}
                          disabled={transferLocked}
                          className="flex-1 py-2 px-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed transition"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Aprobar a cocina
                        </button>
                        <button
                          type="button"
                          onClick={() => onCorregirOnline(order)}
                          className="py-2 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
                        >
                          Corregir
                        </button>
                        <a
                          href={`https://wa.me/${(order.telefono || '').replace(/\D/g, '') || '50495800389'}?text=${encodeURIComponent(
                            `Hola ${order.cliente}, te escribimos de Arte y Pizza sobre tu pedido ${order.id} para confirmar un detalle.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white"
                          title="Escribir al cliente por WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setCancelMotivo(MOTIVOS_CANCELACION[0]);
                            setCancelModal({ tipo: 'online', order });
                          }}
                          className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancelar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* MANUAL ORDER ENTRY + CATALOG */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-gray-900 text-sm">
                  Tomar pedido en caja / WhatsApp
                </h3>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'todos', label: 'Todos' },
                    { id: 'promos', label: 'Promos' },
                    { id: 'pizzas', label: 'Pizzas' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFiltroCat(f.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                        filtroCat === f.id
                          ? 'bg-[#8B261D] text-white'
                          : 'bg-stone-100 text-gray-700 hover:bg-stone-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-gray-600">Tamaño para pizzas:</span>
                {['8"', '10"', '12"'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setTamanoSel(sz)}
                    className={`px-3 py-1 rounded-lg font-extrabold border transition ${
                      tamanoSel === sz
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-white text-gray-700 border-stone-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[430px] overflow-y-auto pr-1">
                {productosCaja.map((item) => {
                  const agotado = item.disponible === false;
                  const base = item.esCombo
                    ? Number(item.precios?.Único || 0)
                    : Number(item.precios?.[tamanoSel] || 0);
                  const finalP = precioConDescuento(base, item.descuentoPct);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={agotado}
                      onClick={() => addProductToCart(item)}
                      className={`text-left p-3 rounded-xl border flex items-center gap-2.5 transition ${
                        agotado
                          ? 'border-stone-200 bg-stone-50 opacity-50 cursor-not-allowed'
                          : 'border-stone-200 hover:border-[#1B4332] hover:bg-emerald-50/30 bg-white'
                      }`}
                    >
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        onError={(e) => {
                          e.currentTarget.src = '/logo-arte-y-pizza.jpg';
                        }}
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-stone-200"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs text-gray-900 truncate">
                          {item.nombre}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {item.esCombo ? 'Combo único' : `Tamaño ${tamanoSel}`}
                          {agotado ? ' · Agotado' : ''}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="font-extrabold text-xs text-[#1B4332]">
                            {formatL(finalP)}
                          </span>
                          {Number(item.descuentoPct) > 0 && (
                            <span className="text-[10px] font-bold px-1.5 rounded bg-[#FDE047] text-gray-900">
                              -{item.descuentoPct}%
                            </span>
                          )}
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-[#8B261D] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Order Ticket & Rules */}
            <form
              onSubmit={handleSubmitManual}
              className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm">
                    {adicionalDe ? `Pedido adicional a #${adicionalDe}` : 'Nueva orden en caja'}
                  </h3>
                  {adicionalDe && (
                    <span className="text-[11px] font-bold text-[#8B261D]">
                      No retrasa la orden original #{adicionalDe}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLimpiarFormulario}
                  className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-gray-700 text-xs font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpiar
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Cargar cliente registrado (opcional)
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleSelectCliente(e.target.value);
                    e.target.value = '';
                  }}
                  className="w-full px-2.5 py-2 text-xs rounded-xl border border-stone-300 bg-stone-50"
                >
                  <option value="">-- Seleccionar cliente, centro educativo o empresa --</option>
                  {(clientes || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.canal})
                    </option>
                  ))}
                </select>
              </div>

              {/* Informative Overdue Credit Banner (non-blocking for B2B) */}
              {alertaMoraCliente && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-[11px] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block">
                      Aviso de cartera vencida ({alertaMoraCliente.maxDias} días de atraso)
                    </strong>
                    Saldo vencido: <strong>{formatL2(alertaMoraCliente.montoTotal)}</strong>. Puedes recordarle el pago desde <em>Cobros</em> (no bloquea el despacho).
                  </div>
                </div>
              )}

              {/* Delivery mode toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setModalidadEntrega('domicilio')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                    modalidadEntrega === 'domicilio'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-gray-700 border-stone-300'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  Envío a domicilio
                </button>
                <button
                  type="button"
                  disabled={esCanalPedidosYa}
                  onClick={() => setModalidadEntrega('recoger')}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 disabled:opacity-40 ${
                    modalidadEntrega === 'recoger'
                      ? 'bg-[#1B4332] text-white border-[#1B4332]'
                      : 'bg-white text-gray-700 border-stone-300'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  Recoger en local
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Canal</label>
                  <select
                    value={canal}
                    onChange={(e) => handleChangeCanal(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-stone-300 bg-white font-semibold"
                  >
                    {CANALES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Pago</label>
                  <select
                    value={metodoPago}
                    onChange={(e) => setMetodoPago(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-stone-300 bg-white font-semibold"
                  >
                    {METODOS_PAGO.map((m) => (
                      <option
                        key={m}
                        value={m}
                        disabled={esCanalPedidosYa && m === 'Tarjeta (POS)'}
                      >
                        {m}
                        {esCanalPedidosYa && m === 'Tarjeta (POS)' ? ' (Bloqueado)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {esCanalPedidosYa && (
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] font-semibold">
                  Regla PedidosYa: cobro con POS físico bloqueado. Se liquida vía plataforma (2 semanas).
                </div>
              )}
              {esCanalEducativo && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
                  Regla Centro educativo: se agregará automáticamente la nota de empaque individual pieza por pieza.
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value)}
                  placeholder="Nombre del cliente *"
                  className="px-3 py-2 text-xs rounded-xl border border-stone-300"
                />
                <input
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Teléfono (+504...)"
                  className="px-3 py-2 text-xs rounded-xl border border-stone-300"
                />
              </div>

              {modalidadEntrega === 'domicilio' && (
                <input
                  type="text"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Dirección exacta de entrega *"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300"
                />
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={rtn}
                  onChange={(e) => setRtn(e.target.value)}
                  placeholder="RTN (opcional)"
                  className="px-3 py-2 text-xs rounded-xl border border-stone-300"
                />
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 px-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={esProgramado}
                    onChange={(e) => setEsProgramado(e.target.checked)}
                  />
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  Pedido programado
                </label>
              </div>

              {esProgramado && (
                <div className="grid grid-cols-2 gap-2 bg-indigo-50 p-2.5 rounded-xl border border-indigo-200">
                  <input
                    type="date"
                    value={fechaProgramada}
                    onChange={(e) => setFechaProgramada(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-indigo-300 bg-white"
                  />
                  <input
                    type="time"
                    value={horaProgramada}
                    onChange={(e) => setHoraProgramada(e.target.value)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-indigo-300 bg-white"
                  />
                </div>
              )}

              {esCanalEvento && (
                <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 space-y-1.5 text-xs">
                  <div className="font-bold text-purple-900 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Ficha de Evento en vivo (Show Cooking)
                  </div>
                  <input
                    type="text"
                    value={eventoTematica}
                    onChange={(e) => setEventoTematica(e.target.value)}
                    placeholder="Temática / colores del menú (Ej. Boda Blanco y Dorado)"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-purple-300 bg-white"
                  />
                  <label className="flex items-center gap-2 font-semibold text-purple-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={eventoAnticipoPagado}
                      onChange={(e) => setEventoAnticipoPagado(e.target.checked)}
                    />
                    Anticipo 50 % recibido ({formatL2(total * 0.5)})
                  </label>
                </div>
              )}

              {metodoPago === 'Transferencia bancaria' && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1.5 text-xs">
                  <input
                    type="text"
                    value={referenciaPago}
                    onChange={(e) => setReferenciaPago(e.target.value)}
                    placeholder="N° de referencia bancaria"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-amber-300 bg-white"
                  />
                  <label className="flex items-center gap-2 font-semibold text-amber-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={whatsappRevisadoManual}
                      onChange={(e) => setWhatsappRevisadoManual(e.target.checked)}
                    />
                    Comprobante revisado en WhatsApp
                  </label>
                </div>
              )}

              <input
                type="text"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Notas para cocina o entrega..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300"
              />

              {/* Cart Items */}
              <div className="bg-stone-50 rounded-xl p-3 border border-stone-200 space-y-2 max-h-40 overflow-y-auto">
                {cart.length === 0 ? (
                  <div className="text-xs text-gray-400 text-center py-2">
                    Toca productos a la izquierda para armar la orden
                  </div>
                ) : (
                  cart.map((it) => (
                    <div key={it.key} className="flex items-center justify-between gap-2 text-xs">
                      <div className="truncate flex-1">
                        <span className="font-bold text-gray-900">{it.nombre}</span>{' '}
                        <span className="text-gray-500">({it.tamano})</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQty(it.key, -1)}
                          className="w-5 h-5 rounded bg-white border border-stone-300 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold w-4 text-center">{it.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(it.key, 1)}
                          className="w-5 h-5 rounded bg-white border border-stone-300 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="font-bold w-14 text-right">
                          {formatL(it.precio * it.cantidad)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="text-xs space-y-1 pt-1">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatL2(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>ISV (15%)</span>
                  <span>{formatL2(isv)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#1B4332]">
                  <span>Total</span>
                  <span>{formatL2(total)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-extrabold text-xs shadow-sm transition"
              >
                Facturar y enviar a cocina
              </button>
            </form>
          </div>

          {/* ACTIVE ORDERS IN PROCESS */}
          <section className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
            <h3 className="font-extrabold text-gray-900 text-sm">
              Órdenes en proceso (Pedido adicional, ticket y comanda de cocina)
            </h3>
            {ordenesActivas.length === 0 ? (
              <p className="text-xs text-gray-500">No hay órdenes activas en este momento.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {ordenesActivas.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-gray-900">
                        Orden #{ord.numero}
                        {ord.esAdicionalDe ? ` (Adic. #${ord.esAdicionalDe})` : ''}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                        {ord.estado.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="font-semibold text-gray-800 truncate">{ord.cliente}</div>
                    <div className="text-[11px] text-gray-500">
                      {ord.canal} · {formatL2(ord.total)}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => iniciarPedidoAdicional(ord)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#8B261D] text-white text-[11px] font-bold flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Adicional
                      </button>
                      <button
                        type="button"
                        onClick={() => imprimirComandaCocina(ord)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-gray-800 text-[11px] font-bold flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Comanda
                      </button>
                      <button
                        type="button"
                        onClick={() => imprimirTicketCliente(ord)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-gray-800 text-[11px] font-bold flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Ticket
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCancelMotivo(MOTIVOS_CANCELACION[0]);
                          setCancelModal({ tipo: 'interna', order: ord });
                        }}
                        className="px-2 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* MANDATORY CANCELLATION REASON MODAL */}
      {cancelModal && (
        <div
          onClick={() => setCancelModal(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base">Motivo de cancelación</h3>
              <button onClick={() => setCancelModal(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Selecciona la razón por la que se cancela el pedido de{' '}
              <strong>{cancelModal.order.cliente}</strong>. Quedará registrada en el reporte del día.
            </p>
            <div className="space-y-2">
              {MOTIVOS_CANCELACION.map((m) => (
                <label
                  key={m}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer ${
                    cancelMotivo === m
                      ? 'border-[#8B261D] bg-red-50/40 font-bold text-gray-900'
                      : 'border-stone-200 text-gray-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="cancelMotivo"
                    checked={cancelMotivo === m}
                    onChange={() => setCancelMotivo(m)}
                  />
                  <span>{m}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCancelModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={confirmCancelAction}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Confirmar cancelación
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmCierre)}
        title="Confirmar cierre y arqueo de caja"
        message="¿Confirmas que revisaste los montos de efectivo, transferencias y POS para registrar este cierre de turno en Firebase?"
        detail={
          confirmCierre
            ? `Total facturado: ${formatL2(confirmCierre.totalVentas)} · Efectivo contado: ${formatL2(confirmCierre.efectivoContado)} · Diferencia: ${formatL2(confirmCierre.diferencia)}`
            : ''
        }
        confirmText="Sí, registrar cierre"
        variant={confirmCierre && confirmCierre.diferencia !== 0 ? 'warning' : 'primary'}
        onConfirm={executeGuardarCierre}
        onCancel={() => setConfirmCierre(null)}
      />
    </div>
  );
}
