/**
 * A toastable error message.
 */
export type ErrorMessage = {
  /**
   * An error category code.
   *
   * Not actually visible in the toast message.
   */
  code: string
  /**
   * The message shown in the toast message.
   */
  message: string
};
