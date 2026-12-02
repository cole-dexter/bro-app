'use client';

import { useFormState } from 'react-dom';
import { Form } from '../form';
import { SubmitButton } from '../submit-button';

type RegisterState = { error?: string } | null | undefined;

interface RegisterFormProps {
  registerAction: (
    prevState: RegisterState,
    formData: FormData
  ) => Promise<RegisterState>;
}

export default function RegisterForm({ registerAction }: RegisterFormProps) {
  const [state, formAction] = useFormState<RegisterState, FormData>(
    registerAction,
    null
  );

  return (
    <>
      {state?.error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
        >
          {state.error}
        </div>
      )}

      <Form action={formAction} includeUsername={true}>
        <SubmitButton>Create account</SubmitButton>
      </Form>
    </>
  );
}
