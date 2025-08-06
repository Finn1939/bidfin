import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Eye, Palette, Star, StarOff } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EmbedTemplateForm } from '@/components/embed-template-form';
import { EmbedPreview } from '@/components/embed-preview';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { EmbedTemplate } from '@shared/schema';

const GUILD_ID = '123456789012345678';

export default function EmbedTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<EmbedTemplate | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const { toast } = useToast();

  const { data: templates, isLoading } = useQuery({
    queryKey: ['/embed-templates', GUILD_ID]
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/embed-template/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/embed-templates', GUILD_ID] });
      toast({
        title: 'Template deleted',
        description: 'Embed template has been removed successfully.'
      });
    }
  });

  const toggleDefaultMutation = useMutation({
    mutationFn: ({ id, isDefault }: { id: number; isDefault: number }) => 
      apiRequest(`/embed-template/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ isDefault: isDefault ? 0 : 1 })
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/embed-templates', GUILD_ID] });
    }
  });

  const handleEdit = (template: EmbedTemplate) => {
    setSelectedTemplate(template);
    setIsFormOpen(true);
  };

  const handlePreview = (template: EmbedTemplate) => {
    setSelectedTemplate(template);
    setIsPreviewOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this template?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleDefault = (template: EmbedTemplate) => {
    toggleDefaultMutation.mutate({ id: template.id!, isDefault: template.isDefault || 0 });
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedTemplate(null);
  };

  const handlePreviewClose = () => {
    setIsPreviewOpen(false);
    setSelectedTemplate(null);
  };

  const getTypeIcon = (type: string) => {
    const typeMap: Record<string, string> = {
      'auction_create': '🔨',
      'auction_live': '⏰',
      'transaction': '💰',
      'notification': '🔔',
      'welcome': '👋',
      'error': '⚠️'
    };
    return typeMap[type] || '📝';
  };

  const getTypeName = (type: string) => {
    const typeMap: Record<string, string> = {
      'auction_create': 'Auction Creation',
      'auction_live': 'Live Auction',
      'transaction': 'Transaction',
      'notification': 'Notification',
      'welcome': 'Welcome Message',
      'error': 'Error Message'
    };
    return typeMap[type] || type;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Palette className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Embed Templates</h1>
          <p className="text-muted-foreground">
            Create and customize embed designs for different bot interactions
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedTemplate(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedTemplate ? 'Edit Embed Template' : 'Create Embed Template'}
              </DialogTitle>
            </DialogHeader>
            <EmbedTemplateForm
              guildId={GUILD_ID}
              template={selectedTemplate}
              onSuccess={handleFormClose}
              onCancel={handleFormClose}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Templates Grid */}
      {!templates || templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Palette className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No embed templates yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Create your first embed template to customize how your bot messages appear to users.
            </p>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setSelectedTemplate(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Template
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Embed Template</DialogTitle>
                </DialogHeader>
                <EmbedTemplateForm
                  guildId={GUILD_ID}
                  template={selectedTemplate}
                  onSuccess={handleFormClose}
                  onCancel={handleFormClose}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template: EmbedTemplate) => (
            <Card key={template.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(template.type)}</span>
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {getTypeName(template.type)}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {template.isDefault ? (
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    ) : null}
                    <Badge variant={template.isDefault ? 'default' : 'secondary'}>
                      {template.isDefault ? 'Default' : 'Custom'}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-sm">{template.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {template.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: template.color }}
                      title={`Color: ${template.color}`}
                    />
                    {template.footerText && (
                      <Badge variant="outline" className="text-xs">
                        Has Footer
                      </Badge>
                    )}
                    {template.fields && JSON.parse(template.fields).length > 0 && (
                      <Badge variant="outline" className="text-xs">
                        {JSON.parse(template.fields).length} Fields
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePreview(template)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Preview
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(template)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleDefault(template)}
                    >
                      {template.isDefault ? (
                        <StarOff className="h-3 w-3" />
                      ) : (
                        <Star className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(template.id!)}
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
            <DialogTitle>Embed Preview</DialogTitle>
          </DialogHeader>
          {selectedTemplate && (
            <EmbedPreview template={selectedTemplate} onClose={handlePreviewClose} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}