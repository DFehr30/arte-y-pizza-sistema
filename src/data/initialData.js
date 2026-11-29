export const DEFAULT_FIREBASE_URL = 'https://arte-y-pizza-default-rtdb.firebaseio.com';
export const WHATSAPP_TIENDA = '50495800389';
export const TELEFONO_VISIBLE = '+504 9580-0389';

export const LS_KEYS = {
  FB_URL: 'arte_y_pizza_firebase_url',
  MENU_URL: 'arte_y_pizza_menu_public_url_v3',
  ORDERS_ONLINE: 'arte_y_pizza_pedidos_online_v2',
  ORDERS_INTERNAL: 'arte_y_pizza_ordenes_internas_v3',
  CATALOGO: 'arte_y_pizza_catalogo_v3',
  CLIENTES: 'arte_y_pizza_clientes_v3',
  INVENTARIO: 'arte_y_pizza_inventario_v3',
  COBRANZA: 'arte_y_pizza_cobranza_v3',
  FALLAS: 'arte_y_pizza_fallas_v3',
  ENCUESTAS: 'arte_y_pizza_encuestas_v3',
  LIMPIEZA: 'arte_y_pizza_limpieza_v3',
  RECLAMOS: 'arte_y_pizza_reclamos_crm_v31',
  CIERRES: 'arte_y_pizza_cierres_caja_v32',
  CONFIG_SISTEMA: 'arte_y_pizza_config_sistema_v40',
  CONFIG_TIENDA: 'arte_y_pizza_config_tienda_v42',
  CUPONES: 'arte_y_pizza_cupones_v42',
};

export const CHANNEL_NAME = 'arte_y_pizza_sync_v3';

export const CANALES = [
  'Particular',
  'Centro educativo contado',
  'Centro educativo crédito',
  'Empresa',
  'Mayorista',
  'PedidosYa',
  'Evento en vivo',
];

export const METODOS_PAGO = [
  'Efectivo',
  'Transferencia bancaria',
  'Tarjeta (POS)',
  'Crédito (1 semana)',
  'Crédito (2-6 semanas)',
  'Pago en App (PedidosYa)',
  'Anticipo 50% + Saldo',
];

export const MOTIVOS_CANCELACION = [
  'Cliente no respondió para confirmar',
  'Pago o transferencia no verificado',
  'Solicitud duplicada',
  'Cliente solicitó cancelar',
  'Fuera de zona de cobertura',
];

export const CAUSAS_FALLAS = [
  'Sobrecocción / borde quemado',
  'Ingrediente equivocado en armada',
  'Empaque o caja dañada',
  'Retraso en preparación (>15 min)',
  'Insumo rechazado al proveedor',
  'Error en datos de entrega',
];

export const ROLES_DEMO = [
  {
    id: 'gerencia',
    usuario: 'gerencia',
    clave: '123',
    nombre: 'Francisco Javier Lanza',
    puesto: 'Gerente general',
    badge: 'Gerencia',
    tabs: ['resumen', 'caja', 'agenda', 'menu_promos', 'cocina', 'despacho', 'motorista', 'clientes', 'inventario', 'cobros', 'historial', 'admin'],
    defaultTab: 'resumen',
  },
  {
    id: 'operaciones',
    usuario: 'operaciones',
    clave: '123',
    nombre: 'Francisco Alejandro Lanza',
    puesto: 'Coordinador de operaciones y finanzas',
    badge: 'Operaciones',
    tabs: ['resumen', 'caja', 'agenda', 'menu_promos', 'cocina', 'despacho', 'clientes', 'inventario', 'cobros', 'historial', 'admin'],
    defaultTab: 'resumen',
  },
  {
    id: 'ventas',
    usuario: 'ventas',
    clave: '123',
    nombre: 'Sofía Hernández',
    puesto: 'Jefa de ventas (control de pedidos)',
    badge: 'Ventas / Caja',
    tabs: ['caja', 'agenda', 'menu_promos', 'despacho', 'clientes', 'cobros', 'historial'],
    defaultTab: 'caja',
  },
  {
    id: 'cocina',
    usuario: 'cocina',
    clave: '123',
    nombre: 'Marco Antonio Cruz',
    puesto: 'Jefe de cocina',
    badge: 'Cocina',
    tabs: ['cocina', 'agenda', 'inventario'],
    defaultTab: 'cocina',
  },
  {
    id: 'motorista',
    usuario: 'motorista',
    clave: '123',
    nombre: 'Kevin Josué Mejía',
    puesto: 'Repartidor a domicilio',
    badge: 'Motorista',
    tabs: ['motorista'],
    defaultTab: 'motorista',
  },
];

export const MOTORISTAS = [
  'Kevin Josué Mejía (Moto 01)',
  'Luis Fernando Paz (Moto 02)',
  'Ruta Educativa Directa (Vehículo)',
  'Camión Refrigerado (Lotes Mayoristas)',
  'Motorista PedidosYa (App)',
];

