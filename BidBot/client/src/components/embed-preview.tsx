import type { EmbedTemplate } from '@shared/schema';

interface EmbedPreviewProps {
  template: EmbedTemplate;
  onClose: () => void;
}

export function EmbedPreview({ template }: EmbedPreviewProps) {
  const fields = template.fields ? JSON.parse(template.fields) : [];

  return (
    <div className="space-y-4">
      {/* Discord Embed Preview */}
      <div 
        className="rounded-l-md border-l-4 bg-gray-50 dark:bg-gray-900 p-4"
        style={{ borderLeftColor: template.color }}
      >
        {/* Embed Title */}
        <h3 className="font-bold text-lg mb-2" style={{ color: template.color }}>
          {template.title}
        </h3>
        
        {/* Embed Description */}
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-line">
          {template.description}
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
        {template.thumbnailUrl && (
          <div className="mt-3">
            <img 
              src={template.thumbnailUrl} 
              alt="Embed thumbnail" 
              className="w-16 h-16 rounded object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
        
        {/* Footer */}
        {template.footerText && (
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-3">
            {template.footerText}
          </p>
        )}
      </div>
      
      {/* Template Details */}
      <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
        <p><strong>Template Name:</strong> {template.name}</p>
        <p><strong>Type:</strong> {template.type}</p>
        <p><strong>Status:</strong> {template.isDefault ? 'Default Template' : 'Custom Template'}</p>
        <p><strong>Color:</strong> {template.color}</p>
        {fields.length > 0 && (
          <p><strong>Fields:</strong> {fields.length} field{fields.length !== 1 ? 's' : ''}</p>
        )}
      </div>
    </div>
  );
}