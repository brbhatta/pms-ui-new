
export function errorAsPlainObject(e: any) {
  if (e instanceof Error) {
    return { name: e.name, message: e.message, ...e as any };
  } else {
    return e as any;
  }
}
