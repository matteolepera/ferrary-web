import type { ModelsPage } from '@/api/models'
import type {
  CarModel,
  Version,
  Category,
  Engine,
  Designer,
  Driver,
} from '@/types/catalog'
import type { User } from '@/types/auth'
import type { Dashboard, ActivityEntry } from '@/types/dashboard'
import type {
  AdminCarModel,
  AdminCategory,
  AdminVersion,
  AdminImage,
  AdminEngine,
  AdminDesigner,
  AdminDriver,
  AdminRacingRecord,
  AdminTrash,
} from '@/types/admin'

export const families: Category[] = [
  {
    id: 2,
    name: 'Stradali',
    slug: 'stradali',
    models_count: 12,
    cover: {
      id: 901,
      url: 'http://localhost:8000/storage/versions/1/stradali.jpg',
      alt_text: 'Una stradale, vista frontale',
      is_cover: true,
      focus: null,
      sort_order: 1,
    },
  },
  {
    id: 1,
    name: 'Hypercar',
    slug: 'hypercar',
    models_count: 1,
    cover: {
      id: 902,
      url: 'http://localhost:8000/storage/versions/2/hypercar.jpg',
      alt_text: 'Una hypercar, vista laterale',
      is_cover: true,
      focus: null,
      sort_order: 1,
    },
  },
]
/**
 * Dati di esempio con la forma delle risposte dell'API, per i test.
 */
export const f40: CarModel = {
  id: 1,
  name: 'F40',
  slug: 'f40',
  description: "Presentata nel 1987 per i quarant'anni della Casa.",
  category: { id: 1, name: 'Hypercar', slug: 'hypercar' },
  cover: null,
  versions_count: 1,
  first_year: 1987,
  highlights: { power_cv: 478, zero_to_100_sec: 4.1, top_speed_kmh: 324 },
}

export const sf90: CarModel = {
  id: 2,
  name: 'SF90 Stradale',
  slug: 'sf90-stradale',
  description: 'La prima Ferrari ibrida plug-in di serie.',
  category: { id: 2, name: 'Stradali', slug: 'stradali' },
  cover: null,
  highlights: { power_cv: 1000, zero_to_100_sec: 2.5, top_speed_kmh: 340 },
  versions_count: 3,
  first_year: 2019,
}

export const sf90Stradale: Version = {
  id: 1,
  name: 'SF90 Stradale',
  slug: 'sf90-stradale',
  vehicle_type: 'stradale',
  body_type: 'coupe',
  project_code: 'F173',
  seats: 2,
  years: { start: 2019, end: null, in_production: false },
  production: { type: 'serie', units: null },
  description: null,
  images: [
    {
      id: 1,
      url: '/foto/sf90-tre-quarti.webp',
      alt_text: 'SF90 Stradale di tre quarti',
      is_cover: true,
      focus: null,
      sort_order: 1,
    },
    {
      id: 2,
      url: '/foto/sf90-posteriore.webp',
      alt_text: 'SF90 Stradale vista da dietro',
      is_cover: false,
      focus: null,
      sort_order: 2,
    },
  ],
  designers: [
    {
      id: 1,
      name: 'Centro Stile Ferrari',
      slug: 'centro-stile-ferrari',
      type: 'studio',
      country: 'IT',
      role: 'design',
    },
    {
      id: 2,
      name: 'Flavio Manzoni',
      slug: 'flavio-manzoni',
      type: 'persona',
      country: 'IT',
      role: 'design',
    },
  ],
  drivers: [],
}

export const f154fa: Engine = {
  id: 1,
  code: 'F154FA',
  name: null,
  architecture: 'V',
  v_angle_deg: 90,
  cylinders: 8,
  displacement_cc: 3990,
  bore_mm: null,
  stroke_mm: null,
  valves_per_cylinder: 4,
  aspiration: 'turbo',
  description: null,
}

export const engines: Engine[] = [{ ...f154fa, versions_count: 1 }]

export const f154faDetail: Engine = {
  ...f154fa,
  versions: [{ ...sf90Stradale, model: sf90 }],
}

