import { Plus } from 'lucide-react';
import { CSSProperties, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AddTransactionForm } from '@/features/finances/components/AddTransactionForm';
import { SavedTransaction } from '@/features/finances/hooks/useAddTransaction';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useVisibleViewport } from '@/hooks/useVisibleViewport';

interface AddTransactionProps {
  onSaved: (transaction: SavedTransaction) => void;
}

export const AddTransaction = ({ onSaved }: AddTransactionProps) => {
  const { translate } = useAppTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const { top, height } = useVisibleViewport();

  useEffect(() => {
    if (isOpen) document.activeElement?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, height]);

  const title = translate('money-add-transaction', {
    defaultValue: 'Add transaction',
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="h-[42px] gap-1.5 text-[13px] has-[>svg]:pr-2.5 has-[>svg]:pl-1.5 md:h-10 md:gap-2 md:text-sm md:has-[>svg]:pr-[15px] md:has-[>svg]:pl-3">
          <Plus aria-hidden="true" />
          <span className="md:hidden">
            {translate('money-add', { defaultValue: 'Add' })}
          </span>
          <span className="max-md:hidden">{title}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        closeLabel={translate('money-close', { defaultValue: 'Close' })}
        style={
          {
            '--visible-top': `${top}px`,
            '--visible-height': `${height}px`,
          } as CSSProperties
        }
        className="top-[calc(var(--visible-top)+var(--visible-height))] flex max-h-(--visible-height) max-w-none translate-y-[-100%] flex-col gap-0 rounded-[22px] border-0 p-0 transition-none max-md:rounded-b-none sm:max-w-none md:top-[calc(var(--visible-top)+var(--visible-height)/2)] md:max-h-[calc(var(--visible-height)-2rem)] md:max-w-[454px] not-dark:[--foreground:#392d29] md:translate-y-[-50%] md:[&>[data-slot=dialog-close]]:top-[13px] md:[&>[data-slot=dialog-close]]:right-3.5 lg:[&>[data-slot=dialog-close]]:top-2 lg:[&>[data-slot=dialog-close]]:right-2"
      >
        <DialogTitle className="py-4 pr-14 pl-[18px] text-xl leading-7 tracking-[-0.6px] md:py-[18px] md:pl-6 md:text-[21px] lg:py-3.5">
          {title}
        </DialogTitle>
        <AddTransactionForm
          onSaved={onSaved}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
