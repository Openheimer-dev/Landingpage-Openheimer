export type BusinessNiche =
  | "barbershop"
  | "coffee_shop"
  | "restaurant"
  | "dentist"
  | "clinic"
  | "clothing_store";

export type TenantStatus =
  | "draft"
  | "building"
  | "testing"
  | "active"
  | "paused"
  | "suspended"
  | "archived";

export type MemberRole = "owner" | "manager" | "staff";

export type ModuleKey =
  | "scheduling"
  | "staff"
  | "catalog"
  | "orders"
  | "tables"
  | "variants"
  | "customers"
  | "analytics";

export interface BrandPalette {
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
  text: string;
}

export interface TenantIdentity {
  tradeName: string;
  tagline?: string;
  logoUrl?: string;
  brandTheme: BrandPalette;
  phone?: string;
  email?: string;
  address?: string;
  timezone?: string;
  currency?: string;
  locale?: string;
}

export interface NicheDefinition {
  type: BusinessNiche;
  title: string;
  category: string;
  headline: string;
  description: string;
  icon: string;
  defaultModules: ModuleKey[];
  defaultServicesOrProductsLabel: string;
  defaultStaffLabel: string;
  defaultPalette: BrandPalette;
  sampleItems: {
    name: string;
    category: string;
    priceCents: number;
    description: string;
    durationOrOptions?: number | string[];
  }[];
  sampleStaff?: {
    name: string;
    roleTitle: string;
    specialties: string;
  }[];
}

export interface SaasTenantSummary {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  projectId?: string | null;
  projectName?: string | null;
  slug: string;
  businessType: BusinessNiche;
  tradeName: string;
  tagline: string;
  logoUrl?: string | null;
  brandTheme: BrandPalette;
  countryCode: string;
  timezone: string;
  locale: string;
  currency: string;
  phone?: string | null;
  status: TenantStatus;
  createdAt: string;
  updatedAt: string;
  activatedAt?: string | null;
}

export interface AppointmentRecord {
  id: string;
  tenantId: string;
  professionalId?: string | null;
  professionalName?: string;
  serviceId?: string | null;
  serviceName?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  scheduledAt: string;
  durationMinutes: number;
  totalPriceCents: number;
  status: "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
  notes: string;
}

export interface OrderItem {
  id?: string;
  productId?: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  selectedOptions?: string[];
  variantName?: string;
}

export interface OrderRecord {
  id: string;
  tenantId: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  orderType: "takeout" | "dine_in" | "whatsapp" | "delivery";
  tableNumber?: string | null;
  status: "received" | "preparing" | "ready" | "completed" | "cancelled";
  items: OrderItem[];
  totalCents: number;
  paymentMethod: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRecord {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  category: string;
  priceCents: number;
  sku: string;
  imageUrl?: string | null;
  isAvailable: boolean;
  options: string[];
}

export interface VariantRecord {
  id: string;
  tenantId: string;
  productId: string;
  variantType: "size" | "color" | "size_color" | "portion";
  name: string;
  sku: string;
  priceDeltaCents: number;
  stockQuantity: number;
}

export interface ServiceRecord {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  priceCents: number;
  durationMinutes: number;
  bufferMinutes: number;
  category: string;
  active: boolean;
}

export interface ProfessionalRecord {
  id: string;
  tenantId: string;
  name: string;
  roleTitle: string;
  email?: string | null;
  phone?: string | null;
  photoUrl?: string | null;
  specialties: string;
  active: boolean;
}

export interface OperatingHoursRecord {
  id: string;
  tenantId: string;
  dayOfWeek: number;
  dayName: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface SaasKPIs {
  totalRevenueCents: number;
  todayCount: number;
  todayRevenueCents: number;
  pendingCount: number;
  completedRate: number;
  averageTicketCents: number;
}

export interface SaasOperationalData {
  automation?: import("./automation/types").AutomationData;
  tenant: {
    id: string;
    client_id: string;
    project_id: string | null;
    slug: string;
    trade_name: string;
    tagline: string;
    logo_url: string | null;
    brandTheme: BrandPalette;
    country_code: string;
    timezone: string;
    locale: string;
    currency: string;
    phone: string | null;
    email: string | null;
    address: string | null;
    businessType: BusinessNiche;
    status: TenantStatus;
    created_at: string;
    updated_at: string;
    activated_at: string | null;
  };
  enabledModules: ModuleKey[];
  nicheDef: NicheDefinition;
  operatingHours: {
    dayOfWeek: number;
    dayName: string;
    openTime: string;
    closeTime: string;
    isOpen: boolean;
  }[];
  appointments: AppointmentRecord[];
  services: ServiceRecord[];
  professionals: ProfessionalRecord[];
  customers?: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    notes: string;
  }[];
  variants?: VariantRecord[];
  products: ProductRecord[];
  orders: OrderRecord[];
  kpis: SaasKPIs;
}
