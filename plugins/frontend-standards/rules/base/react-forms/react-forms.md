---
# conjunto: react-forms · viene de frontend-standards (rules/base); se cambia allí, no aquí
paths:
  - '**/*Form*.{tsx,jsx}'
  - '**/use*Form.{ts,tsx}'
  - '**/*schema*.ts'
  - '**/*Schema*.ts'
---

# Formularios (React Hook Form y Zod)

Lo que ve la persona (etiquetas, errores, envío) está en `forms.md`; aquí, cómo
se construye.

- **React Hook Form con un esquema de Zod en un archivo aparte** y
  `zodResolver`. El esquema valida lo llenado y lo transforma en la entrada de
  la API: el componente no arma el cuerpo.
- **El tipo sale del esquema.** Si el esquema transforma, `z.input` son los
  valores del formulario y `z.output` lo que se envía, y `useForm` recibe los
  tres genéricos (entrada, contexto y salida) o ninguno.
- **Toda la validación vive en el esquema**: no se mezcla con las reglas de
  `register` (`{ required: true }`). Los atributos HTML (`required`,
  `maxLength`, `min`) se quedan, porque anuncian el campo y limitan lo que se
  escribe, y el `<form>` lleva `noValidate` para que el navegador no muestre
  sus propios mensajes.
- **`defaultValues` completos**, sin `undefined`. Lo que llega del servidor
  entra con `values` o con `reset`, no con un efecto que llama a `setValue`.
- **Un campo nativo se registra con `register`**; uno de la librería de
  componentes (React Aria, un selector de fecha) va con `Controller` o
  `useController`, y no se registra otra vez.
- **Lo que cambia la pantalla según otro campo se lee con `useWatch`**, no con
  `watch`. Los números van con `valueAsNumber` o con `z.coerce.number()`.
- **En una lista de campos (`useFieldArray`), la `key` es `field.id`**, nunca
  el índice, y no se encadenan dos acciones seguidas.
- **Al enviar con errores, el foco va al primero**: `shouldFocusError` viene
  encendido y no se apaga.
- **El formulario entrega sus valores ya transformados por `onSubmit`**; quien
  lo usa llama a la mutación y decide qué pasa después.
- **Zod 4:** formatos de primer nivel (`z.email()`, `z.uuid()`), mensajes con
  el parámetro `error` y `.extend()` en vez de `.merge()`. Una transformación
  no lanza: el error va en un `refine`.
- Se usa React Hook Form y no las Actions de React (`<form action>`): pide
  validación por campo con el esquema y controla los campos de la librería de
  componentes.
