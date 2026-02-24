"use client";

import { useEffect, useState } from "react";

type ToastProps = {
  message: string;
  onClose: () => void;
  duration?: number;
};

export function Toast({ message, onClose, duration = 2000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      className={`fixed top-4 right-4 z-[100] rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition-all duration-300 ${
        visible ? "toast-enter opacity-100" : "opacity-0 translate-y-[-10px]"
      }`}
    >
      {message}
    </div>
  );
}