/** Il dettaglio della SF90 Stradale, come lo restituisce /api/versions/sf90-stradale */
export const sf90StradaleDetail: Version = {
  ...sf90Stradale,
  description:
    "Presentata nel 2019, porta nel nome i novant'anni della Scuderia Ferrari.",
  specs: {
    dimensions: {
      length_mm: 4710,
      width_mm: 1972,
      height_mm: 1186,
      wheelbase_mm: 2650,
    },
    weight: { dry_kg: 1570, front_distribution_pct: null },
    chassis: { material: 'misto', brakes: 'carboceramici' },
    performance: {
      top_speed_kmh: 340,
      zero_to_100_sec: 2.5,
      zero_to_200_sec: 6.7,
      fiorano_lap_sec: 79,
    },
  },
  powertrain: {
    type: 'ibrido',
    engine: f154fa,
    combustion: {
      power_cv: 780,
      torque_nm: 800,
      max_rpm: 7500,
      fuel_consumption_l100: null,
    },
    electric: {
      motors_count: 3,
      power_cv: 220,
      battery_kwh: 7.9,
      range_km: 25,
    },
    system: { power_cv: 1000, torque_nm: null },
    transmission: {
      gearbox_type: 'doppia_frizione',
      gears: 8,
      drivetrain: 'integrale',
    },
  },
}

export const sf90Spider: Version = {
  id: 2,
  name: 'SF90 Spider',
  slug: 'sf90-spider',
  vehicle_type: 'stradale',
  body_type: 'spider',
  project_code: 'F173',
  seats: 2,
  years: { start: 2020, end: null, in_production: true },
  production: { type: 'serie', units: null },
  description: null,
}

/** Il dettaglio di un modello: come nell'elenco, più versioni e discendenza */
export const sf90Detail: CarModel = {
  ...sf90,
  versions: [sf90Stradale, sf90Spider],
  predecessor: null,
  successors: [],
}

export const modelsPage: ModelsPage = {
  data: [f40, sf90],
  links: { first: null, last: null, prev: null, next: null },
  meta: {
    current_page: 1,
    last_page: 1,
    per_page: 24,
    total: 2,
    from: 1,
    to: 2,
    suggestion: null,
  },
}

export const designers: Designer[] = [
  {
    id: 1,
    name: 'Centro Stile Ferrari',
    slug: 'centro-stile-ferrari',
    type: 'studio',
    country: 'IT',
    versions_count: 3,
  },
  {
    id: 2,
    name: 'Flavio Manzoni',
    slug: 'flavio-manzoni',
    type: 'persona',
    country: 'IT',
    versions_count: 1,
  },
]

/** Il dettaglio di un designer: le versioni arrivano con il loro modello */
export const manzoniDetail: Designer = {
  ...designers[1],
  versions: [{ ...sf90Stradale, model: sf90, designer_role: 'design' }],
}

const f2004Model: CarModel = {
  id: 3,
  name: 'F2004',
  slug: 'f2004',
  description: 'La monoposto della stagione 2004.',
}

const f2004Version: Version = {
  id: 3,
  name: 'F2004',
  slug: 'f2004',
  vehicle_type: 'f1',
  body_type: 'monoposto',
  project_code: null,
  seats: 1,
  years: { start: 2004, end: 2004, in_production: false },
  production: { type: null, units: null },
  description: null,
}

export const drivers: Driver[] = [
  {
    id: 1,
    first_name: 'Michael',
    last_name: 'Schumacher',
    slug: 'michael-schumacher',
    nationality: 'DE',
    birth_date: '1969-01-03',
    versions_count: 1,
  },
]

export const schumacherDetail: Driver = {
  ...drivers[0],
  versions: [
    {
      ...f2004Version,
      model: f2004Model,
      racing: [
        {
          championship: 'Formula 1',
          season_start: 2004,
          season_end: null,
          races: 18,
          wins: 15,
          poles: 12,
          podiums: 29,
          fastest_laps: 14,
          drivers_titles: 1,
          constructors_titles: 1,
          notes: null,
        },
      ],
    },
  ],
}

export const staffUser: User = {
  id: 1,
  name: 'Matteo',
  email: 'matteo@ferrary.test',
  role: 'master',
}

/** La password che le risposte simulate accettano */
export const STAFF_PASSWORD = 'password-di-prova'

