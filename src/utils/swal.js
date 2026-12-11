import Swal from 'sweetalert2';

const BASE_BUTTON_CLASSES = {
  confirmPrimary:
    'inline-flex items-center justify-center rounded-xl gradient-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 focus:outline-none cursor-pointer',
  confirmDanger:
    'inline-flex items-center justify-center rounded-xl gradient-coral px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:opacity-95 focus:outline-none cursor-pointer',
  cancel:
    'inline-flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50 px-5 py-2.5 text-sm font-medium text-slate-700 transition-all hover:bg-stone-100 focus:outline-none cursor-pointer',
};

const ToastMixin = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
  customClass: {
    popup: 'swal-luxury-toast',
    title: 'text-sm font-medium text-slate-800',
  },
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export function showSwalToast(message, type = 'success') {
  const icon = ['success', 'error', 'warning', 'info', 'question'].includes(type)
    ? type
    : 'info';

  return ToastMixin.fire({
    icon,
    title: message,
  });
}

export function showSuccessAlert({
  title = 'Success!',
  text = '',
  html = '',
  confirmButtonText = 'Continue',
}) {
  return Swal.fire({
    icon: 'success',
    iconColor: '#0d9488',
    title,
    text: html ? undefined : text,
    html: html || undefined,
    confirmButtonText,
    buttonsStyling: false,
    customClass: {
      popup: 'swal-luxury-popup',
      title: 'text-xl font-bold tracking-tight text-slate-900',
      htmlContainer: 'text-sm text-slate-600',
      confirmButton: BASE_BUTTON_CLASSES.confirmPrimary,
    },
  });
}

export async function showConfirmDialog({
  title = 'Are you sure?',
  text = 'This action cannot be undone.',
  confirmButtonText = 'Confirm',
  cancelButtonText = 'Keep It',
  danger = false,
}) {
  const result = await Swal.fire({
    icon: danger ? 'warning' : 'question',
    iconColor: danger ? '#e11d48' : '#0284c7',
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    buttonsStyling: false,
    customClass: {
      popup: 'swal-luxury-popup',
      title: 'text-xl font-bold tracking-tight text-slate-900',
      htmlContainer: 'text-sm text-slate-600',
      actions: 'gap-3 mt-5',
      confirmButton: danger
        ? BASE_BUTTON_CLASSES.confirmDanger
        : BASE_BUTTON_CLASSES.confirmPrimary,
      cancelButton: BASE_BUTTON_CLASSES.cancel,
    },
  });

  return result.isConfirmed;
}
