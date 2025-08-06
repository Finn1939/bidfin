import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { embedTemplateFormSchema } from '@shared/schema';
import type { EmbedTemplate, InsertEmbedTemplate } from '@shared/schema';
import { z } from 'zod';

interface EmbedTemplateFormProps {
  guildId: string;
  template?: EmbedTemplate | null;
  onSuccess: () => void;
  onCancel: () => void;
}

type FormData = z.infer<typeof embedTemplateFormSchema>;

const TEMPLATE_TYPES = [
  { value: 'auction_create', label: 'Auction Creation' },
  { value: 'auction_live', label: 'Live Auction' },
  { value: 'transaction', label: 'Transaction' },
  { value: 'notification', label: 'Notification' },
  { value: 'welcome', label: 'Welcome Message' },
  { value: 'error', label: 'Error Message' },
  { value: 'custom', label: 'Custom' }
];

export function EmbedTemplateForm({ guildId, template, onSuccess, onCancel }: EmbedTemplateFormProps) {
  const { toast } = useToast();
  
  const form = useForm<FormData>({
    resolver: zodResolver(embedTemplateFormSchema),
    defaultValues: {
      guildId,
      name: template?.name || '',
      type: template?.type || 'custom',
      title: template?.title || '',
      description: template?.description || '',
      color: template?.color || '#8B0000',
      thumbnailUrl: template?.thumbnailUrl || '',
      footerText: template?.footerText || '',
      fields: template?.fields ? JSON.parse(template.fields) : [],
      isDefault: template?.isDefault || 0
    }
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertEmbedTemplate) => 
      apiRequest('/embed-template', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/embed-templates', guildId] });
      toast({
        title: 'Template created',
        description: 'Embed template has been created successfully.'
      });
      onSuccess();
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: InsertEmbedTemplate) => 
      apiRequest(`/embed-template/${template!.id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/embed-templates', guildId] });
      toast({
        title: 'Template updated',
        description: 'Embed template has been updated successfully.'
      });
      onSuccess();
    }
  });

  const onSubmit = (data: FormData) => {
    if (template) {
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
                    <FormLabel>Template Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My Auction Template" {...field} />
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
                    <FormLabel>Template Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select template type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TEMPLATE_TYPES.map((type) => (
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
                    <Input placeholder="**PREMIUM ITEM - L I V E   A U C T I O N**" {...field} />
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
                      placeholder="Auction is now live! Place your bids below."
                      rows={3}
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
                    <div className="flex items-center gap-3">
                      <FormControl>
                        <Input type="color" className="w-16 h-9" {...field} />
                      </FormControl>
                      <FormControl>
                        <Input placeholder="#8B0000" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center gap-3">
                <FormField
                  control={form.control}
                  name="isDefault"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2 space-y-0">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value === 1}
                          onChange={(e) => field.onChange(e.target.checked ? 1 : 0)}
                          className="rounded"
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal">Set as default template for this type</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              <FormField
                control={form.control}
                name="footerText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Footer Text (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Auction System • Manual winner selection" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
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
                  <span className="text-sm font-medium">Field {index + 1}</span>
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
                          <Input placeholder="Starting Price" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex items-center gap-2 pt-6">
                    <FormField
                      control={form.control}
                      name={`fields.${index}.inline`}
                      render={({ field }) => (
                        <FormItem className="flex items-center gap-2 space-y-0">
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
                          placeholder="$100 USD"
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
            {isLoading ? 'Saving...' : template ? 'Update Template' : 'Create Template'}
          </Button>
        </div>
      </form>
    </Form>
  );
}