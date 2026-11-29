import { saveAll } from '@/serialize';
import { flushAutosave, stopAutosave } from '@/serialize/autosave';
import { NewMap } from '../newgame/create';
import { clearContext } from '../newgame/remove';

export const goToNewArea = async (chunk, app, content, context) => {
  // Salva o mapa que está sendo deixado antes de trocar o chunk do contexto.
  // Saves the map being left before the context's chunk changes.
  flushAutosave();

  context.chunk = [chunk[0], chunk[1]];
  context.chunkDirection = chunk[2];

  await saveAll(content, context);
  stopAutosave();
  await app.destroy(true);
  await clearContext();
  await NewMap(context);
};
