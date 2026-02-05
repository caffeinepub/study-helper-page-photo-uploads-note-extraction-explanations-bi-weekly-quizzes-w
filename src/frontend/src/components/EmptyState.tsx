interface EmptyStateProps {
  imageSrc: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function EmptyState({ imageSrc, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <img 
        src={imageSrc} 
        alt={title}
        className="w-full max-w-md mb-6 opacity-80"
      />
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-md">{description}</p>
      {action}
    </div>
  );
}