export const DEFAULT_CATALOGO = [
  {
    id: 'combo_duo',
    nombre: '2 Pizzas Personales (8")',
    descripcion: 'Dos pizzas artesanales de 8" recién horneadas con masa artesanal. Ideales para compartir.',
    categoria: 'Promos',
    imagen: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 142,
    masVendido: true,
    descuentoPct: 25,
    disponible: true,
    oculto: false,
    esCombo: true,
    precios: { Único: 310 },
    especialidades: [
      'Pepperoni y Margarita',
      'Doble Pepperoni',
      'Jamón y Pollo con Hongos',
      'Especial Saludable y Margarita',
    ],
  },
  {
    id: 'combo_familiar',
    nombre: 'Combo Familiar Arte y Pizza',
    descripcion: '1 Pizza Familiar (12") + 1 Pizza Personal (8") + Pan con ajo artesanal recién horneado.',
    categoria: 'Combos',
    imagen: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 96,
    masVendido: true,
    descuentoPct: 20,
    disponible: true,
    oculto: false,
    esCombo: true,
    precios: { Único: 450 },
    especialidades: [
      'Suprema (12") + Margarita (8")',
      'Pepperoni (12") + Cuatro Quesos (8")',
      'Pollo y Hongos (12") + Pepperoni (8")',
    ],
  },
  {
    id: 'pepperoni',
    nombre: 'Pepperoni de la Casa',
    descripcion: 'Generosa capa de pepperoni dorado sobre mozzarella fundida, salsa natural y borde crujiente.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 215,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 165, '10"': 235, '12"': 315 },
  },
  {
    id: 'margarita',
    nombre: 'Margarita Artesanal',
    descripcion: 'Masa artesanal recién estirada, salsa de tomate natural, mozzarella fresca y hojas de albahaca.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 88,
    masVendido: false,
    descuentoPct: 15,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 145, '10"': 210, '12"': 285 },
  },
  {
    id: 'suprema',
    nombre: 'Suprema Arte y Pizza',
    descripcion: 'Pepperoni, jamón, carne sazonada, chile dulce, cebolla y hongos frescos sobre mozzarella.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 134,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 185, '10"': 265, '12"': 350 },
  },
  {
    id: 'pollo_hongos',
    nombre: 'Pollo y Hongos',
    descripcion: 'Pechuga de pollo horneada, hongos laminados, queso mozzarella y un toque de orégano.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=640&q=80',
    rating: 4.7,
    resenas: 64,
    masVendido: false,
    descuentoPct: 10,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 175, '10"': 250, '12"': 330 },
  },
  {
    id: 'cuatro_quesos',
    nombre: 'Cuatro Quesos',
    descripcion: 'Mezcla cremosa de mozzarella, parmesano, provolone y queso cheddar suave.',
    categoria: 'Especiales',
    imagen: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=640&q=80',
    rating: 4.6,
    resenas: 53,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 170, '10"': 245, '12"': 325 },
  },
  {
    id: 'saludable',
    nombre: 'Especial Saludable',
    descripcion: 'Receta ligera baja en grasa y sal con vegetales frescos y mozzarella seleccionada.',
    categoria: 'Pizzas clásicas',
    imagen: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 71,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: false,
    precios: { '8"': 155, '10"': 220, '12"': 295 },
  },
  {
    id: 'extra_pan_ajo',
    nombre: 'Pan con ajo artesanal',
    descripcion: 'Porción de 6 piezas de pan artesanal horneado con mantequilla de ajo, orégano y parmesano.',
    categoria: 'Extras y Acompañamientos',
    imagen: 'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 84,
    masVendido: true,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: true,
    esExtra: true,
    precios: { Único: 85 },
    especialidades: ['Tradicional (6 piezas)', 'Con queso mozzarella gratinado'],
  },
  {
    id: 'extra_palitos_queso',
    nombre: 'Palitos de queso mozzarella',
    descripcion: 'Crujientes tiras de masa artesanal cubiertas con mozzarella fundida, acompañadas de salsa marinara.',
    categoria: 'Extras y Acompañamientos',
    imagen: 'https://images.unsplash.com/photo-1548340748-6d2b7d7da280?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 67,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: true,
    esExtra: true,
    precios: { Único: 115 },
    especialidades: ['Orden regular (8 palitos)'],
  },
  {
    id: 'extra_salsa_marinara',
    nombre: 'Salsa marinara extra',
    descripcion: 'Porción adicional de nuestra salsa natural de tomate sazonada con especias italianas.',
    categoria: 'Extras y Acompañamientos',
    imagen: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=640&q=80',
    rating: 4.8,
    resenas: 41,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: true,
    esExtra: true,
    precios: { Único: 30 },
    especialidades: ['Envase 4 oz'],
  },
  {
    id: 'extra_dip_ajo',
    nombre: 'Dip de mantequilla con ajo',
    descripcion: 'Aderezo cremoso de mantequilla con ajo y perejil ideal para los bordes de tu pizza.',
    categoria: 'Extras y Acompañamientos',
    imagen: 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=640&q=80',
    rating: 4.9,
    resenas: 59,
    masVendido: false,
    descuentoPct: 0,
    disponible: true,
    oculto: false,
    esCombo: true,
    esExtra: true,
    precios: { Único: 25 },
    especialidades: ['Envase 3 oz'],
  },
];

