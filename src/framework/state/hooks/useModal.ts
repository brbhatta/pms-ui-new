import { useCallback } from 'react';
import { StoredModalState } from '../store/StateTypes.ts';
import { useContextState } from '../store/useContextState.ts';

export type UseModalHook = Readonly<{
  /** The ID of the modal, used as a globally unique key to store the state of the modal. */
  modalId: string;
  /** `true` if the modal is open. `false` otherwise. */
  isOpen: boolean;
  /** Toggle the `isOpen` state of the modal. */
  toggle: () => void;
  /** Set the `isOpen` state to `false`. */
  hide: () => void;
  /** Set the `isOpen` state to `true`. */
  show: () => void;
}>;

/**
 * Returns an object with properties allowing you to control the state of a modal.
 *
 * The provided `modalId` is used as a globally unique key, allowing the same state to be retrieved any time
 * `useModal` is used with the same `modalId`.
 *
 * @example
 *
 * const myModal = useModal("my-modal")
 *
 * return (
 *   <div>
 *     <Button onClick={modal.show}>Click to open</Button>
 *     <Modal onClose={modal.hide} open={modal.isOpen}>
 *       <p>The modal ID is <code>{modal.modalId}</code></p>
 *       <Button onClick={modal.hide}>Click to hide</Button>
 *     </Modal>
 *   </div
 * )
 *
 * @deprecated Use `@fnox/finance-common-frontend/dist/modules/modals/useModal` instead.
 */
export function useModal(modalId: string): UseModalHook {
  const modalKey = `modal/${modalId}`;
  const [state, setState] = useContextState<StoredModalState>(modalKey);

  const toggle = useCallback(() => {
    setState(s => ({
      key: modalKey,
      modalId: modalId,
      isOpen: !(s?.isOpen ?? false)
    }));
  }, [setState, modalId, modalKey]);

  const hide = useCallback(() => {
    setState({
      key: modalKey,
      modalId: modalId,
      isOpen: false
    });
  }, [setState, modalId, modalKey]);

  const show = useCallback(() => {
    setState({
      key: modalKey,
      modalId: modalId,
      isOpen: true
    });
  }, [setState, modalId, modalKey]);

  return {
    modalId,
    isOpen: state?.isOpen ?? false,
    toggle,
    hide,
    show,
  };
}
