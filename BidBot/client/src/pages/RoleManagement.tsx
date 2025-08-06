import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Users, Shield, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { RoleConfigForm } from '@/components/role-config-form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { RoleConfig } from '@shared/schema';

const GUILD_ID = '123456789012345678';

export default function RoleManagement() {
  const [selectedRole, setSelectedRole] = useState<RoleConfig | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();

  const { data: roles, isLoading } = useQuery({
    queryKey: ['/role-configs', GUILD_ID]
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/role-config/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/role-configs', GUILD_ID] });
      toast({
        title: 'Role configuration deleted',
        description: 'Role configuration has been removed successfully.'
      });
    }
  });

  const toggleAutoAssignMutation = useMutation({
    mutationFn: ({ id, autoAssign }: { id: number; autoAssign: number }) => 
      apiRequest(`/role-config/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ autoAssign: autoAssign ? 0 : 1 })
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/role-configs', GUILD_ID] });
    }
  });

  const handleEdit = (role: RoleConfig) => {
    setSelectedRole(role);
    setIsFormOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this role configuration?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleAutoAssign = (role: RoleConfig) => {
    toggleAutoAssignMutation.mutate({ id: role.id!, autoAssign: role.autoAssign || 0 });
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedRole(null);
  };

  const getPermissions = (permissionsJson?: string | null) => {
    if (!permissionsJson) return [];
    try {
      const permissions = JSON.parse(permissionsJson);
      return Array.isArray(permissions) ? permissions : [];
    } catch {
      return [];
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Loading role configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Role Management</h1>
          <p className="text-muted-foreground">
            Configure role assignments and permissions for your Discord server
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedRole(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Role Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedRole ? 'Edit Role Configuration' : 'Add Role Configuration'}
              </DialogTitle>
            </DialogHeader>
            <RoleConfigForm
              guildId={GUILD_ID}
              role={selectedRole}
              onSuccess={handleFormClose}
              onCancel={handleFormClose}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Role Configurations Grid */}
      {!roles || roles.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Users className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No role configurations yet</h3>
            <p className="text-muted-foreground text-center mb-6 max-w-md">
              Configure roles to automate permissions and manage user access to auction features.
            </p>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setSelectedRole(null)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Role Configuration
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Role Configuration</DialogTitle>
                </DialogHeader>
                <RoleConfigForm
                  guildId={GUILD_ID}
                  role={selectedRole}
                  onSuccess={handleFormClose}
                  onCancel={handleFormClose}
                />
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role: RoleConfig) => {
            const permissions = getPermissions(role.permissions);
            
            return (
              <Card key={role.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      <div>
                        <CardTitle className="text-lg">{role.name}</CardTitle>
                        <CardDescription className="text-sm">
                          Role ID: {role.roleId}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant={role.autoAssign ? 'default' : 'secondary'}>
                      {role.autoAssign ? 'Auto Assign' : 'Manual'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Role Information */}
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">
                        Configuration Details
                      </p>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="font-medium">Auto Assignment:</span> {role.autoAssign ? 'Enabled' : 'Disabled'}
                        </p>
                      </div>
                    </div>

                    {/* Permissions */}
                    {permissions.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">
                          Custom Permissions
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {permissions.slice(0, 3).map((permission: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                          {permissions.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{permissions.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(role)}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleAutoAssign(role)}
                      >
                        <Settings className="h-3 w-3 mr-1" />
                        {role.autoAssign ? 'Disable' : 'Enable'} Auto
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(role.id!)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}