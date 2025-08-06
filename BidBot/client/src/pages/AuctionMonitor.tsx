import { useQuery } from '@tanstack/react-query';
import { Gavel, Clock, User, DollarSign, Calendar, TrendingUp, Activity } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Auction } from '@shared/schema';

const GUILD_ID = '123456789012345678';

export default function AuctionMonitor() {
  const { data: auctions, isLoading } = useQuery({
    queryKey: ['/auctions', GUILD_ID]
  });

  const { data: activeAuctions } = useQuery({
    queryKey: ['/active-auctions', GUILD_ID]
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'pending': return 'secondary';
      case 'ended': return 'outline';
      case 'completed': return 'default';
      default: return 'secondary';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Live';
      case 'pending': return 'Pending';
      case 'ended': return 'Ended';
      case 'completed': return 'Completed';
      default: return status;
    }
  };

  const formatTimestamp = (timestamp?: number | null) => {
    if (!timestamp) return 'Not set';
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const stats = {
    total: auctions?.length || 0,
    active: activeAuctions?.length || 0,
    completed: auctions?.filter((a: Auction) => a.status === 'completed').length || 0,
    pending: auctions?.filter((a: Auction) => a.status === 'pending').length || 0
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Gavel className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Loading auction data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Auction Monitor</h1>
        <p className="text-muted-foreground">
          Track and monitor all auction activity in your Discord server
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Auctions</CardTitle>
            <Gavel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Auctions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">Currently running</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
            <p className="text-xs text-muted-foreground">Finished auctions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
            <p className="text-xs text-muted-foreground">Waiting to start</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Auctions */}
      {activeAuctions && activeAuctions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Active Auctions
            </CardTitle>
            <CardDescription>
              Currently running auctions that need attention
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeAuctions.map((auction: Auction) => (
                <div key={auction.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{auction.itemName}</p>
                    <p className="text-sm text-muted-foreground">
                      {auction.description || 'No description'}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(auction.durationMinutes || 10)}
                      </span>
                      {auction.startingPrice && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {auction.startingPrice}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={getStatusColor(auction.status)} className="mb-2">
                      {getStatusLabel(auction.status)}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      Started {formatTimestamp(auction.startedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Auctions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gavel className="h-5 w-5" />
            All Auctions
          </CardTitle>
          <CardDescription>
            Complete history of auction activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!auctions || auctions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Gavel className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No auctions yet</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                No auction activity has been recorded yet. Auctions created through Discord will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {auctions.map((auction: Auction) => (
                <div key={auction.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <p className="font-medium">{auction.itemName}</p>
                      <Badge variant={getStatusColor(auction.status)}>
                        {getStatusLabel(auction.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {auction.description || 'No description provided'}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Created {formatTimestamp(auction.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(auction.durationMinutes || 10)} duration
                      </span>
                      {auction.startingPrice && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Starting: {auction.startingPrice}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right space-y-1">
                    {auction.winnerId && auction.winningBid && (
                      <div className="text-sm">
                        <p className="font-medium text-green-600">
                          Won: {auction.winningBid}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <User className="h-3 w-3" />
                          Winner ID: {auction.winnerId.slice(0, 8)}...
                        </p>
                      </div>
                    )}
                    <div className="flex gap-2">
                      {auction.channelId && (
                        <Button variant="outline" size="sm" asChild>
                          <a 
                            href={`https://discord.com/channels/${GUILD_ID}/${auction.channelId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View Channel
                          </a>
                        </Button>
                      )}
                      {auction.transactionChannelId && (
                        <Button variant="outline" size="sm" asChild>
                          <a 
                            href={`https://discord.com/channels/${GUILD_ID}/${auction.transactionChannelId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Transaction
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}