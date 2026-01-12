import { Bus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  hasData: boolean;
  onReset?: () => void;
}

export function Header({ hasData, onReset }: HeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="container py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
              <Bus className="w-7 h-7 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                OmniBus Booking Analytics
              </h1>
              <p className="text-primary-foreground/70 text-sm">
                Advance Booking Analysis Dashboard
              </p>
            </div>
          </div>
          
          {hasData && onReset && (
            <Button 
              variant="secondary" 
              size="sm"
              onClick={onReset}
              className="bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 border-0"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Upload New File
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