export const DEFAULT_CLIENTES = [
  {
    id: 'cli_1',
    nombre: 'Escuela Bilingüe Del Valle',
    canal: 'Centro educativo crédito',
    contacto: 'Lic. Ana Morales',
    telefono: '+504 9580-0389',
    direccion: 'Col. Lomas del Guijarro, Tegucigalpa',
    rtn: '08019002145678',
    plazoCredito: '1 semana',
    notas: 'Empaque individual pieza por pieza. Entrega 9:30 AM.',
  },
  {
    id: 'cli_2',
    nombre: 'Instituto Técnico Hondureño',
    canal: 'Centro educativo contado',
    contacto: 'Prof. Ricardo Flores',
    telefono: '+504 9812-4420',
    direccion: 'Blvd. Suyapa, Tegucigalpa',
    rtn: '08019009881122',
    plazoCredito: 'Contado',
    notas: 'Receta saludable baja en sal, empaque individual.',
  },
  {
    id: 'cli_3',
    nombre: 'Grupo Financiero Atlántida (Oficina Principal)',
    canal: 'Empresa',
    contacto: 'Ing. Valeria Castro',
    telefono: '+504 9945-1102',
    direccion: 'Torre Corporativa, Blvd. Morazán',
    rtn: '08019004567890',
    plazoCredito: 'Transferencia / Contado',
    notas: 'Almuerzos de capacitación. Emitir factura con RTN.',
  },
  {
    id: 'cli_4',
    nombre: 'Constructora Maya S.A.',
    canal: 'Empresa',
    contacto: 'Lic. Jorge Valladares',
    telefono: '+504 9731-6504',
    direccion: 'Col. Palmira, Edificio Ejecutivo',
    rtn: '08019011223344',
    plazoCredito: 'Transferencia / Contado',
    notas: 'Reuniones de viernes al mediodía.',
  },
  {
    id: 'cli_5',
    nombre: 'Estaciones Uno / Tiendas Pronto',
    canal: 'Mayorista',
    contacto: 'Compras Regionales',
    telefono: '+504 2239-8800',
    direccion: 'Centro de Distribución, Anillo Periférico',
    rtn: '08019995123456',
    plazoCredito: '2 a 6 semanas',
    notas: 'Lotes congelados precocinados (~220 cajas). Programar 3 días antes.',
  },
  {
    id: 'cli_6',
    nombre: 'Carlos Alberto Mendoza',
    canal: 'Particular',
    contacto: 'Carlos Mendoza',
    telefono: '+504 9580-0389',
    direccion: 'Col. Florencia Norte, Casa #14',
    rtn: '',
    plazoCredito: 'Contado',
    notas: 'Cliente frecuente fines de semana.',
  },
];

export const DEFAULT_INVENTARIO = [
  {
    id: 'inv_1',
    nombre: 'Harina de trigo (Panadero / Las Rosas)',
    area: 'Bodega',
    unidad: 'Sacos (50 lb)',
    stock: 14,
    minimo: 6,
    proveedor: 'Indalcen',
    proveedorAlterno: 'Molino Harinero Sula (Plan B)',
  },
  {
    id: 'inv_2',
    nombre: 'Queso mozzarella rallado/bloque',
    area: 'Congelador',
    unidad: 'Bloques (5 lb)',
    stock: 9,
    minimo: 10,
    proveedor: 'PriceSmart',
    proveedorAlterno: 'Lácteos Leyde / Distribuidora Central (Plan B)',
  },
  {
    id: 'inv_3',
    nombre: 'Pepperoni en rodajas',
    area: 'Congelador',
    unidad: 'Paquetes (2 lb)',
    stock: 12,
    minimo: 5,
    proveedor: 'PriceSmart',
    proveedorAlterno: 'Embutidos Delicia (Plan B)',
  },
  {
    id: 'inv_4',
    nombre: 'Salsa de tomate natural / pasta',
    area: 'Bodega',
    unidad: 'Latas #10',
    stock: 18,
    minimo: 8,
    proveedor: 'Indalcen',
    proveedorAlterno: 'Distribuidora Solís (Plan B)',
  },
  {
    id: 'inv_5',
    nombre: 'Cajas de cartón 8" (Personal)',
    area: 'Estante',
    unidad: 'Unidades',
    stock: 180,
    minimo: 80,
    proveedor: 'Empaques Industriales HN',
    proveedorAlterno: 'Cartonera Nacional (Plan B)',
  },
  {
    id: 'inv_6',
    nombre: 'Cajas de cartón 10" y 12"',
    area: 'Estante',
    unidad: 'Unidades',
    stock: 65,
    minimo: 90,
    proveedor: 'Empaques Industriales HN',
    proveedorAlterno: 'Cartonera Nacional (Plan B)',
  },
];

