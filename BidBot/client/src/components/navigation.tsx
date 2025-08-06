import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import { 
  Settings, 
  Palette, 
  Users, 
  MessageSquare, 
  BarChart3, 
  Home,
  Gavel
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/panels', label: 'Panel Configs', icon: MessageSquare },
  { href: '/embeds', label: 'Embed Templates', icon: Palette },
  { href: '/roles', label: 'Role Management', icon: Users },
  { href: '/auctions', label: 'Auction Monitor', icon: Gavel },
  { href: '/settings', label: 'Guild Settings', icon: Settings },
];

export function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/">
              <a className="flex items-center space-x-2 font-bold text-lg">
                <BarChart3 className="h-6 w-6 text-primary" />
                <span>Auction Bot Dashboard</span>
              </a>
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href}>
                  <a className={cn(
                    'flex items-center space-x-2 text-sm font-medium transition-colors hover:text-primary',
                    location === href 
                      ? 'text-primary border-b-2 border-primary pb-4' 
                      : 'text-muted-foreground'
                  )}>
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </a>
                </Link>
              ))}
            </div>
          </div>

          <ThemeToggle />
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden pb-4">
          <div className="flex flex-wrap gap-4">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}>
                <a className={cn(
                  'flex items-center space-x-2 text-sm font-medium px-3 py-2 rounded-md transition-colors',
                  location === href 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:text-primary hover:bg-muted'
                )}>
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </a>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}