"use client";

import { useLayoutEffect, useRef, type KeyboardEventHandler, type ReactNode } from "react";

interface ModalProps {
  label: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
}

export function Modal({ label, onClose, className, children, onKeyDown }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("button, a[href], input, select, textarea")?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  function isOutside(event: React.PointerEvent<HTMLDialogElement> | React.MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return false;
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX >= bounds.right ||
      event.clientY < bounds.top || event.clientY >= bounds.bottom;
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      aria-modal="true"
      className={className}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => { pressedOutside.current = isOutside(event); }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) onClose();
        pressedOutside.current = false;
      }}
    >
      {children}
    </dialog>
  );
}
