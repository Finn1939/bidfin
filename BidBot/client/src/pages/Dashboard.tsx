import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  Settings, 
  Users, 
  MessageSquare, 
  Gavel,
  Activity,
  TrendingUp,
  Clock
} from 'lucide-react';
import { Link } from 'wouter';

// Mock guild ID for demo - in production this would come from Discord OAuth
const GUILD_ID = '123456789012345678';

export default function Dashboard() {
  const { data: dashboardConfigs, isLoading: configsLoading } = useQuery({
    queryKey: ['/dashboard-configs', GUILD_ID]
  });

  const { data: embedTemplates, isLoading: templatesLoading } = useQuery({
    queryKey: ['/embed-templates', GUILD_ID]
  });

  const { data: roleConfigs, isLoading: rolesLoading } = useQuery({
    queryKey: ['/role-configs', GUILD_ID]
  });

  const { data: activeAuctions, isLoading: auctionsLoading } = useQuery({
    queryKey: ['/active-auctions', GUILD_ID]
  });

  const stats = [
    {
      title: 'Panel Configurations',
      value: dashboardConfigs?.length || 0,
      icon: MessageSquare,
      description: 'Active panels configured',
      href: '/panels'
    },
    {
      title: 'Embed Templates',
      value: embedTemplates?.length || 0,
      icon: BarChart3,
      description: 'Custom embed designs',
      href: '/embeds'
    },
    {
      title: 'Role Configurations',
      value: roleConfigs?.length || 0,
      icon: Users,
      description: 'Roles managed by bot',
      href: '/roles'
    },
    {
      title: 'Active Auctions',
      value: activeAuctions?.length || 0,
      icon: Gavel,
      description: 'Currently running auctions',
      href: '/auctions'
    }
  ];

  const quickActions = [
    {
      title: 'Create Panel',
      description: 'Set up a new auction or ticket panel',
      href: '/panels',
      icon: MessageSquare,
      variant: 'default' as const
    },
    {
      title: 'Design Embed',
      description: 'Create custom embed templates',
      href: '/embeds',
      icon: BarChart3,
      variant: 'secondary' as const
    },
    {
      title: 'Configure Roles',
      description: 'Manage role assignments',
      href: '/roles',
      icon: Users,
      variant: 'outline' as const
    },
    {
      title: 'Guild Settings',
      description: 'Update bot configurations',
      href: '/settings',
      icon: Settings,
      variant: 'outline' as const
    }
  ];

  const recentActivity = [
    {
      action: 'Panel Created',
      target: 'Auction Panel #3',
      time: '2 hours ago',
      type: 'create'
    },
    {
      action: 'Embed Updated',
      target: 'Live Auction Template',
      time: '4 hours ago',
      type: 'update'
    },
    {
      action: 'Role Configured',
      target: 'Premium Bidder',
      time: '1 day ago',
      type: 'config'
    },
    {
      action: 'Auction Completed',
      target: 'Rare Item #127',
      time: '2 days ago',
      type: 'complete'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your Discord auction bot configuration and monitor activity
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Bot Online
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const isLoading = configsLoading || templatesLoading || rolesLoading || auctionsLoading;
          const Icon = stat.icon;
          
          return (
            <Link key={stat.title} href={stat.href}>
              <a>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {stat.title}
                    </CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {isLoading ? '...' : stat.value}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              </a>
            </Link>
          );
        })}
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Common tasks to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.title} href={action.href}>
                    <a className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                      <Icon className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{action.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {action.description}
                        </p>
                      </div>
                    </a>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Latest changes to your bot configuration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${
                    activity.type === 'create' ? 'bg-green-500' :
                    activity.type === 'update' ? 'bg-blue-500' :
                    activity.type === 'config' ? 'bg-yellow-500' :
                    'bg-purple-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {activity.action}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {activity.target}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {activity.time}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}