import { Router, Route, Link } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { Navigation } from '@/components/navigation';

// Pages
import Dashboard from '@/pages/Dashboard';
import PanelConfigurations from '@/pages/PanelConfigurations';
import EmbedTemplates from '@/pages/EmbedTemplates';
import RoleManagement from '@/pages/RoleManagement';
import GuildSettings from '@/pages/GuildSettings';
import AuctionMonitor from '@/pages/AuctionMonitor';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          
          <main className="container mx-auto px-4 py-8">
            <Router>
              <Route path="/" component={Dashboard} />
              <Route path="/panels" component={PanelConfigurations} />
              <Route path="/embeds" component={EmbedTemplates} />
              <Route path="/roles" component={RoleManagement} />
              <Route path="/settings" component={GuildSettings} />
              <Route path="/auctions" component={AuctionMonitor} />
              
              <Route>
                <div className="text-center py-16">
                  <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
                  <Link href="/">
                    <a className="text-primary hover:underline">Return to Dashboard</a>
                  </Link>
                </div>
              </Route>
            </Router>
          </main>
        </div>
        
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;