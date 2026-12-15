// La carpeta de UI es la única que importa React Aria.
import type { ReactNode } from 'react';
import { Dialog as AriaDialog, Heading, Modal } from 'react-aria-components';

interface DialogProps {
  title: string;
  children: ReactNode;
}

export function Dialog({ title, children }: DialogProps) {
  return (
    <Modal className="c-dialog">
      <AriaDialog className="c-dialog__body">
        <Heading slot="title">{title}</Heading>
        {children}
      </AriaDialog>
    </Modal>
  );
}