export const dashboard: Dashboard = {
  counts: { published: 24, drafts: 3, scheduled: 2, trashed: 1 },
  scheduled: [
    {
      type: 'version',
      id: 7,
      name: '812 GTS',
      model: '812',
      published_at: '2026-10-30T09:00:00+00:00',
    },
    {
      type: 'model',
      id: 9,
      name: 'F80',
      model: null,
      published_at: '2026-11-01T18:00:00+00:00',
    },
  ],
  to_complete: [
    {
      id: 11,
      name: 'SF90 Spider',
      model: 'SF90',
      model_id: 2,
      cover: null,
      issues: ['draft', 'no_photos'],
      updated_at: '2026-10-29T15:00:00+00:00',
    },
    {
      id: 12,
      name: '296 GTB',
      model: '296',
      model_id: 4,
      cover: null,
      issues: ['no_specs'],
      updated_at: '2026-10-28T10:00:00+00:00',
    },
  ],
  // Nel database ce ne sono più di quelle mandate: il pannello mostra solo le più recenti
  to_complete_counts: { all: 9, draft: 1, no_photos: 1, no_specs: 8 },
  activity: [
    {
      id: 41,
      log: 'catalogo',
      action: 'scheduled',
      causer: 'Matteo',
      subject_type: 'version',
      subject_name: '812 GTS',
      created_at: '2026-10-29T14:48:00+00:00',
    },
    {
      id: 40,
      log: 'staff',
      action: 'role_changed',
      causer: 'Matteo',
      subject_type: 'user',
      subject_name: 'Giulia',
      created_at: '2026-10-28T18:00:00+00:00',
    },
  ],
}

export const staffMembers: User[] = [
  staffUser,
  { id: 2, name: 'Giulia Rossi', email: 'giulia@ferrary.test', role: 'admin' },
  {
    id: 3,
    name: 'Andrea Bianchi',
    email: 'andrea@ferrary.test',
    role: 'moderator',
  },
]

export const adminCategories: AdminCategory[] = [
  {
    id: 1,
    name: { it: 'Sportive', en: 'Sports cars' },
    slug: 'sportive',
    sort_order: 1,
    car_models_count: 2,
  },
  {
    id: 3,
    name: { it: 'Hypercar', en: 'Hypercars' },
    slug: 'hypercar',
    sort_order: 3,
    car_models_count: 1,
  },
]

export const adminModels: AdminCarModel[] = [
  {
    id: 2,
    name: 'SF90 Stradale',
    slug: 'sf90-stradale',
    description: { it: 'Ibrida plug-in.', en: 'Plug-in hybrid.' },
    category_id: 1,
    category: adminCategories[0],
    predecessor_id: null,
    versions_count: 2,
    status: 'published',
    published_at: '2026-09-01T10:00:00+00:00',
    created_at: '2026-08-20T10:00:00+00:00',
    updated_at: '2026-10-29T15:00:00+00:00',
  },
  {
    id: 9,
    name: 'F80',
    slug: 'f80',
    description: { it: 'La nuova hypercar.' },
    category_id: 3,
    category: adminCategories[1],
    predecessor_id: null,
    versions_count: 1,
    status: 'scheduled',
    published_at: '2026-11-01T18:00:00+00:00',
    created_at: '2026-10-20T10:00:00+00:00',
    updated_at: '2026-10-28T10:00:00+00:00',
  },
]

export const adminVersions: AdminVersion[] = [
  {
    id: 21,
    car_model_id: 2,
    name: 'SF90 Stradale',
    slug: 'sf90-stradale',
    vehicle_type: 'stradale',
    body_type: 'coupe',
    project_code: 'F173',
    seats: 2,
    year_start: 2019,
    year_end: null,
    in_production: true,
    production_type: 'serie',
    units_produced: null,
    description: { it: 'La prima Ferrari ibrida plug-in di serie.' },
    sort_order: 1,
    status: 'published',
    published_at: '2026-09-01T10:00:00+00:00',
    created_at: '2026-08-20T10:00:00+00:00',
    updated_at: '2026-10-29T15:00:00+00:00',
    specs: {
      length_mm: 4710,
      width_mm: 1972,
      height_mm: 1186,
      wheelbase_mm: 2650,
      dry_weight_kg: 1570,
      weight_front_pct: 45,
      chassis_material: 'misto',
      brakes: 'carboceramici',
      top_speed_kmh: 340,
      zero_to_100_sec: 2.5,
      zero_to_200_sec: 6.7,
      fiorano_lap_sec: 79,
    },
    powertrain: {
      engine_id: 1,
      ice_power_cv: 780,
      ice_torque_nm: 800,
      ice_max_rpm: 8000,
      fuel_consumption_l100: 6.1,
      electric_power_cv: 220,
      electric_motors_count: 3,
      battery_kwh: 7.9,
      electric_range_km: 25,
      system_power_cv: 1000,
      system_torque_nm: null,
      gearbox_type: 'doppia_frizione',
      gears: 8,
      drivetrain: 'integrale',
      powertrain_type: 'ibrido',
    },
    designers: [{ id: 2, name: 'Flavio Manzoni', role: 'design' }],
    drivers: [],
  },
  {
    id: 11,
    car_model_id: 2,
    name: 'SF90 Spider',
    slug: 'sf90-spider',
    vehicle_type: 'stradale',
    body_type: 'spider',
    project_code: null,
    seats: 2,
    year_start: 2020,
    year_end: null,
    in_production: true,
    production_type: 'serie',
    units_produced: null,
    description: {},
    sort_order: 2,
    status: 'draft',
    published_at: null,
    created_at: '2026-10-20T10:00:00+00:00',
    updated_at: '2026-10-29T15:00:00+00:00',
    specs: null,
    powertrain: null,
  },
]

