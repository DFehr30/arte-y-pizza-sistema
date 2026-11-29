import React, { useState, useMemo, useEffect } from 'react';
import {
  Truck,
  Store,
  CheckCircle2,
  MapPin,
  Phone,
  MessageCircle,
  UserCheck,
  DollarSign,
  Printer,
  X,
  ExternalLink,
} from 'lucide-react';
import { MOTORISTAS, formatL2, imprimirTicketCliente } from '../data/initialData';

export function DespachoView({
  ordenesInternas,
  motoristas,
  onAsignarMotorista,
  onEntregarEnLocal,
}) {
  const listaMotoristas = motoristas && motoristas.length ? motoristas : MOTORISTAS;
  const [driverSel, setDriverSel] = useState({});

  const listas = useMemo(
    () => (ordenesInternas || []).filter((o) => o.estado === 'listo'),
    [ordenesInternas]
  );

  const enCamino = useMemo(
    () => (ordenesInternas || []).filter((o) => o.estado === 'en_camino'),
    [ordenesInternas]
  );

  const defaultDriverFor = (orden) => {
    const canal = (orden.canal || '').toLowerCase();
    if (canal.includes('centro educativo')) return listaMotoristas[2] || listaMotoristas[0];
    if (canal.includes('mayorista')) return listaMotoristas[3] || listaMotoristas[0];
    if (canal.includes('pedidosya')) return listaMotoristas[4] || listaMotoristas[0];
    return listaMotoristas[0];
  };

  return (
    <div className="space-y-5">
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-extrabold text-gray-900 text-base">
              Despacho y entrega en local ({listas.length} listos)
            </h2>
            <p className="text-xs text-gray-500">
              Asigna motorista a envíos a domicilio o entrega en mostrador los pedidos para recoger en local.
            </p>
          </div>
        </div>

        {listas.length === 0 ? (
          <div className="p-6 rounded-xl bg-stone-50 border border-stone-200 text-center text-xs text-gray-500">
            No hay pedidos listos esperando despacho en este momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {listas.map((orden) => {
              const esRecoger = orden.modalidadEntrega === 'recoger';
              const selectedDriver = driverSel[orden.id] || defaultDriverFor(orden);

              return (
                <div
                  key={orden.id}
                  className={`rounded-2xl border-2 p-4 space-y-3 ${
                    esRecoger
                      ? 'border-blue-300 bg-blue-50/30'
                      : 'border-emerald-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-base text-gray-900">
                          Orden #{orden.numero}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 ${
                            esRecoger
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#1B4332] text-white'
                          }`}
                        >
                          {esRecoger ? <Store className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                          {esRecoger ? 'LISTO PARA RECOGER EN LOCAL' : 'ENVÍO A DOMICILIO'}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-gray-900 mt-1">
                        {orden.cliente} · <span className="font-normal text-gray-600">{orden.canal}</span>
                      </div>
                      <div className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{orden.direccion}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-extrabold text-sm text-[#1B4332]">
                        {formatL2(orden.total)}
                      </div>
                      <div className="text-[11px] text-gray-500">{orden.metodoPago}</div>
                    </div>
                  </div>

                  <div className="bg-stone-50 rounded-xl p-2.5 border border-stone-200 text-xs space-y-1">
                    {(orden.items || []).map((it, idx) => (
                      <div key={idx}>
                        <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                      </div>
                    ))}
                  </div>

                  {esRecoger ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onEntregarEnLocal(orden)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Entregar en mostrador al cliente
                      </button>
                      <button
                        type="button"
                        onClick={() => imprimirTicketCliente(orden)}
                        className="px-3 py-2 rounded-xl bg-white border border-stone-300 text-gray-700 text-xs font-bold"
                        title="Imprimir ticket"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        value={selectedDriver}
                        onChange={(e) =>
                          setDriverSel((prev) => ({ ...prev, [orden.id]: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 bg-white font-semibold"
                      >
                        {listaMotoristas.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onAsignarMotorista(orden, selectedDriver)}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                        >
                          <Truck className="w-4 h-4" />
                          Despachar con repartidor
                        </button>
                        <button
                          type="button"
                          onClick={() => imprimirTicketCliente(orden)}
                          className="px-3 py-2 rounded-xl bg-white border border-stone-300 text-gray-700 text-xs font-bold"
                          title="Imprimir ticket"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Currently in transit */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <h3 className="font-extrabold text-gray-900 text-sm">
          Pedidos actualmente en ruta ({enCamino.length})
        </h3>
        {enCamino.length === 0 ? (
          <p className="text-xs text-gray-500">No hay pedidos en tránsito ahora mismo.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {enCamino.map((ord) => (
              <div
                key={ord.id}
                className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 text-xs space-y-1"
              >
                <div className="flex justify-between font-extrabold text-gray-900">
                  <span>Orden #{ord.numero}</span>
                  <span className="text-[#1B4332]">{formatL2(ord.total)}</span>
                </div>
                <div className="font-semibold text-gray-700">{ord.cliente}</div>
                <div className="text-gray-500 truncate">{ord.direccion}</div>
                <div className="pt-1 font-bold text-[#8B261D] flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" />
                  {ord.motorista || 'En camino'}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function MotoristaView({ ordenesInternas, onConfirmarEntrega }) {
  const [confirmOrder, setConfirmOrder] = useState(null);
  const [recibioNombre, setRecibioNombre] = useState('');
  const [efectivoCobrado, setEfectivoCobrado] = useState(true);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && confirmOrder) setConfirmOrder(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmOrder]);

  const enRuta = useMemo(
    () => (ordenesInternas || []).filter((o) => o.estado === 'en_camino'),
    [ordenesInternas]
  );

  const entregadosHoy = useMemo(
    () => (ordenesInternas || []).filter((o) => o.estado === 'entregado').slice(0, 6),
    [ordenesInternas]
  );

  const openDeliveryModal = (orden) => {
    setConfirmOrder(orden);
    setRecibioNombre('');
    setEfectivoCobrado(orden.metodoPago === 'Efectivo');
  };

  const handleCompleteDelivery = (e) => {
    e.preventDefault();
    if (!confirmOrder) return;
    const receptor = recibioNombre.trim() || confirmOrder.cliente;
    onConfirmarEntrega(confirmOrder, {
      recibioPor: receptor,
      efectivoCobrado: confirmOrder.metodoPago === 'Efectivo' ? efectivoCobrado : null,
    });
    setConfirmOrder(null);
  };

  return (
    <div className="space-y-5">
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base">
            Entregas asignadas en ruta ({enRuta.length})
          </h2>
          <p className="text-xs text-gray-500">
            Al entregar, registra quién recibió el pedido (indispensable en centros educativos, empresas y mayoristas) y confirma cobro si es en efectivo.
          </p>
        </div>

        {enRuta.length === 0 ? (
          <div className="p-8 rounded-xl bg-stone-50 border border-stone-200 text-center text-xs text-gray-500">
            No tienes entregas pendientes en camino. Los pedidos despachados aparecerán aquí al instante.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {enRuta.map((ord) => {
              const esEfectivo = ord.metodoPago === 'Efectivo';
              return (
                <div
                  key={ord.id}
                  className="rounded-2xl border-2 border-[#1B4332] bg-white p-4 space-y-3 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-black text-base text-gray-900">
                        Orden #{ord.numero}
                      </span>
                      <div className="text-xs font-bold text-gray-800 mt-0.5">{ord.cliente}</div>
                      <div className="text-[11px] text-gray-500">{ord.canal}</div>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-base text-[#1B4332]">
                        {formatL2(ord.total)}
                      </span>
                      <span
                        className={`block text-[11px] font-bold ${
                          esEfectivo ? 'text-[#8B261D]' : 'text-emerald-700'
                        }`}
                      >
                        {esEfectivo ? 'COBRAR EN EFECTIVO' : ord.metodoPago}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1.5">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-[#8B261D] shrink-0 mt-0.5" />
                      <span className="font-semibold text-gray-800">{ord.direccion}</span>
                    </div>
                    {ord.telefono && (
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{ord.telefono}</span>
                      </div>
                    )}
                    <div className="pt-1 border-t border-stone-200 text-[11px] text-gray-600">
                      Repartidor: <strong>{ord.motorista || 'Asignado'}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openDeliveryModal(ord)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Marcar entregado
                    </button>
                    <a
                      href={
                        ord.ubicacionGps
                          ? ord.ubicacionGps
                          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${ord.direccion || ''}, Tegucigalpa, Honduras`
                            )}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                        ord.ubicacionGps
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                          : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200'
                      }`}
                      title={ord.ubicacionGps ? 'Abrir pin GPS exacto en Google Maps' : 'Buscar dirección en Google Maps'}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      {ord.ubicacionGps ? 'GPS Maps' : 'Maps'}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={`https://wa.me/${(ord.telefono || '').replace(/\D/g, '') || '50495800389'}?text=${encodeURIComponent(
                        `Hola ${ord.cliente}, soy el repartidor de Arte y Pizza. Ya voy llegando con tu orden #${ord.numero}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center gap-1"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Avisar
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently delivered */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2.5">
        <h3 className="font-extrabold text-gray-900 text-sm">
          Últimas entregas cerradas ({entregadosHoy.length})
        </h3>
        {entregadosHoy.length === 0 ? (
          <p className="text-xs text-gray-500">Aún no se han cerrado entregas en este turno.</p>
        ) : (
          <div className="divide-y divide-stone-100 text-xs">
            {entregadosHoy.map((ord) => (
              <div key={ord.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-gray-900">Orden #{ord.numero}</span> —{' '}
                  <span className="font-semibold text-gray-700">{ord.cliente}</span>
                  {ord.recibioPor && (
                    <span className="ml-2 text-emerald-700 font-semibold">
                      · Recibió: {ord.recibioPor}
                    </span>
                  )}
                </div>
                <span className="font-bold text-gray-600">{formatL2(ord.total)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Delivery Confirmation Modal */}
      {confirmOrder && (
        <div
          onClick={() => setConfirmOrder(null)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-2xl p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#1B4332]" />
                Confirmar entrega — Orden #{confirmOrder.numero}
              </h3>
              <button onClick={() => setConfirmOrder(null)} className="text-gray-500">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCompleteDelivery} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Nombre de quien recibe el pedido
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={recibioNombre}
                    onChange={(e) => setRecibioNombre(e.target.value)}
                    placeholder="Ej. Recepción / Portería / Nombre"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-stone-300"
                  />
                  <button
                    type="button"
                    onClick={() => setRecibioNombre(confirmOrder.cliente)}
                    className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-gray-800 text-[11px] font-bold shrink-0"
                  >
                    Recibió el titular
                  </button>
                </div>
              </div>

              {confirmOrder.metodoPago === 'Efectivo' && (
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={efectivoCobrado}
                    onChange={(e) => setEfectivoCobrado(e.target.checked)}
                  />
                  <DollarSign className="w-4 h-4 text-emerald-700 shrink-0" />
                  Confirmo que recibí el pago en efectivo ({formatL2(confirmOrder.total)})
                </label>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-stone-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold"
                >
                  Cerrar entrega
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
