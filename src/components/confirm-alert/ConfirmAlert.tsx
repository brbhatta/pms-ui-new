import Swal from 'sweetalert2';

export const ConfirmAlert = async (title?: string, text?: string): Promise<boolean> => {
  const result = await Swal.fire({
    title: title ?? 'Are you sure?',
    text: text ?? `Are you sure you want to perform the action"? This action cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, confirm',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    reverseButtons: true,
  });

  return result.isConfirmed;
};

export default ConfirmAlert