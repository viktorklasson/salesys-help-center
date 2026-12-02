import type { BasePayload } from 'payload';

import { getContentCollections } from '../scripts/content';

/**
 * Changes to how existing content is stored. Each one checks whether it's needed and does nothing
 * otherwise, so they run automatically: when the app starts (onInit in payload.config.ts) and after a
 * seed (an older backup gets upgraded). Add new ones to the list at the bottom.
 */

/** Points every stored link to an "articles" document at "guides" instead; true if anything changed */
function renameLinkTargets(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.map(renameLinkTargets).some(Boolean);
  }
  if (!value || typeof value !== 'object') {
    return false;
  }
  const node = value as Record<string, unknown>;
  let changed = false;
  if (node.relationTo === 'articles') {
    node.relationTo = 'guides';
    changed = true;
  }
  for (const child of Object.values(node)) {
    changed = renameLinkTargets(child) || changed;
  }
  return changed;
}

/**
 * The guides collection used to be called "articles". Renames the database collection, and points
 * links to guides in rich text (guides, FAQ answers, endpoint descriptions, page settings) at the new
 * name.
 */
async function articlesToGuides(payload: BasePayload) {
  // Raw database access: the "articles" collection no longer exists in the Payload config
  const db = payload.db.connection.db!;

  const oldGuides = await db.collection('articles').countDocuments();
  if (oldGuides > 0) {
    const newGuides = await db.collection('guides').countDocuments();
    if (newGuides === 0) {
      // Payload creates an empty "guides" collection (with its indexes) while starting up, so replace
      // it in the same step; it has no documents (checked above)
      await db.collection('articles').rename('guides', { dropTarget: true });
      payload.logger.info(`Migration: moved ${oldGuides} guides from "articles" to "guides"`);
    } else {
      payload.logger.warn(
        'Migration: both "articles" and "guides" contain guides; left "articles" alone. Remove it once the guides are confirmed in "guides".',
      );
    }
  }

  // A small amount of content, so checking every document on startup is cheap
  let linksFixed = 0;
  for (const name of getContentCollections(payload)) {
    const collection = db.collection(name);
    for (const doc of await collection.find().toArray()) {
      if (renameLinkTargets(doc)) {
        await collection.replaceOne({ _id: doc._id }, doc);
        linksFixed++;
      }
    }
  }
  if (linksFixed > 0) {
    payload.logger.info(`Migration: updated links to guides in ${linksFixed} documents`);
  }
}

const migrations: ((payload: BasePayload) => Promise<void>)[] = [articlesToGuides];

export const runContentMigrations = async (payload: BasePayload) => {
  for (const migrate of migrations) await migrate(payload);
};
