import React, { useState, useMemo } from 'react';
import {
  History,
  Search,
  Printer,
  FileText,
  Clock,
  Sliders,
  PlayCircle,
  Eraser,
  Users,
  Truck,
  Plus,
  Trash2,
  ShieldCheck,
  KeyRound,
  Save,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  CANALES,
  formatL2,
  imprimirTicketCliente,
  imprimirComandaCocina,
} from '../data/initialData';
import ConfirmModal from './ConfirmModal';

export function HistorialView({ ordenesInternas }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCanal, setFiltroCanal] = useState('Todos');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const filtered = useMemo(() => {
    return (ordenesInternas || []).filter((o) => {
      if (filtroCanal !== 'Todos' && o.canal !== filtroCanal) return false;
      if (filtroEstado !== 'Todos' && o.estado !== filtroEstado) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase();
        const numStr = String(o.numero || o.id || '').toLowerCase();
        return (
          numStr.includes(q) ||
          (o.cliente || '').toLowerCase().includes(q) ||
          (o.telefono || '').toLowerCase().includes(q) ||
          (o.referenciaPago || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [ordenesInternas, busqueda, filtroCanal, filtroEstado]);

  const totalFiltrado = useMemo(
    () =>
      filtered
        .filter((o) => o.estado !== 'cancelado')
        .reduce((acc, o) => acc + Number(o.total || 0), 0),
    [filtered]
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
            <History className="w-5 h-5 text-[#1B4332]" />
            Historial completo de órdenes ({filtered.length})
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Busca cualquier pedido por número, cliente, teléfono o referencia bancaria para consultar detalles o reimprimir ticket/comanda.
          </p>
        </div>
        <div className="text-right">
          <span className="text-[11px] text-gray-500 block">Suma válida filtrada</span>
          <strong className="text-base font-black text-[#1B4332]">{formatL2(totalFiltrado)}</strong>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por # orden, nombre del cliente, teléfono o referencia..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={filtroCanal}
            onChange={(e) => setFiltroCanal(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold"
          >
            <option value="Todos">Todos los canales</option>
            {CANALES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold"
          >
            <option value="Todos">Todos los estados</option>
            <option value="en_cocina">En cocina</option>
            <option value="listo">Listo</option>
            <option value="en_camino">En camino</option>
            <option value="entregado">Entregado</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-xs text-gray-500">
          No se encontraron órdenes con esos filtros. Si el sistema está en <strong>Modo Empresa (en blanco)</strong>, las órdenes aparecerán aquí conforme factures en Caja o recibas pedidos del Menú.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-stone-50 border-b border-stone-200 text-gray-600">
                <tr>
                  <th className="py-3 px-4">Orden / Fecha</th>
                  <th className="py-3 px-4">Cliente y Canal</th>
                  <th className="py-3 px-4">Productos</th>
                  <th className="py-3 px-4">Pago / Ciclo</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((ord) => {
                  const estadoColor =
                    ord.estado === 'entregado'
                      ? 'bg-emerald-100 text-emerald-800'
                      : ord.estado === 'cancelado'
                      ? 'bg-red-100 text-red-800'
                      : ord.estado === 'en_camino'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-900';

                  return (
                    <tr key={ord.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 align-top">
                        <div className="font-black text-gray-900">#{ord.numero || ord.id}</div>
                        <div className="text-[11px] text-gray-500">
                          {ord.fecha} {ord.hora}
                        </div>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${estadoColor}`}
                        >
                          {(ord.estado || '').replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="font-bold text-gray-900">{ord.cliente}</div>
                        <div className="text-[11px] text-gray-500">{ord.canal}</div>
                        {ord.recibioPor && (
                          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            Recibió: {ord.recibioPor}
                          </div>
                        )}
                        {ord.motivoCancelacion && (
                          <div className="text-[10px] text-red-700 font-semibold mt-0.5">
                            Cancelado: {ord.motivoCancelacion}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top max-w-xs">
                        {(ord.items || []).map((it, i) => (
                          <div key={i} className="text-[11px] text-gray-700">
                            <strong>{it.cantidad}x</strong> {it.nombre} ({it.tamano})
                          </div>
                        ))}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="font-semibold text-gray-800">{ord.metodoPago}</div>
                        {ord.referenciaPago && (
                          <div className="text-[10px] font-mono text-gray-500">
                            Ref: {ord.referenciaPago}
                          </div>
                        )}
                        {ord.tiempoTotalMin ? (
                          <div className="text-[10px] text-indigo-700 font-bold flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            Ciclo: {ord.tiempoTotalMin} min
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 px-4 align-top text-right font-extrabold text-gray-900">
                        {formatL2(ord.total)}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => imprimirTicketCliente(ord)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-gray-800 text-[11px] font-bold flex items-center gap-1"
                            title="Reimprimir ticket con precios"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Ticket
                          </button>
                          <button
                            type="button"
                            onClick={() => imprimirComandaCocina(ord)}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-gray-800 text-[11px] font-bold flex items-center gap-1"
                            title="Reimprimir comanda sin precios"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Comanda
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
    </div>
  );
}

export function AdminView({
  configSistema,
  onSaveConfigSistema,
  onCargarSimulacion,
  onDejarEnBlanco,
  showToast,
}) {
  const [capacidad, setCapacidad] = useState(String(configSistema.capacidadDiaria || 200));
  const [accesoRapido, setAccesoRapido] = useState(Boolean(configSistema.accesoRapidoDemo));
  const [newDriver, setNewDriver] = useState('');
  const [userDrafts, setUserDrafts] = useState(() =>
    (configSistema.usuarios || []).map((u) => ({ ...u }))
  );
  const [confirmState, setConfirmState] = useState(null);

  const motoristas = configSistema.motoristas || [];
  const esSimulacion = configSistema.modoSistema === 'simulacion';

  const requestSaveGeneral = (e) => {
    e.preventDefault();
    const capNum = Math.max(20, parseInt(capacidad, 10) || 200);
    setConfirmState({
      title: 'Confirmar cambios de operación',
      message: '¿Deseas guardar estos parámetros operativos en Firebase para todos los usuarios?',
      detail: `Capacidad diaria: ${capNum} pizzas/cajas · Acceso rápido demo: ${
        accesoRapido ? 'Activado (ideal para clase)' : 'Desactivado (exige usuario y clave reales)'
      }`,
      confirmText: 'Sí, guardar cambios',
      variant: 'primary',
      onConfirm: () => {
        onSaveConfigSistema({
          ...configSistema,
          capacidadDiaria: capNum,
          accesoRapidoDemo: accesoRapido,
        });
        setConfirmState(null);
      },
    });
  };

  const handleAddDriver = (e) => {
    e.preventDefault();
    const clean = newDriver.trim();
    if (!clean) {
      showToast('Escribe el nombre del motorista o vehículo', 'warning');
      return;
    }
    if (motoristas.includes(clean)) {
      showToast('Ese repartidor ya está en la lista', 'warning');
      return;
    }
    onSaveConfigSistema({
      ...configSistema,
      motoristas: [...motoristas, clean],
    });
    setNewDriver('');
  };

  const requestDeleteDriver = (driverName) => {
    if (motoristas.length <= 1) {
      showToast('Debe quedar al menos un repartidor activo', 'warning');
      return;
    }
    setConfirmState({
      title: 'Eliminar repartidor / ruta',
      message: '¿Seguro que deseas quitar este repartidor de las opciones de Despacho?',
      detail: driverName,
      confirmText: 'Sí, eliminar',
      variant: 'danger',
      onConfirm: () => {
        onSaveConfigSistema({
          ...configSistema,
          motoristas: motoristas.filter((m) => m !== driverName),
        });
        setConfirmState(null);
      },
    });
  };

  const requestSaveUsers = (e) => {
    e.preventDefault();
    const anyEmpty = userDrafts.some((u) => !u.nombre.trim() || !u.clave.trim());
    if (anyEmpty) {
      showToast('Ningún usuario puede tener nombre o contraseña en blanco', 'warning');
      return;
    }
    setConfirmState({
      title: 'Actualizar usuarios y contraseñas',
      message:
        'Se actualizarán los nombres y claves de acceso en Firebase. Los empleados deberán usar estas claves al cambiar de usuario.',
      detail: userDrafts.map((u) => `${u.badge}: ${u.nombre} (usuario: ${u.usuario})`).join(' · '),
      confirmText: 'Confirmar y actualizar',
      variant: 'warning',
      onConfirm: () => {
        onSaveConfigSistema({
          ...configSistema,
          usuarios: userDrafts.map((u) => ({
            ...u,
            nombre: u.nombre.trim(),
            clave: u.clave.trim(),
          })),
        });
        setConfirmState(null);
      },
    });
  };

  const requestLoadSimulation = () => {
    setConfirmState({
      title: 'Cargar simulación de clase',
      message:
        'Esta acción cargará un escenario completo en Firebase (pedido nuevo online, órdenes en cocina/listo/entregado, clientes de ejemplo, evento en vivo, lote mayorista, cuentas con mora, encuestas y reclamos) para tu presentación.',
      detail:
        'Reemplazará los registros operativos actuales con los datos de simulación (tu Menú y contraseñas no se borran).',
      confirmText: 'Sí, cargar simulación',
      variant: 'warning',
      onConfirm: () => {
        onCargarSimulacion();
        setConfirmState(null);
      },
    });
  };

  const requestWipeBlank = () => {
    setConfirmState({
      title: 'Dejar sistema en blanco (Modo Empresa)',
      message:
        'Se eliminarán TODOS los pedidos online, órdenes internas, clientes, cuentas por cobrar, fallas, encuestas, reclamos y cierres de caja en Firebase para iniciar desde cero en operación real.',
      detail:
        'Acción irreversible. Se conservarán tu catálogo de Menú y Promociones, tus insumos base, motoristas y contraseñas.',
      confirmText: 'Sí, dejar en blanco',
      variant: 'danger',
      onConfirm: () => {
        onDejarEnBlanco();
        setConfirmState(null);
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                esSimulacion
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {esSimulacion ? 'MODO SIMULACIÓN DE CLASE' : 'MODO EMPRESA (PRODUCCIÓN REAL)'}
            </span>
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#1B4332]" />
              Administración del sistema y control de datos
            </h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Cambia entre datos de simulación para exponer y el sistema en blanco para entregar a Arte y Pizza. Todas las acciones críticas piden confirmación.
          </p>
        </div>
      </div>

      {/* Mode Switcher Cards: Simulación de Clase vs En Blanco (Modo Empresa) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-amber-50/60 rounded-2xl border-2 border-amber-300 p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
              <PlayCircle className="w-5 h-5 text-amber-700" />
              Modo Presentación: Simulación de Clase
            </div>
            <p className="text-xs text-amber-950/80 leading-relaxed">
              Llena la base de datos de Firebase en un clic con pedidos online, órdenes en cocina/despacho, clientes reales de ejemplo, un evento en vivo, un lote B2B, cuentas vencidas y encuestas para demostrar todo frente al ingeniero.
            </p>
          </div>
          <button
            type="button"
            onClick={requestLoadSimulation}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition"
          >
            <PlayCircle className="w-4 h-4" />
            Cargar simulación de clase
          </button>
        </div>

        <div className="bg-white rounded-2xl border-2 border-red-200 p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-red-800 font-extrabold text-sm">
              <Eraser className="w-5 h-5 text-red-600" />
              Modo Empresa: Dejar sistema en blanco
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Borra todos los pedidos de prueba, clientes falsos, cobros, fallas, encuestas y cierres para que <strong>Arte y Pizza</strong> empiece a trabajar desde cero con datos 100 % reales (mantiene su catálogo de pizzas e insumos base).
            </p>
          </div>
          <button
            type="button"
            onClick={requestWipeBlank}
            className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition"
          >
            <Eraser className="w-4 h-4" />
            Dejar sistema en blanco (Modo Empresa)
          </button>
        </div>
      </div>

      {/* General Settings + Motoristas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={requestSaveGeneral}
          className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4"
        >
          <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
            Parámetros operativos y seguridad de acceso
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Capacidad diaria máxima en Agenda (pizzas/cajas por día)
              </label>
              <input
                type="number"
                min="20"
                max="2000"
                value={capacidad}
                onChange={(e) => setCapacidad(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-extrabold"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={accesoRapido}
                onChange={(e) => setAccesoRapido(e.target.checked)}
                className="mt-0.5"
              />
              <div>
                <span className="font-bold text-gray-900 block">
                  Permitir cambio rápido de puesto en 1 clic (Modo Demostración)
                </span>
                <span className="text-[11px] text-gray-500">
                  Desactívalo cuando la empresa la use en producción real para que cada empleado deba escribir su usuario y contraseña.
                </span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            Guardar parámetros
          </button>
        </form>

        {/* Drivers Management */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4">
          <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#8B261D]" />
            Repartidores y vehículos de despacho ({motoristas.length})
          </h3>

          <form onSubmit={handleAddDriver} className="flex gap-2 text-xs">
            <input
              type="text"
              value={newDriver}
              onChange={(e) => setNewDriver(e.target.value)}
              placeholder="Ej. Carlos Ruiz (Moto 03)"
              className="flex-1 px-3 py-2 rounded-xl border border-stone-300"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#8B261D] hover:bg-[#731F17] text-white font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Agregar
            </button>
          </form>

          <div className="space-y-2 max-h-52 overflow-y-auto pr-1 text-xs">
            {motoristas.map((m) => (
              <div
                key={m}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-stone-50 border border-stone-200"
              >
                <span className="font-semibold text-gray-800">{m}</span>
                <button
                  type="button"
                  onClick={() => requestDeleteDriver(m)}
                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700"
                  title="Eliminar repartidor"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Users & Passwords */}
      <form
        onSubmit={requestSaveUsers}
        className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#1B4332]" />
              Equipo de trabajo y contraseñas por puesto (sincronizado en Firebase)
            </h3>
            <p className="text-xs text-gray-500">
              Cambia el nombre del encargado o su clave (por defecto <code>123</code>) antes de entregar la app a la pizzería.
            </p>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-extrabold flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Guardar equipo y claves
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {userDrafts.map((u, idx) => (
            <div
              key={u.id}
              className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#1B4332]">{u.badge}</span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-stone-200 text-gray-600">
                  usuario: {u.usuario}
                </span>
              </div>
              <div className="text-[11px] text-gray-500">{u.puesto}</div>
              <div>
                <label className="block text-[10px] font-bold text-gray-600 mb-0.5">
                  Nombre del responsable
                </label>
                <input
                  type="text"
                  value={u.nombre}
                  onChange={(e) => {
                    const val = e.target.value;
                    setUserDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, nombre: val } : item))
                    );
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-600 mb-0.5">
                  Contraseña de acceso
                </label>
                <input
                  type="text"
                  value={u.clave}
                  onChange={(e) => {
                    const val = e.target.value;
                    setUserDrafts((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, clave: val } : item))
                    );
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white font-mono font-bold"
                />
              </div>
            </div>
          ))}
        </div>
      </form>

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
