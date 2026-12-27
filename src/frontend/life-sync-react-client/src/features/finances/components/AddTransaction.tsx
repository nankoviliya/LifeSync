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
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useVisibleViewport } from '@/hooks/useVisibleViewport';

export const AddTransaction = () => {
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
        <Button className="h-[42px] has-[>svg]:px-2.5 md:h-10 md:has-[>svg]:px-3">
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
        className="top-[calc(var(--visible-top)+var(--visible-height))] flex max-h-(--visible-height) max-w-none translate-y-[-100%] flex-col gap-0 rounded-[22px] border-0 p-0 transition-none max-md:rounded-b-none sm:max-w-none md:top-[calc(var(--visible-top)+var(--visible-height)/2)] md:max-h-[calc(var(--visible-height)-2rem)] md:max-w-[453px] md:translate-y-[-50%]"
      >
        <DialogTitle className="py-[17px] pr-14 pl-[18px] text-xl tracking-[-0.03em] md:py-[15px] md:pl-6">
          {title}
        </DialogTitle>
        <AddTransactionForm onClose={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};
