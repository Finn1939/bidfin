import { Button } from '@/components/ui/button';
import type { DashboardConfig } from '@shared/schema';

interface PanelPreviewProps {
  config: DashboardConfig;
  onClose: () => void;
}

export function PanelPreview({ config }: PanelPreviewProps) {
  const fields = config.fields ? JSON.parse(config.fields) : [];
  
  const getButtonVariant = (style: string) => {
    switch (style) {
      case 'Primary': return 'default';
      case 'Secondary': return 'secondary';
      case 'Success': return 'default';
      case 'Danger': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-4">
      {/* Discord Embed Preview */}
      <div 
        className="rounded-l-md border-l-4 bg-gray-50 dark:bg-gray-900 p-4"
        style={{ borderLeftColor: config.color }}
      >
        {/* Embed Title */}
        <h3 className="font-bold text-lg mb-2" style={{ color: config.color }}>
          {config.title}
        </h3>
        
        {/* Embed Description */}
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
          {config.description}
        </p>
        
        {/* Embed Fields */}
        {fields.length > 0 && (
          <div className={`space-y-2 ${fields.some((f: any) => f.inline) ? 'grid grid-cols-2 gap-2' : ''}`}>
            {fields.map((field: any, index: number) => (
              <div key={index} className={field.inline ? 'col-span-1' : 'col-span-2'}>
                <h4 className="font-medium text-sm">{field.name}</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-line">
                  {field.value}
                </p>
              </div>
            ))}
          </div>
        )}
        
        {/* Thumbnail */}
        {config.thumbnailUrl && (
          <div className="mt-3">
            <img 
              src={config.thumbnailUrl} 
              alt="Embed thumbnail" 
              className="w-16 h-16 rounded object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
        
        {/* Footer */}
        {config.footerText && (
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-3">
            {config.footerText}
          </p>
        )}
      </div>
      
      {/* Button Preview */}
      <div className="flex justify-center">
        <Button 
          variant={getButtonVariant(config.buttonStyle)} 
          className="min-w-[120px]"
        >
          {config.buttonText}
        </Button>
      </div>
      
      {/* Configuration Details */}
      <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
        <p><strong>Type:</strong> {config.type === 'auction_panel' ? 'Auction Panel' : 'Ticket Panel'}</p>
        <p><strong>Status:</strong> {config.isActive ? 'Active' : 'Inactive'}</p>
        <p><strong>Color:</strong> {config.color}</p>
        <p><strong>Button Style:</strong> {config.buttonStyle}</p>
      </div>
    </div>
  );
}