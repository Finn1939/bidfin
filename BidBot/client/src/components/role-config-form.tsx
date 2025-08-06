import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { insertRoleConfigSchema } from '@shared/schema';
import type { RoleConfig, InsertRoleConfig } from '@shared/schema';
import { z } from 'zod';
import { useState } from 'react';

interface RoleConfigFormProps {
  guildId: string;
  role?: RoleConfig | null;
  onSuccess: () => void;
  onCancel: () => void;
}

type FormData = z.infer<typeof insertRoleConfigSchema>;

const COMMON_PERMISSIONS = [
  'bidding',
  'auction_create',
  'auction_manage',
  'transaction_view',
  'admin_access',
  'role_assign',
  'channel_access',
  'priority_support'
];

export function RoleConfigForm({ guildId, role, onSuccess, onCancel }: RoleConfigFormProps) {
  const { toast } = useToast();
  const [customPermissions, setCustomPermissions] = useState<string[]>(
    role?.permissions ? JSON.parse(role.permissions) : []
  );
  const [newPermission, setNewPermission] = useState('');
  
  const form = useForm<FormData>({
    resolver: zodResolver(insertRoleConfigSchema),
    defaultValues: {
      guildId,
      name: role?.name || '',
      roleId: role?.roleId || '',
      autoAssign: role?.autoAssign || 0,
      permissions: role?.permissions || '[]'
    }
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertRoleConfig) => 
      apiRequest('/role-config', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/role-configs', guildId] });
      toast({
        title: 'Role configuration created',
        description: 'Role configuration has been created successfully.'
      });
      onSuccess();
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertRoleConfig) => 
      apiRequest(`/role-config/${role!.id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/role-configs', guildId] });
      toast({
        title: 'Role configuration updated',
        description: 'Role configuration has been updated successfully.'
      });
      onSuccess();
    }
  });

  const onSubmit = (data: FormData) => {
    const formData = {
      ...data,
      permissions: JSON.stringify(customPermissions)
    };
    
    if (role) {
      updateMutation.mutate(formData);
    } else {
      createMutation.mutate(formData);
    }
  };

  const addPermission = (permission: string) => {
    if (permission && !customPermissions.includes(permission)) {
      setCustomPermissions([...customPermissions, permission]);
    }
  };

  const removePermission = (permission: string) => {
    setCustomPermissions(customPermissions.filter(p => p !== permission));
  };

  const addCustomPermission = () => {
    if (newPermission.trim()) {
      addPermission(newPermission.trim());
      setNewPermission('');
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Role Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Configuration Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Premium Bidders" {...field} />
                  </FormControl>
                  <FormDescription>
                    A friendly name to identify this role configuration
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="roleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Discord Role ID</FormLabel>
                  <FormControl>
                    <Input placeholder="123456789012345678" {...field} />
                  </FormControl>
                  <FormDescription>
                    The actual Discord role ID from your server. Enable Developer Mode in Discord to copy role IDs.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="autoAssign"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3 space-y-0">
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={field.value === 1}
                      onChange={(e) => field.onChange(e.target.checked ? 1 : 0)}
                      className="rounded"
                    />
                  </FormControl>
                  <div>
                    <FormLabel className="text-sm font-normal">Enable Auto Assignment</FormLabel>
                    <FormDescription className="text-xs">
                      Automatically assign this role to users when they perform certain actions
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Permissions */}
        <Card>
          <CardHeader>
            <CardTitle>Permissions & Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Common Permissions */}
            <div>
              <h4 className="font-medium text-sm mb-3">Common Permissions</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {COMMON_PERMISSIONS.map((permission) => (
                  <div key={permission} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={permission}
                      checked={customPermissions.includes(permission)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          addPermission(permission);
                        } else {
                          removePermission(permission);
                        }
                      }}
                      className="rounded"
                    />
                    <label htmlFor={permission} className="text-sm font-normal">
                      {permission.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Permissions */}
            <div>
              <h4 className="font-medium text-sm mb-3">Custom Permissions</h4>
              
              {/* Add Custom Permission */}
              <div className="flex items-center gap-2 mb-3">
                <Input
                  placeholder="Enter custom permission"
                  value={newPermission}
                  onChange={(e) => setNewPermission(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomPermission();
                    }
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={addCustomPermission}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Current Permissions */}
              {customPermissions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {customPermissions.map((permission) => (
                    <div
                      key={permission}
                      className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-sm"
                    >
                      <span>{permission}</span>
                      <button
                        type="button"
                        onClick={() => removePermission(permission)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No permissions configured yet. Select from common permissions or add custom ones.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : role ? 'Update Role Configuration' : 'Create Role Configuration'}
          </Button>
        </div>
      </form>
    </Form>
  );
}