import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { dashboardConfigFormSchema } from '@shared/schema';
import type { DashboardConfig, InsertDashboardConfig } from '@shared/schema';
import { z } from 'zod';

interface PanelConfigFormProps {
  guildId: string;
  config?: DashboardConfig | null;
  onSuccess: () => void;
  onCancel: () => void;
}

type FormData = z.infer<typeof dashboardConfigFormSchema>;

const BUTTON_STYLES = [
  { value: 'Primary', label: 'Primary (Blue)' },
  { value: 'Secondary', label: 'Secondary (Gray)' },
  { value: 'Success', label: 'Success (Green)' },
  { value: 'Danger', label: 'Danger (Red)' }
];

const PANEL_TYPES = [
  { value: 'auction_panel', label: 'Auction Panel' },
  { value: 'ticket_panel', label: 'Ticket Panel' }
];

export function PanelConfigForm({ guildId, config, onSuccess, onCancel }: PanelConfigFormProps) {
  const { toast } = useToast();
  
  const form = useForm<FormData>({
    resolver: zodResolver(dashboardConfigFormSchema),
    defaultValues: {
      guildId,
      name: config?.name || '',
      type: config?.type || 'auction_panel',
      title: config?.title || '',
      description: config?.description || '',
      color: config?.color || '#8B0000',
      buttonText: config?.buttonText || '',
      buttonStyle: config?.buttonStyle || 'Danger',
      thumbnailUrl: config?.thumbnailUrl || '',
      footerText: config?.footerText || '',
      fields: config?.fields ? JSON.parse(config.fields) : [],
      isActive: config?.isActive || 1
    }
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertDashboardConfig) => 
      apiRequest('/dashboard-config', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/dashboard-configs', guildId] });
      toast({
        title: 'Configuration created',
        description: 'Panel configuration has been created successfully.'
      });
      onSuccess();
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertDashboardConfig) => 
      apiRequest(`/dashboard-config/${config!.id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/dashboard-configs', guildId] });
      toast({
        title: 'Configuration updated',
        description: 'Panel configuration has been updated successfully.'
      });
      onSuccess();
    }
  });

  const onSubmit = (data: FormData) => {
    if (config) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const addField = () => {
    const currentFields = form.getValues('fields') || [];
    form.setValue('fields', [
      ...currentFields,
      { name: '', value: '', inline: false }
    ]);
  };

  const removeField = (index: number) => {
    const currentFields = form.getValues('fields') || [];
    form.setValue('fields', currentFields.filter((_, i) => i !== index));
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Configuration Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My Auction Panel" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Panel Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select panel type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PANEL_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Embed Title</FormLabel>
                  <FormControl>
                    <Input placeholder="**Auction System**" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Embed Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Create and manage auctions with controlled bidding processes."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Embed Color</FormLabel>
                    <FormControl>
                      <Input type="color" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="buttonStyle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Button Style</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select button style" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BUTTON_STYLES.map((style) => (
                          <SelectItem key={style.value} value={style.value}>
                            {style.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="buttonText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Button Text</FormLabel>
                    <FormControl>
                      <Input placeholder="Create Auction" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="thumbnailUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thumbnail URL (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://example.com/image.png" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="footerText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Footer Text (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Auction System | Winner selected by auction creator" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Embed Fields */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Embed Fields
              <Button type="button" variant="outline" size="sm" onClick={addField}>
                <Plus className="h-4 w-4 mr-2" />
                Add Field
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {form.watch('fields')?.map((_, index) => (
              <div key={index} className="space-y-3 border-b pb-4 mb-4 last:border-b-0">
                <div className="flex items-center justify-between">
                  <Label>Field {index + 1}</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeField(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name={`fields.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Field Name</FormLabel>
                        <FormControl>
                          <Input placeholder="How it works" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex items-center gap-2">
                    <FormField
                      control={form.control}
                      name={`fields.${index}.inline`}
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2">
                          <FormControl>
                            <input
                              type="checkbox"
                              checked={field.value}
                              onChange={field.onChange}
                              className="rounded"
                            />
                          </FormControl>
                          <FormLabel className="text-sm">Inline</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                
                <FormField
                  control={form.control}
                  name={`fields.${index}.value`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Field Value</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="1. Create auction listing\n2. Add item details..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}
            
            {(!form.watch('fields') || form.watch('fields')?.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No fields added yet. Click "Add Field" to create embed fields.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : config ? 'Update Configuration' : 'Create Configuration'}
          </Button>
        </div>
      </form>
    </Form>
  );
}