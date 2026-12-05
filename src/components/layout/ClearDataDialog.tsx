import { Trash2 } from 'lucide-react';
import { useOpenROE } from '../../context/OpenROEContext';
import { getTranslations } from '../../data/i18n';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

interface ClearDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmClear: () => void;
}

export function ClearDataDialog({
  open,
  onOpenChange,
  onConfirmClear,
}: ClearDataDialogProps) {
  const { settings } = useOpenROE();
  const t = getTranslations(settings.language);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.clearDialog.title}</DialogTitle>
          <DialogDescription>{t.clearDialog.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t.common.cancel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              onConfirmClear();
              onOpenChange(false);
            }}
          >
            <Trash2 className="h-4 w-4" />
            {t.common.clearAllData}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