export const adminImages: AdminImage[] = [
  {
    id: 31,
    url: 'http://localhost:8000/storage/versions/21/frontale.jpg',
    alt_text: {
      it: 'SF90 Stradale, vista frontale',
      en: 'SF90 Stradale, front view',
    },
    is_cover: true,
    focus: null,
    sort_order: 1,
  },
  {
    id: 32,
    url: 'http://localhost:8000/storage/versions/21/posteriore.jpg',
    alt_text: { it: 'SF90 Stradale, vista posteriore' },
    is_cover: false,
    focus: null,
    sort_order: 2,
  },
]

export const adminEngines: AdminEngine[] = [
  {
    id: 1,
    code: 'F154',
    name: 'V8 biturbo',
    architecture: 'V',
    v_angle_deg: 90,
    cylinders: 8,
    displacement_cc: 3990,
    bore_mm: 88,
    stroke_mm: 82,
    valves_per_cylinder: 4,
    aspiration: 'turbo',
    description: { it: 'Il V8 biturbo.' },
    versions_count: 3,
  },
  {
    id: 2,
    code: 'F140',
    name: 'V12',
    architecture: 'V',
    v_angle_deg: 65,
    cylinders: 12,
    displacement_cc: 6496,
    bore_mm: 94,
    stroke_mm: 78,
    valves_per_cylinder: 4,
    aspiration: 'aspirato',
    description: {},
    versions_count: 0,
  },
]

export const adminDesigners: AdminDesigner[] = [
  {
    id: 1,
    name: 'Pininfarina',
    slug: 'pininfarina',
    type: 'studio',
    country: 'IT',
    versions_count: 5,
  },
  {
    id: 2,
    name: 'Flavio Manzoni',
    slug: 'flavio-manzoni',
    type: 'persona',
    country: 'IT',
    versions_count: 2,
  },
]

export const adminDrivers: AdminDriver[] = [
  {
    id: 1,
    first_name: 'Michael',
    last_name: 'Schumacher',
    slug: 'michael-schumacher',
    nationality: 'DE',
    birth_date: '1969-01-03',
    versions_count: 5,
  },
  {
    id: 2,
    first_name: 'Charles',
    last_name: 'Leclerc',
    slug: 'charles-leclerc',
    nationality: 'MC',
    birth_date: '1997-10-16',
    versions_count: 3,
  },
]

export const adminRacing: AdminRacingRecord[] = [
  {
    id: 91,
    championship: 'Formula 1',
    season_start: 2004,
    season_end: null,
    races: 18,
    wins: 15,
    poles: 12,
    podiums: 29,
    fastest_laps: 14,
    drivers_titles: 1,
    constructors_titles: 1,
    notes: { it: 'Il record di vittorie in una stagione per la Ferrari.' },
  },
]

export const trash: AdminTrash = {
  models: [{ ...adminModels[1], versions_count: 1 }],
  versions: [{ ...adminVersions[1], model: { id: 2, name: 'SF90 Stradale' } }],
}

export const activityEntries: ActivityEntry[] = [
  {
    ...dashboard.activity[0],
    causer_id: 1,
    subject_id: 7,
    changes: [
      { field: 'published_at', old: null, new: '2026-10-30T09:00:00+00:00' },
    ],
  },
  {
    ...dashboard.activity[1],
    causer_id: 1,
    subject_id: 2,
    changes: [{ field: 'role', old: 'moderator', new: 'admin' }],
  },
]
