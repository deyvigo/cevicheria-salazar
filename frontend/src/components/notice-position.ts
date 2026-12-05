// Above every other layer, dialogs (z-50) included, so a notice is never covered by what it reports on. On mobile it is
// centered and clears the bottom navigation; the full-width box lets clicks through except on the notice itself
export const NOTICE_POSITION =
  'pointer-events-none fixed inset-x-4 bottom-24 z-60 flex justify-center md:inset-x-auto md:right-6 md:bottom-6 [&>*]:pointer-events-auto';
