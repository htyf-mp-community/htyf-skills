export const messages = {
  en: {
    usage: 'Usage: node scripts/install.mjs --project <directory> [--agent codex|claude|cursor] [--lang en|zh-CN|zh-TW] [--dry-run]',
    project: 'Project directory does not exist or is not a directory: {0}',
    exists: 'Skill already exists: {0}. Review and back up local changes before replacing it.',
    installed: 'Installed htyf-migration: {0}',
    session: 'Open a new agent session in the project and confirm htyf-migration is available.',
    preview: 'Would install htyf-migration: {0}',
    language: 'Unsupported language: {0}. Choose en, zh-CN or zh-TW.',
    agent: 'Unsupported agent: {0}. Choose codex, claude or cursor.',
    required: '--project is required. Use --help for usage.',
    failed: 'Installation failed: {0}',
  },
  'zh-CN': {
    usage: '用法：node scripts/install.mjs --project <目录> [--agent codex|claude|cursor] [--lang en|zh-CN|zh-TW] [--dry-run]',
    project: '项目目录不存在或不是目录: {0}',
    exists: 'Skill 已存在: {0}。替换前请检查并备份本地修改。',
    installed: '已安装 htyf-migration: {0}',
    session: '在项目中新建 AI 会话，确认已发现 htyf-migration。',
    preview: '将安装 htyf-migration: {0}',
    language: '不支持的语言: {0}。请选择 en、zh-CN 或 zh-TW。',
    agent: '不支持的工具: {0}。请选择 codex、claude 或 cursor。',
    required: '必须指定 --project，使用 --help 查看用法。',
    failed: '安装失败: {0}',
  },
  'zh-TW': {
    usage: '用法：node scripts/install.mjs --project <目錄> [--agent codex|claude|cursor] [--lang en|zh-CN|zh-TW] [--dry-run]',
    project: '專案目錄不存在或不是目錄: {0}',
    exists: 'Skill 已存在: {0}。取代前請檢查並備份本機修改。',
    installed: '已安裝 htyf-migration: {0}',
    session: '在專案中開啟新的 AI 工作階段，確認已找到 htyf-migration。',
    preview: '將安裝 htyf-migration: {0}',
    language: '不支援的語言: {0}。請選擇 en、zh-CN 或 zh-TW。',
    agent: '不支援的工具: {0}。請選擇 codex、claude 或 cursor。',
    required: '必須指定 --project，使用 --help 查看用法。',
    failed: '安裝失敗: {0}',
  },
};
export function resolveLocale(value) {
  const locale = String(value || 'en').replace(/_/g, '-').toLowerCase();
  if (/^en(?:-|$)/.test(locale)) return 'en';
  if (/^zh-(?:tw|hk|mo|hant)(?:-|$)/.test(locale)) return 'zh-TW';
  if (/^zh(?:-|$)/.test(locale)) return 'zh-CN';
}
export function translator(locale) {
  return (key, ...values) => messages[locale][key].replace(/\{(\d+)\}/g, (_, index) => String(values[index]));
}
