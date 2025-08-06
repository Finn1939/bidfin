import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Save, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { insertGuildSettingsSchema } from '@shared/schema';
import type { GuildSettings, InsertGuildSettings } from '@shared/schema';
import { z } from 'zod';

const GUILD_ID = '123456789012345678';

type FormData = z.infer<typeof insertGuildSettingsSchema>;

export default function GuildSettings() {
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['/guild-settings', GUILD_ID]
  });

  const form = useForm<FormData>({
    resolver: zodResolver(insertGuildSettingsSchema.partial()),
    values: settings || {
      guildId: GUILD_ID,
      adminRoleId: '',
      bidderRoleId: '',
      logChannelId: '',
      auctionCategoryId: '',
      transactionCategoryId: ''
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<InsertGuildSettings>) => 
      apiRequest(`/guild-settings/${GUILD_ID}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/guild-settings', GUILD_ID] });
      toast({
        title: 'Settings updated',
        description: 'Guild settings have been updated successfully.'
      });
    }
  });

  const onSubmit = (data: FormData) => {
    // Filter out empty strings to avoid overriding with empty values
    const cleanData = Object.entries(data).reduce((acc, [key, value]) => {
      if (value && value.trim() !== '') {
        acc[key as keyof FormData] = value;
      }
      return acc;
    }, {} as Partial<FormData>);

    updateMutation.mutate(cleanData);
  };

  const isSubmitting = updateMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Settings className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Loading guild settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Guild Settings</h1>
        <p className="text-muted-foreground">
          Configure core bot settings for your Discord server
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Role Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Role Configuration</CardTitle>
              <CardDescription>
                Set up the key roles used by the auction bot
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="adminRoleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Admin Role ID</FormLabel>
                      <FormControl>
                        <Input placeholder="123456789012345678" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormDescription>
                        Role with full bot management permissions
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bidderRoleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bidder Role ID</FormLabel>
                      <FormControl>
                        <Input placeholder="123456789012345678" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormDescription>
                        Role required to participate in auctions
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Channel Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Channel Configuration</CardTitle>
              <CardDescription>
                Configure channels and categories for bot operations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="logChannelId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Log Channel ID</FormLabel>
                    <FormControl>
                      <Input placeholder="123456789012345678" {...field} value={field.value || ''} />
                    </FormControl>
                    <FormDescription>
                      Channel where bot logs and audit events are sent
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="auctionCategoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Auction Category ID</FormLabel>
                      <FormControl>
                        <Input placeholder="123456789012345678" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormDescription>
                        Category where auction channels are created
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="transactionCategoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Category ID</FormLabel>
                      <FormControl>
                        <Input placeholder="123456789012345678" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormDescription>
                        Category where transaction channels are created
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card>
            <CardHeader>
              <CardTitle>Getting IDs from Discord</CardTitle>
              <CardDescription>
                How to find role and channel IDs in Discord
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <p className="font-medium text-foreground mb-1">Enable Developer Mode:</p>
                  <p>Go to Discord Settings → Advanced → Enable "Developer Mode"</p>
                </div>
                <div>
                  <p className="font-medium text-foreground mb-1">Get Role IDs:</p>
                  <p>Server Settings → Roles → Right-click any role → "Copy ID"</p>
                </div>
                <div>
                  <p className="font-medium text-foreground mb-1">Get Channel/Category IDs:</p>
                  <p>Right-click any channel or category → "Copy ID"</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end">
            <Button type="submit" disabled={isSubmitting}>
              <Save className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}