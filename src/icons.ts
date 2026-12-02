import type { LucideIcon } from 'lucide-react';
import {
  CalendarDays,
  CircleHelp,
  Contact,
  FileText,
  LogIn,
  MessageCircle,
  Package,
  PenLine,
  PhoneCall,
  ShoppingCart,
  Users,
  Webhook,
  Wrench,
} from 'lucide-react';

/**
 * The site's own icons, by the name typed in the CMS (fields/iconField). Any other name is a free
 * Font Awesome icon (lib/fontAwesome). Drawn by components/CmsIcon.
 */
export const icons = {
  'calendar-days': { label: 'Kalender', icon: CalendarDays },
  'circle-help': { label: 'Frågetecken', icon: CircleHelp },
  contact: { label: 'Kontaktkort', icon: Contact },
  'file-text': { label: 'Dokument', icon: FileText },
  'log-in': { label: 'Logga in', icon: LogIn },
  'message-circle': { label: 'Pratbubbla', icon: MessageCircle },
  package: { label: 'Paket', icon: Package },
  'pen-line': { label: 'Penna', icon: PenLine },
  'phone-call': { label: 'Telefon', icon: PhoneCall },
  'shopping-cart': { label: 'Kundvagn', icon: ShoppingCart },
  users: { label: 'Användare', icon: Users },
  webhook: { label: 'Webhook', icon: Webhook },
  wrench: { label: 'Skiftnyckel', icon: Wrench },
} satisfies Record<string, { label: string; icon: LucideIcon }>;

export type IconName = keyof typeof icons;
