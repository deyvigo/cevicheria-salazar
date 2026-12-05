import { z } from 'zod';

const DOCUMENT_RULES = {
  DNI: { regexp: /^[0-9]{8}$/, message: 'El DNI debe tener 8 dígitos.' },
  CE: {
    regexp: /^[A-Za-z0-9]{9,12}$/,
    message: 'El carné de extranjería debe tener entre 9 y 12 caracteres, solo letras y números.',
  },
  PASAPORTE: {
    regexp: /^[A-Za-z0-9]{6,12}$/,
    message: 'El pasaporte debe tener entre 6 y 12 caracteres, solo letras y números.',
  },
} as const;

export const complaintSchema = z
  .object({
    type: z.enum(['RECLAMO', 'QUEJA'], { message: 'Elige si es un reclamo o una queja.' }),
    firstName: z.string().trim().min(1, 'El nombre es obligatorio.').max(80, 'El nombre es demasiado largo.'),
    lastName: z.string().trim().min(1, 'El apellido es obligatorio.').max(80, 'El apellido es demasiado largo.'),
    documentType: z.enum(['DNI', 'CE', 'PASAPORTE']),
    documentNumber: z.string().trim().min(1, 'El número de documento es obligatorio.'),
    phone: z
      .string()
      .trim()
      .regex(/^9[0-9]{8}$/, 'Ingresa un teléfono de 9 dígitos que empiece con 9.'),
    email: z.string().trim().min(1, 'El correo es obligatorio.').email('Ingresa un correo válido.'),
    minor: z.boolean(),
    guardianName: z.string().trim().max(160, 'Máximo 160 caracteres.'),
    guardianDocumentNumber: z.string().trim().max(12, 'Máximo 12 caracteres.'),
    orderCode: z.string().trim().max(30, 'El código de pedido es demasiado largo.'),
    goodDescription: z.string().trim().min(1, 'Indica el producto o servicio.').max(300, 'Máximo 300 caracteres.'),
    claimedAmount: z
      .string()
      .trim()
      .regex(/^(\d{1,8}([.,]\d{1,2})?)?$/, 'Ingresa un monto válido, por ejemplo 32.50.'),
    detail: z.string().trim().min(1, 'Cuéntanos qué pasó.').max(2000, 'Máximo 2000 caracteres.'),
    request: z.string().trim().min(1, 'Indica qué pides al negocio.').max(1000, 'Máximo 1000 caracteres.'),
    declaration: z.boolean().refine((value) => value, 'Debes declarar que la información es verdadera.'),
    website: z.string(),
  })
  .superRefine((values, ctx) => {
    const rule = DOCUMENT_RULES[values.documentType];
    if (values.documentNumber && !rule.regexp.test(values.documentNumber)) {
      ctx.addIssue({ code: 'custom', path: ['documentNumber'], message: rule.message });
    }
    if (values.minor && !values.guardianName) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardianName'],
        message: 'Indica el nombre de tu padre, madre o tutor.',
      });
    }
    if (values.minor && !values.guardianDocumentNumber) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardianDocumentNumber'],
        message: 'Indica el documento de tu padre, madre o tutor.',
      });
    }
  });

export type ComplaintFormValues = z.infer<typeof complaintSchema>;
