import {z} from "zod";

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
   * Optional title for the toast.
   */
  title?: string
  /**
   * The message shown in the toast message.
   */
  message: string
};

export const metaDataSchema: z.ZodType<any> = z.object({
  totalResources: z.number(),
  currentPage: z.number(),
  totalPages: z.number(),
  pageSize: z.number(),
});

export type MetaData = z.infer<typeof metaDataSchema>;