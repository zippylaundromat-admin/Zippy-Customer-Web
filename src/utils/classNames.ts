/** Join optional class names; keep conflicting Tailwind utilities out of inputs. */
export function classNames(
  ...values: (string | false | null | undefined)[]
): string {
  return values.filter(Boolean).join(' ')
}
