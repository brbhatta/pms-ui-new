import { useCallback, useEffect, useState } from 'react';
import { StoredActionState } from '@app/framework/state';
import { useContextState } from '@app/framework/state';
import { ErrorMessage } from '../types';
import { errorAsPlainObject } from '../utils';
import {toast} from "react-toastify";

/**
 * Returned by {@link useAction}.
 *
 * @see useAction
 */
export type UseActionHook<TArgs extends unknown[], TReturnValue = void> = {
  /**
   * The key used to store the action state.
   */
  key: string
  /**
   * `true` if the action is currently executing, `false` otherwise.
   */
  isInProgress: boolean
  /**
   * Non-null if the last execution failed with an error.
   *
   * {@link reset} will set this to `null` again.
   */
  error: any | null
  /**
   * Executes the action, returning an awaitable `Promise`.
   *
   * {@link isInProgress} is `true` for the duration.
   *
   * @see executeAsync
   */
  execute: (...args: TArgs) => Promise<TReturnValue>
  /**
   * Executes the action asynchronously without a return value.
   *
   * {@link isInProgress} is `true` for the duration.
   *
   * @see execute
   */
  executeAsync: (...args: TArgs) => void
  /**
   * Resets the {@link error} state of the action.
   */
  reset: () => void
}

/**
 * The parameters for the {@link ActionType.onError} handler.
 *
 * @see ActionType.onError
 */
export type ErrorHandlerParams<TArgs extends unknown[]> = {
  /**
   * The error encountered.
   */
  error: any
  /**
   * The original arguments to the action.
   */
  args: TArgs
}

/**
 * The definition of an action.
 *
 * @see useAction
 */
export type ActionType<TArgs extends unknown[], TReturnValue = void> = {
  /**
   * The key used to store the state of the action.
   */
  key: string
  /**
   * The actual action function to be run when {@link UseActionHook.execute} is called.
   */
  action: (...args: TArgs) => Promise<TReturnValue>
  /**
   * (Optional)
   *
   * Used to create an {@link ErrorMessage} that is then published as a toast message.
   *
   * The function is assumed to be stable between re-renders, any change after the initial use will not take effect.
   */
  errorMessageFactory?: (e: any) => ErrorMessage;
  /**
   * (Optional)
   *
   * A custom error handler.
   *
   * It is executed before any {@link ActionType.errorMessageFactory} is used.
   *
   * The function is assumed to be stable between re-renders, any change after the initial use will not take effect.
   */
  onError?: (params: ErrorHandlerParams<TArgs>) => Promise<void>
  /**
   * (Optional)
   *
   * Used to create an {@link ErrorMessage} that is then published as a toast message
   * when the action succeeds.
   */
  successMessageFactory?: (result: TReturnValue, args: TArgs) => ErrorMessage;
}

/**
 * @beta
 *
 * Returns the current state of an action.
 *
 * @example
 *
 * const MyActionType: ActionType<[input: string], MyAppState> = {
 *   key: 'MyAction',
 *   action: async (input: string): Promise<void> => {
 *     await someStuffWith(input)
 *   }
 * }
 * ...
 * const myAction = useAction(MyActionType)
 *
 * const handleClick = useCallback(() => myAction.execute("some-input"), [myAction.execute])
 *
 * return (
 *   <div>
 *     <Button onClick={handleClick}></Button>
 *     {myAction.isInProgress && <p>Executing...<p>}
 *     {myAction.error && <p>Oh no! {formatError(myAction.error)}</p>}
 *   </div>
 * )
 *
 * @see UseActionHook
 */
export function useAction<TArgs extends unknown[], TReturnValue = void>(
  type: ActionType<TArgs, TReturnValue>
): UseActionHook<TArgs, TReturnValue> {
  const {
    key,
    action,
    onError,
    errorMessageFactory,
    successMessageFactory,
  } = type;

  const [state, setState] = useContextState<StoredActionState<TReturnValue>>(key);

  const [abortController, setAbortController] = useState<AbortController>(new AbortController());

  const execute = useCallback(
    async (...args: TArgs): Promise<TReturnValue> => {
      setState({
        key: key,
        isInProgress: true,
        error: null,
        returnValue: null,
      });

      try {
        const result = await action(...args) as any;
        setState({
          key: key,
          isInProgress: false,
          error: null,
          returnValue: result,
        });

        const successMessage = successMessageFactory?.(result, args);
        if (successMessage) {
          const text = successMessage.title
            ? `${successMessage.title}: ${successMessage.message}`
            : successMessage.message;
          toast.success(text);
        }

        return result;
      } catch (e: any) {
        if (!abortController.signal.aborted) {
          if (onError || errorMessageFactory) {
            e._wasHandledByActionHook = true;
          }

          setState({
            key: key,
            isInProgress: false,
            error: errorAsPlainObject(e),
            returnValue: null,
          });

          if (onError) {
            await onError({ error: e, args });
          }

          const errorMessage = errorMessageFactory?.(e);
          if (errorMessage) {
            const text = errorMessage.title
              ? `${errorMessage.title}: ${errorMessage.message}`
              : errorMessage.message;
            toast.error(text);
          }

          throw e;
        } else {
          throw new Error('aborted');
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setState, key, action, abortController]
  );

  const executeAsync = useCallback((...args: TArgs) => {
    execute(...args).then().catch(() => {
    });
  }, [execute]);

  const reset = useCallback(() => {
    abortController.abort();
    setState({
      key: key,
      isInProgress: false,
      error: null,
      returnValue: null,
    });
    setAbortController(new AbortController());
  }, [key, setState, abortController, setAbortController]);

  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return {
    key,
    isInProgress: state?.isInProgress ?? false,
    error: state?.error ?? null,
    execute,
    executeAsync,
    reset,
  };
}

window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  // Causes the browser not to log unhandled promise rejection for the error if it was handled by the hook
  if (event.reason._wasHandledByActionHook) {
    event.preventDefault();
  }
});
