interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-space-16 text-center">
      <h3 className="text-h3 font-semibold text-text-primary mb-space-2">{title}</h3>
      {description && (
        <p className="text-body text-text-secondary max-w-md mb-space-6">{description}</p>
      )}
      {action}
    </div>
  );
}