const nowMs = Date.now();
export const DEFAULT_ORDERS_INTERNAL = [
  {
    id: 'ORD-107',
    numero: 107,
    onlineId: 'WEB-401',
    canal: 'Particular',
    modalidadEntrega: 'domicilio',
    esProgramado: false,
    cliente: 'Carlos Alberto Mendoza',
    telefono: '+504 9580-0389',
    direccion: 'Col. Florencia Norte, Casa #14',
    rtn: '',
    metodoPago: 'Efectivo',
    referenciaPago: '',
    pagoVerificado: true,
    notas: 'Entregado a tiempo',
    items: [
      { nombre: 'Pepperoni de la Casa', tamano: '12"', cantidad: 1, precio: 315 },
      { nombre: 'Margarita Artesanal', tamano: '8"', cantidad: 1, precio: 123 },
    ],
    subtotal: 438,
    isv: 65.7,
    total: 503.7,
    estado: 'entregado',
    creadoEn: nowMs - 85 * 60 * 1000,
    listoEn: nowMs - 74 * 60 * 1000,
    despachadoEn: nowMs - 71 * 60 * 1000,
    entregadoEn: nowMs - 55 * 60 * 1000,
    tiempoCocinaMin: 11,
    tiempoEntregaMin: 16,
    tiempoTotalMin: 30,
    cajasDescontadas: true,
    recibioPor: 'Carlos Alberto Mendoza',
    hora: new Date(nowMs - 85 * 60 * 1000).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
    fecha: new Date().toLocaleDateString('es-HN'),
    motorista: 'Kevin Josué Mejía (Moto 01)',
  },
  {
    id: 'ORD-108',
    numero: 108,
    onlineId: null,
    canal: 'Particular',
    modalidadEntrega: 'domicilio',
    esProgramado: false,
    cliente: 'María Fernanda López',
    telefono: '+504 9580-0389',
    direccion: 'Col. Tepeyac, Calle Principal #22',
    ubicacionGps: 'https://www.google.com/maps?q=14.0885,-87.1912',
    rtn: '',
    metodoPago: 'Transferencia bancaria',
    referenciaPago: 'BAC-884120',
    pagoVerificado: true,
    notas: 'Sin cebolla en la Suprema',
    items: [
      { nombre: 'Suprema Arte y Pizza', tamano: '12"', cantidad: 1, precio: 350 },
      { nombre: 'Pepperoni de la Casa', tamano: '10"', cantidad: 1, precio: 235 },
    ],
    subtotal: 585,
    isv: 87.75,
    total: 672.75,
    estado: 'en_cocina',
    creadoEn: nowMs - 6 * 60 * 1000,
    hora: new Date(nowMs - 6 * 60 * 1000).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
    fecha: new Date().toLocaleDateString('es-HN'),
    motorista: '',
  },
  {
    id: 'ORD-109',
    numero: 109,
    onlineId: null,
    canal: 'Empresa',
    modalidadEntrega: 'recoger',
    esProgramado: false,
    cliente: 'Grupo Financiero Atlántida',
    telefono: '+504 9945-1102',
    direccion: 'Recoger en local (Arte y Pizza)',
    rtn: '08019004567890',
    metodoPago: 'Tarjeta (POS)',
    referenciaPago: '',
    pagoVerificado: true,
    notas: 'Factura con RTN lista para recoger',
    items: [
      { nombre: 'Combo Familiar Arte y Pizza', tamano: 'Pepperoni (12") + Cuatro Quesos (8")', cantidad: 2, precio: 360 },
    ],
    subtotal: 720,
    isv: 108,
    total: 828,
    estado: 'listo',
    creadoEn: nowMs - 14 * 60 * 1000,
    hora: new Date(nowMs - 14 * 60 * 1000).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
    fecha: new Date().toLocaleDateString('es-HN'),
    motorista: '',
  },
  {
    id: 'ORD-110',
    numero: 110,
    onlineId: null,
    canal: 'Centro educativo crédito',
    modalidadEntrega: 'domicilio',
    esProgramado: true,
    fechaProgramada: new Date(Date.now() + 1 * 86400000).toISOString().slice(0, 10),
    horaProgramada: '09:30',
    cliente: 'Escuela Bilingüe Del Valle',
    telefono: '+504 9580-0389',
    direccion: 'Col. Lomas del Guijarro',
    rtn: '08019002145678',
    metodoPago: 'Crédito (1 semana)',
    referenciaPago: '',
    pagoVerificado: true,
    notas: 'Empaque individual pieza por pieza · Entrega programada para recreo',
    items: [
      { nombre: 'Especial Saludable', tamano: '8"', cantidad: 35, precio: 155 },
    ],
    subtotal: 5425,
    isv: 813.75,
    total: 6238.75,
    estado: 'en_cocina',
    creadoEn: nowMs - 40 * 60 * 1000,
    hora: '08:15',
    fecha: new Date().toLocaleDateString('es-HN'),
    motorista: '',
  },
  {
    id: 'ORD-111',
    numero: 111,
    onlineId: null,
    canal: 'Evento en vivo',
    modalidadEntrega: 'domicilio',
    esProgramado: true,
    fechaProgramada: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    horaProgramada: '18:00',
    eventoTematica: 'Cumpleaños Tropical — Dorado y Verde',
    eventoAnticipoPagado: true,
    eventoAnticipoMonto: 4600,
    cliente: 'Familia Morales (Evento Privado)',
    telefono: '+504 9580-0389',
    direccion: 'Salón Hacienda El Trapiche, Tegucigalpa',
    rtn: '',
    metodoPago: 'Anticipo 50% + Saldo',
    referenciaPago: 'BAC-ANTICIPO-50',
    pagoVerificado: true,
    notas: 'Show cooking en vivo · Menú temático impreso en dorado y verde',
    items: [
      { nombre: 'Pepperoni de la Casa', tamano: '10"', cantidad: 20, precio: 235 },
      { nombre: 'Margarita Artesanal', tamano: '10"', cantidad: 15, precio: 210 },
    ],
    subtotal: 7850,
    isv: 1177.5,
    total: 9027.5,
    estado: 'en_cocina',
    creadoEn: nowMs - 30 * 60 * 1000,
    hora: '09:00',
    fecha: new Date().toLocaleDateString('es-HN'),
    motorista: '',
  },
  {
    id: 'ORD-112',
    numero: 112,
    onlineId: null,
    canal: 'Mayorista',
    modalidadEntrega: 'domicilio',
    esProgramado: true,
    fechaProgramada: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    horaProgramada: '07:00',
    cliente: 'Estaciones Uno / Tiendas Pronto',
    telefono: '+504 2239-8800',
    direccion: 'Centro de Distribución, Anillo Periférico',
    rtn: '08019995123456',
    metodoPago: 'Crédito (2-6 semanas)',
    referenciaPago: '',
    pagoVerificado: true,
    notas: 'Lote congelado precocinado marca blanca (210 cajas) · Camión refrigerado',
    items: [
      { nombre: 'Pepperoni de la Casa', tamano: '10"', cantidad: 120, precio: 210 },
      { nombre: 'Suprema Arte y Pizza', tamano: '10"', cantidad: 90, precio: 230 },
    ],
    subtotal: 45900,
    isv: 6885,
    total: 52785,
    estado: 'en_cocina',
    creadoEn: nowMs - 25 * 60 * 1000,
    hora: '09:10',
    fecha: new Date().toLocaleDateString('es-HN'),
    motorista: '',
  },
];

