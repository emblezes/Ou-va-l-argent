/**
 * Interrupteur global des écritures Notion.
 *
 * Désactivé par défaut (décembre 2026) : on ne remplit plus les bases Notion.
 * Pour réactiver ponctuellement : OVLA_NOTION=on node scripts/<script>.js
 */

const NOTION_ENABLED = process.env.OVLA_NOTION === 'on';

function exitIfNotionDisabled(scriptName) {
  if (NOTION_ENABLED) return;
  console.log(`Notion désactivé : ${scriptName} ne fait rien (OVLA_NOTION=on pour réactiver).`);
  process.exit(0);
}

module.exports = { NOTION_ENABLED, exitIfNotionDisabled };
