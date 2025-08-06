import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Eye, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PanelConfigForm } from '@/components/panel-config-form';
import { PanelPreview } from '@/components/panel-preview';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { DashboardConfig } from '@shared/schema';

const GUILD_ID = '123456789012345678';

export default function PanelConfigurations() {
  const [selectedConfig, setSelectedConfig] = useState<DashboardConfig | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const { toast } = useToast();

  const { data: configs, isLoading } = useQuery({
    queryKey: ['/dashboard-configs', GUILD_ID]
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/dashboard-config/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/dashboard-configs', GUILD_ID] });
      toast({
        title: 'Configuration deleted',
        description: 'Panel configuration has been removed successfully.'
      });
    }
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: number }) => 
      apiRequest(`/dashboard-config/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: isActive ? 0 : 1 })
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/dashboard-configs', GUILD_ID] });
    }
  });

  const handleEdit = (config: DashboardConfig) => {
    setSelectedConfig(config);
    setIsFormOpen(true);
  };

  const handlePreview = (config: DashboardConfig) => {
    setSelectedConfig(config);
    setIsPreviewOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this configuration?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleActive = (config: DashboardConfig) => {
    toggleActiveMutation.mutate({ id: config.id!, isActive: config.isActive || 0 });
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedConfig(null);
  };

  const handlePreviewClose = () => {
    setIsPreviewOpen(false);
    setSelectedConfig(null);
  };

  const getTypeIcon = (type: string) => {
    return type === 'auction_panel' ? '🔨' : '🎫';
  };

  const getTypeName = (type: string) => {
    return type === 'auction_panel' ? 'Auction Panel' : 'Ticket Panel';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Loading configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel Configurations</h1>
          <p className="text-muted-foreground">
            Create and manage auction and ticket panels for your Discord server
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedConfig(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Panel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedConfig ? 'Edit Panel Configuration' : 'Create Panel Configuration'}
              </DialogTitle>
            </DialogHeader>
            <PanelConfigForm
              guildId={GUILD_ID}
              config={selectedConfig}
              onSuccess={handleFormClose}
              onCancel={handleFormClose}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Configurations Grid */}
      {!configs || configs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <MessageSquare className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No panel configurations yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Create your first panel configuration to get started with customizable auction and ticket systems.
            </p>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setSelectedConfig(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Panel
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Panel Configuration</DialogTitle>
                </DialogHeader>
                <PanelConfigForm
                  guildId={GUILD_ID}
                  config={selectedConfig}
                  onSuccess={handleFormClose}
                  onCancel={handleFormClose}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {configs.map((config: DashboardConfig) => (
            <Card key={config.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(config.type)}</span>
                    <div>
                      <CardTitle className="text-lg">{config.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {getTypeName(config.type)}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant={config.isActive ? 'default' : 'secondary'}>
                    {config.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-sm">{config.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {config.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {config.buttonText}
                    </Badge>
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: config.color }}
                      title={`Color: ${config.color}`}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePreview(config)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Preview
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(config)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleActive(config)}
                    >
                      {config.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(config.id!)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Panel Preview</DialogTitle>
          </DialogHeader>
          {selectedConfig && (
            <PanelPreview config={selectedConfig} onClose={handlePreviewClose} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}