export const DEFAULT_COBRANZA = [
  {
    id: 'CXC-01',
    cliente: 'Escuela Bilingüe Del Valle',
    canal: 'Centro educativo crédito',
    telefono: '+504 9580-0389',
    factura: 'FAC-001-0452',
    monto: 6238.75,
    plazo: '1 semana',
    fechaVencimiento: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
    vencimiento: new Date(Date.now() - 5 * 86400000).toLocaleDateString('es-HN'),
    estado: 'Pendiente',
  },
  {
    id: 'CXC-02',
    cliente: 'Estaciones Uno / Tiendas Pronto',
    canal: 'Mayorista',
    telefono: '+504 2239-8800',
    factura: 'FAC-001-0439',
    monto: 48500.0,
    plazo: '2 a 6 semanas',
    fechaVencimiento: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    vencimiento: new Date(Date.now() + 2 * 86400000).toLocaleDateString('es-HN'),
    estado: 'Pendiente',
  },
  {
    id: 'CXC-03',
    cliente: 'Liquidación PedidosYa (Quincena)',
    canal: 'PedidosYa',
    telefono: '+504 9580-0389',
    factura: 'LIQ-PY-11',
    monto: 9420.5,
    plazo: '2 semanas',
    fechaVencimiento: new Date(Date.now() + 8 * 86400000).toISOString().slice(0, 10),
    vencimiento: new Date(Date.now() + 8 * 86400000).toLocaleDateString('es-HN'),
    estado: 'Por liquidar',
  },
];

export const DEFAULT_FALLAS = [
  {
    id: 'FAL-1',
    fecha: new Date().toLocaleDateString('es-HN'),
    hora: '11:20',
    orden: '#104',
    causa: 'Sobrecocción / borde quemado',
    detalle: 'Se repuso una pizza 10" antes de salir.',
    puesto: 'Jefe de cocina',
  },
];

export const DEFAULT_ENCUESTAS = [
  {
    orderId: 'WEB-401',
    numeroInterno: 105,
    cliente: 'Andrea Pavón',
    estrellas: 5,
    comentario: 'Llegó bien caliente y crujiente, excelente servicio.',
    fecha: new Date().toLocaleDateString('es-HN'),
    hora: '12:40',
    creadoEn: nowMs - 90 * 60 * 1000,
  },
  {
    orderId: 'WEB-402',
    numeroInterno: 106,
    cliente: 'Roberto Cáceres',
    estrellas: 4,
    comentario: 'Muy rica la pepperoni, tardó solo unos minutos extra.',
    fecha: new Date().toLocaleDateString('es-HN'),
    hora: '13:15',
    creadoEn: nowMs - 55 * 60 * 1000,
  },
];

export function cleanDbUrl(url) {
  if (!url) return '';
  return url.trim().replace(/\/+$/, '');
}

export function formatL(num) {
  const n = Number(num || 0);
  const hasDecimals = Math.abs(n - Math.round(n)) > 0.001;
  return `L ${n.toLocaleString('es-HN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatL2(num) {
  return `L ${Number(num || 0).toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function precioConDescuento(precioBase, descuentoPct) {
  const pct = Math.min(80, Math.max(0, Number(descuentoPct) || 0));
  if (!pct) return Number(precioBase || 0);
  return Math.round(Number(precioBase || 0) * (1 - pct / 100));
}

export function precioBaseMinimo(item) {
  const vals = Object.values(item.precios || {}).map(Number).filter((v) => v > 0);
  return vals.length ? Math.min(...vals) : 0;
}

export function minutosTranscurridos(creadoEn) {
  if (!creadoEn) return 0;
  return Math.max(0, Math.floor((Date.now() - creadoEn) / 60000));
}

export function imprimirComandaCocina(orden) {
  const rows = (orden.items || [])
    .map(
      (it) => `
      <tr>
        <td style="border:1px solid #000;padding:8px;text-align:center;font-weight:bold;font-size:16px;">${it.cantidad}</td>
        <td style="border:1px solid #000;padding:8px;font-size:15px;"><strong>${it.nombre}</strong></td>
        <td style="border:1px solid #000;padding:8px;text-align:center;font-size:15px;">${it.tamano}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
  <html lang="es"><head><meta charset="utf-8"><title>Comanda #${orden.numero || orden.id}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #000; background: #fff; padding: 20px; max-width: 480px; margin: 0 auto; }
    h1 { margin: 0; font-size: 20px; text-transform: uppercase; letter-spacing: 0.5px; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; }
    th { border: 1px solid #000; padding: 8px; text-align: left; font-size: 13px; background: #fff; }
    .meta { margin-top: 10px; font-size: 14px; line-height: 1.6; border-top: 2px solid #000; border-bottom: 2px solid #000; padding: 8px 0; }
    .notas { margin-top: 14px; border: 1px solid #000; padding: 10px; font-size: 14px; }
  </style></head><body>
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div>
        <h1>COMANDA DE COCINA — ARTE Y PIZZA</h1>
        <div style="font-size:12px;">Sin precios · Uso exclusivo de cocina</div>
      </div>
      <div style="font-size:22px;font-weight:bold;border:2px solid #000;padding:4px 10px;">#${orden.numero || orden.id}</div>
    </div>
    <div class="meta">
      <div><strong>Fecha y hora:</strong> ${orden.fecha || ''} ${orden.hora || ''}</div>
      <div><strong>Cliente:</strong> ${orden.cliente} (${orden.canal})</div>
      <div><strong>Modalidad:</strong> ${
        orden.modalidadEntrega === 'recoger'
          ? 'RECOGER EN LOCAL'
          : orden.esProgramado
          ? `PROGRAMADO (${orden.fechaProgramada || ''} ${orden.horaProgramada || ''})`
          : 'ENVÍO A DOMICILIO'
      }</div>
      ${orden.esAdicionalDe ? `<div><strong>Referencia:</strong> ADICIONAL A ORDEN #${orden.esAdicionalDe}</div>` : ''}
    </div>
    <table>
      <thead>
        <tr>
          <th style="width:70px;text-align:center;">Cant.</th>
          <th>Especialidad / Producto</th>
          <th style="width:120px;text-align:center;">Tamaño / Opción</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="notas">
      <strong>Notas e instrucciones de cocina:</strong><br/>
      ${orden.notas || 'Sin observaciones especiales.'}
    </div>
    <script>window.onload = function(){ window.print(); }</script>
  </body></html>`;

  const win = window.open('', '_blank', 'width=540,height=680');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export function imprimirTicketCliente(orden) {
  const rows = (orden.items || [])
    .map(
      (it) => `
      <tr>
        <td style="padding:4px 0;">${it.cantidad}x ${it.nombre} (${it.tamano})</td>
        <td style="padding:4px 0;text-align:right;">${formatL2(Number(it.precio) * Number(it.cantidad))}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
  <html lang="es"><head><meta charset="utf-8"><title>Ticket #${orden.numero || orden.id}</title>
  <style>
    body { font-family: monospace; color: #000; background: #fff; padding: 16px; max-width: 340px; margin: 0 auto; font-size: 12px; }
    .center { text-align: center; }
    .line { border-top: 1px dashed #000; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
  </style></head><body>
    <div class="center">
      <strong style="font-size:15px;">ARTE Y PIZZA</strong><br/>
      "El secreto del arte está en tu paladar"<br/>
      Tel/WhatsApp: ${TELEFONO_VISIBLE}<br/>
      Orden #${orden.numero || orden.id}
    </div>
    <div class="line"></div>
    <div>Fecha: ${orden.fecha || ''} ${orden.hora || ''}</div>
    <div>Cliente: ${orden.cliente}</div>
    <div>Canal: ${orden.canal}</div>
    ${orden.rtn ? `<div>RTN: ${orden.rtn}</div>` : ''}
    <div>Entrega: ${orden.modalidadEntrega === 'recoger' ? 'Recoger en local' : orden.direccion}</div>
    <div>Pago: ${orden.metodoPago}${orden.referenciaPago ? ` (Ref: ${orden.referenciaPago})` : ''}</div>
    <div class="line"></div>
    <table>${rows}</table>
    <div class="line"></div>
    <table>
      <tr><td>Subtotal:</td><td style="text-align:right;">${formatL2(orden.subtotal)}</td></tr>
      <tr><td>ISV (15%):</td><td style="text-align:right;">${formatL2(orden.isv)}</td></tr>
      <tr><td><strong>TOTAL:</strong></td><td style="text-align:right;"><strong>${formatL2(orden.total)}</strong></td></tr>
    </table>
    <div class="line"></div>
    <div class="center">¡Gracias por preferir Arte y Pizza!</div>
    <script>window.onload = function(){ window.print(); }</script>
  </body></html>`;

  const win = window.open('', '_blank', 'width=400,height=620');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export const OPCIONES_REGALIA = [
  'Pizza personal (8") de cortesía en próximo pedido',
  'Cupón 25% de descuento en próxima compra',
  'Reposición inmediata sin costo',
  'Acompañamiento / extra artesanal de cortesía (Pan con ajo o Palitos de queso)',
  'Llamada de disculpa y seguimiento personalizado',
];

export const DEFAULT_RECLAMOS = [
  {
    id: 'REC-DEMO-1',
    orderId: 'WEB-398',
    cliente: 'Carlos Alberto Mendoza',
    estrellas: 3,
    comentario: 'La pizza llegó tibia porque tardó un poco el tráfico.',
    fecha: new Date().toLocaleDateString('es-HN'),
    hora: '11:45',
    estado: 'Resuelto',
    regalia: 'Cupón 25% de descuento en próxima compra',
    notasResolucion: 'Se contactó por WhatsApp y se envió cupón para fin de semana.',
    atendidoPor: 'Jefa de ventas (control de pedidos)',
    creadoEn: Date.now() - 120 * 60 * 1000,
  },
];

export function calcularCajasPorOrden(items) {
  let cajas8 = 0;
  let cajas1012 = 0;
  (items || []).forEach((it) => {
    const qty = Math.max(1, Number(it.cantidad || 1));
    const nombre = (it.nombre || '').toLowerCase();
    const tamano = (it.tamano || '').toLowerCase();
    if (
      it.esExtra ||
      nombre.includes('salsa') ||
      nombre.includes('dip') ||
      nombre.includes('pan con ajo') ||
      nombre.includes('palitos de queso')
    ) {
      return;
    }

    if (nombre.includes('2 pizzas personales')) {
      cajas8 += qty * 2;
    } else if (nombre.includes('combo familiar')) {
      cajas8 += qty;
      cajas1012 += qty;
    } else if (tamano.includes('8"')) {
      cajas8 += qty;
    } else {
      cajas1012 += qty;
    }
  });
  return { cajas8, cajas1012 };
}

export const CAPACIDAD_DIARIA_PIZZAS = 200;

export function calcularUnidadesOrden(items) {
  return (items || []).reduce((acc, it) => {
    const qty = Math.max(1, Number(it.cantidad || 1));
    const nombre = (it.nombre || '').toLowerCase();
    if (
      it.esExtra ||
      nombre.includes('salsa') ||
      nombre.includes('dip') ||
      nombre.includes('pan con ajo') ||
      nombre.includes('palitos de queso')
    ) {
      return acc;
    }
    if (nombre.includes('2 pizzas personales') || nombre.includes('combo familiar')) {
      return acc + qty * 2;
    }
    return acc + qty;
  }, 0);
}

export function evaluarCartera(cxc) {
  if (!cxc || cxc.estado === 'Pagado') {
    return {
      nivel: 'pagado',
      diasAtraso: 0,
      diasRestantes: 0,
      label: 'Pagado',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
  }
  const iso = cxc.fechaVencimiento;
  if (!iso) {
    return {
      nivel: 'al_dia',
      diasAtraso: 0,
      diasRestantes: 7,
      label: 'Al día',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = iso.split('-').map(Number);
  const due = new Date(y, (m || 1) - 1, d || 1);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((today.getTime() - due.getTime()) / 86400000);

  if (diffDays > 0) {
    return {
      nivel: 'vencida',
      diasAtraso: diffDays,
      diasRestantes: 0,
      label: `Vencida · ${diffDays} día${diffDays === 1 ? '' : 's'} atraso`,
      badgeClass: 'bg-red-100 text-red-800 border-red-300',
    };
  }
  const restantes = Math.abs(diffDays);
  if (restantes <= 3) {
    return {
      nivel: 'por_vencer',
      diasAtraso: 0,
      diasRestantes: restantes,
      label: restantes === 0 ? 'Vence hoy' : `Por vencer (${restantes} d)`,
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    };
  }
  return {
    nivel: 'al_dia',
    diasAtraso: 0,
    diasRestantes: restantes,
    label: `Al día (${restantes} d)`,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };
}

export function imprimirArqueoCaja(arqueo) {
  const html = `<!doctype html>
  <html lang="es"><head><meta charset="utf-8"><title>Arqueo de Caja — Arte y Pizza</title>
  <style>
    body { font-family: monospace; color: #000; background: #fff; padding: 18px; max-width: 380px; margin: 0 auto; font-size: 12px; }
    .center { text-align: center; }
    .line { border-top: 1px dashed #000; margin: 10px 0; }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 4px 0; }
    .right { text-align: right; }
  </style></head><body>
    <div class="center">
      <strong style="font-size:15px;">ARQUEO Y CIERRE DE CAJA</strong><br/>
      ARTE Y PIZZA · ${TELEFONO_VISIBLE}<br/>
      ${arqueo.fecha} · ${arqueo.hora}
    </div>
    <div class="line"></div>
    <div>Responsable: ${arqueo.responsable}</div>
    <div>Órdenes válidas del turno: ${arqueo.totalOrdenes}</div>
    <div class="line"></div>
    <table>
      <tr><td>Efectivo en local:</td><td class="right">${formatL2(arqueo.efectivoLocal)}</td></tr>
      <tr><td>Efectivo en motorista:</td><td class="right">${formatL2(arqueo.efectivoMotorista)}</td></tr>
      <tr><td>Transferencias verificadas:</td><td class="right">${formatL2(arqueo.transferencias)}</td></tr>
      <tr><td>Tarjeta (POS):</td><td class="right">${formatL2(arqueo.tarjetaPos)}</td></tr>
      <tr><td>Crédito / PedidosYa:</td><td class="right">${formatL2(arqueo.creditoYApps)}</td></tr>
      <tr><td><strong>TOTAL FACTURADO:</strong></td><td class="right"><strong>${formatL2(arqueo.totalVentas)}</strong></td></tr>
    </table>
    <div class="line"></div>
    <table>
      <tr><td>Efectivo esperado total:</td><td class="right">${formatL2(arqueo.efectivoTotal)}</td></tr>
      <tr><td>Efectivo físico contado:</td><td class="right">${formatL2(arqueo.efectivoContado)}</td></tr>
      <tr><td><strong>DIFERENCIA:</strong></td><td class="right"><strong>${formatL2(arqueo.diferencia)}</strong></td></tr>
    </table>
    ${arqueo.notas ? `<div class="line"></div><div>Obs: ${arqueo.notas}</div>` : ''}
    <div class="line"></div>
    <div class="center">Firma cierre: ______________________</div>
    <script>window.onload = function(){ window.print(); }</script>
  </body></html>`;

  const win = window.open('', '_blank', 'width=420,height=640');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export const DEFAULT_CONFIG_SISTEMA = {
  capacidadDiaria: 200,
  accesoRapidoDemo: true,
  modoSistema: 'empresa', // 'empresa' | 'simulacion'
  motoristas: [...MOTORISTAS],
  usuarios: ROLES_DEMO.map((r) => ({ ...r })),
};

export function buildSimulationPayload() {
  const now = Date.now();
  const todayStr = new Date().toLocaleDateString('es-HN');

  const onlineDemo = [
    {
      id: `WEB-${String(now).slice(-4)}`,
      canal: 'Particular',
      modalidadEntrega: 'domicilio',
      esProgramado: false,
      cliente: 'Sofía Alejandra Mejía',
      telefono: '+504 9580-0389',
      direccion: 'Col. Lomas del Mayab, Bloque C #18',
      ubicacionGps: 'https://www.google.com/maps?q=14.0842,-87.1856',
      envio: 0,
      cuponCodigo: '',
      descuentoCupon: 0,
      rtn: '',
      metodoPago: 'Transferencia bancaria',
      referenciaPago: 'BAC-DEMO-9041',
      notas: 'Favor incluir sobres de chile y orégano',
      items: [
        { nombre: '2 Pizzas Personales (8")', tamano: 'Pepperoni y Margarita', cantidad: 1, precio: 233 },
        { nombre: 'Pepperoni de la Casa', tamano: '10"', cantidad: 1, precio: 235 },
      ],
      subtotal: 468,
      isv: 70.2,
      total: 538.2,
      estado: 'por_revisar',
      creadoEn: now - 2 * 60 * 1000,
      hora: new Date(now - 2 * 60 * 1000).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }),
      fecha: todayStr,
    },
  ];

  const ordenesDemo = DEFAULT_ORDERS_INTERNAL.map((o, idx) => ({
    ...o,
    creadoEn: now - (85 - idx * 12) * 60 * 1000,
    fecha: todayStr,
  }));

  const cobranzaDemo = [
    {
      id: 'CXC-01',
      cliente: 'Escuela Bilingüe Del Valle',
      canal: 'Centro educativo crédito',
      telefono: '+504 9580-0389',
      factura: 'FAC-001-0452',
      monto: 6238.75,
      montoOriginal: 6238.75,
      abonos: [],
      plazo: '1 semana',
      fechaVencimiento: new Date(now - 5 * 86400000).toISOString().slice(0, 10),
      vencimiento: new Date(now - 5 * 86400000).toLocaleDateString('es-HN'),
      estado: 'Pendiente',
    },
    {
      id: 'CXC-02',
      cliente: 'Estaciones Uno / Tiendas Pronto',
      canal: 'Mayorista',
      telefono: '+504 2239-8800',
      factura: 'FAC-001-0439',
      monto: 48500.0,
      montoOriginal: 48500.0,
      abonos: [],
      plazo: '2 a 6 semanas',
      fechaVencimiento: new Date(now + 2 * 86400000).toISOString().slice(0, 10),
      vencimiento: new Date(now + 2 * 86400000).toLocaleDateString('es-HN'),
      estado: 'Pendiente',
    },
    {
      id: 'CXC-03',
      cliente: 'Liquidación PedidosYa (Quincena)',
      canal: 'PedidosYa',
      telefono: '+504 9580-0389',
      factura: 'LIQ-PY-11',
      monto: 9420.5,
      montoOriginal: 9420.5,
      abonos: [],
      plazo: '2 semanas',
      fechaVencimiento: new Date(now + 8 * 86400000).toISOString().slice(0, 10),
      vencimiento: new Date(now + 8 * 86400000).toLocaleDateString('es-HN'),
      estado: 'Por liquidar',
    },
  ];

  return {
    pedidosOnline: onlineDemo,
    ordenesInternas: ordenesDemo,
    clientes: DEFAULT_CLIENTES.map((c) => ({ ...c })),
    inventario: DEFAULT_INVENTARIO.map((i) => ({ ...i })),
    cobranza: cobranzaDemo,
    fallas: DEFAULT_FALLAS.map((f) => ({ ...f, fecha: todayStr })),
    encuestas: DEFAULT_ENCUESTAS.map((e) => ({ ...e, fecha: todayStr })),
    reclamos: DEFAULT_RECLAMOS.map((r) => ({ ...r, fecha: todayStr })),
    limpieza: { mesas: true, utensilios: true, horno: true },
    cierresCaja: [],
  };
}

export const DEFAULT_CONFIG_TIENDA = {
  estadoTienda: 'abierto', // 'abierto' | 'alta_demanda' | 'cerrado'
  tiempoEstimado: '25–35 min',
  horarioTexto: 'Lun–Dom 11:00 AM – 9:30 PM',
  bannerActivo: true,
  bannerTexto: '¡Envío gratis en pedidos desde L 500! · Pizzas artesanales recién horneadas',
  tarifaEnvio: 50,
  envioGratisDesde: 500,
};

export const DEFAULT_CUPONES = [
  {
    id: 'cup_1',
    codigo: 'ARTE20',
    descuentoPct: 20,
    descripcion: 'Promoción de bienvenida y redes sociales',
    activo: true,
    usos: 0,
  },
  {
    id: 'cup_2',
    codigo: 'REGALIA25',
    descuentoPct: 25,
    descripcion: 'Cupón de compensación posventa (PC-06)',
    activo: true,
    usos: 0,
  },
];
